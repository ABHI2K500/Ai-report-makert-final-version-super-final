import { WaveformPoint, ECGMetrics, RhythmType } from "@shared/schema";
import { generateECGPattern } from "./openai";

export class ECGGenerator {
  
  static async generateRealisticWaveform(
    rhythmType: RhythmType,
    duration: number = 30,
    noiseLevel: number = 2,
    patientAge?: number,
    patientGender?: 'M' | 'F'
  ): Promise<{
    waveformData: WaveformPoint[];
    metrics: ECGMetrics;
    confidence: number;
    analysis: string;
  }> {
    
    try {
      // Use AI to generate realistic ECG pattern
      const aiResult = await generateECGPattern({
        rhythmType,
        duration,
        noiseLevel,
        patientAge,
        patientGender
      });

      // Convert AI-generated pattern to waveform points
      const sampleRate = 500; // 500 Hz sampling rate
      const totalSamples = duration * sampleRate;
      const timeStep = 1 / sampleRate;

      const waveformData: WaveformPoint[] = aiResult.waveformPattern
        .slice(0, totalSamples)
        .map((amplitude, index) => ({
          x: index,
          y: amplitude,
          timestamp: index * timeStep
        }));

      const metrics: ECGMetrics = {
        heartRate: aiResult.heartRate,
        prInterval: aiResult.metrics.prInterval,
        qrsDuration: aiResult.metrics.qrsDuration,
        qtInterval: aiResult.metrics.qtInterval,
        rrInterval: aiResult.metrics.rrInterval
      };

      return {
        waveformData,
        metrics,
        confidence: aiResult.confidence,
        analysis: aiResult.analysis
      };

    } catch (error) {
      console.error("ECG generation error:", error);
      
      // Fallback to basic pattern generation if AI fails
      return this.generateFallbackPattern(rhythmType, duration, noiseLevel);
    }
  }

  private static generateFallbackPattern(
    rhythmType: RhythmType,
    duration: number,
    noiseLevel: number
  ): {
    waveformData: WaveformPoint[];
    metrics: ECGMetrics;
    confidence: number;
    analysis: string;
  } {
    
    const sampleRate = 500;
    const totalSamples = duration * sampleRate;
    const waveformData: WaveformPoint[] = [];
    
    // Basic pattern parameters for each rhythm type
    const rhythmParams = {
      normal: { hr: 72, amplitude: 1.0, regularity: 0.95 },
      afib: { hr: 110, amplitude: 0.8, regularity: 0.3 },
      vfib: { hr: 300, amplitude: 0.5, regularity: 0.1 },
      vtach: { hr: 180, amplitude: 1.2, regularity: 0.9 },
      brady: { hr: 45, amplitude: 1.0, regularity: 0.95 },
      tachy: { hr: 150, amplitude: 0.9, regularity: 0.9 },
      asystole: { hr: 0, amplitude: 0.1, regularity: 0.0 },
      pea: { hr: 80, amplitude: 0.6, regularity: 0.7 }
    };

    const params = rhythmParams[rhythmType];
    const beatInterval = params.hr > 0 ? (60 / params.hr) * sampleRate : sampleRate;

    for (let i = 0; i < totalSamples; i++) {
      const time = i / sampleRate;
      let amplitude = 0;

      if (rhythmType === 'asystole') {
        // Flat line with minimal noise
        amplitude = (Math.random() - 0.5) * 0.05 * (noiseLevel / 10);
      } else if (rhythmType === 'vfib') {
        // Chaotic waveform
        amplitude = (Math.sin(time * 50) + Math.sin(time * 73) + Math.sin(time * 127)) * 0.3;
        amplitude += (Math.random() - 0.5) * 0.4;
      } else {
        // Generate basic QRS complex pattern
        const beatPhase = (i % beatInterval) / beatInterval;
        
        if (beatPhase >= 0.15 && beatPhase <= 0.25) {
          // QRS complex
          const qrsPhase = (beatPhase - 0.15) / 0.1;
          amplitude = Math.sin(qrsPhase * Math.PI) * params.amplitude;
        } else if (beatPhase >= 0.05 && beatPhase <= 0.12) {
          // P wave (if not afib)
          if (rhythmType !== 'afib') {
            const pPhase = (beatPhase - 0.05) / 0.07;
            amplitude = Math.sin(pPhase * Math.PI) * 0.2;
          }
        } else if (beatPhase >= 0.35 && beatPhase <= 0.55) {
          // T wave
          const tPhase = (beatPhase - 0.35) / 0.2;
          amplitude = Math.sin(tPhase * Math.PI) * 0.3;
        }

        // Add irregularity for afib
        if (rhythmType === 'afib') {
          amplitude *= 0.7 + Math.random() * 0.6;
        }
      }

      // Add noise
      amplitude += (Math.random() - 0.5) * 0.1 * (noiseLevel / 10);

      waveformData.push({
        x: i,
        y: amplitude,
        timestamp: time
      });
    }

    const metrics: ECGMetrics = {
      heartRate: params.hr,
      prInterval: rhythmType === 'normal' || rhythmType === 'brady' || rhythmType === 'tachy' ? 0.16 : null,
      qrsDuration: rhythmType !== 'asystole' ? 0.08 : null,
      qtInterval: rhythmType === 'normal' || rhythmType === 'brady' || rhythmType === 'tachy' ? 0.42 : null,
      rrInterval: params.hr > 0 ? 60 / params.hr : null
    };

    return {
      waveformData,
      metrics,
      confidence: 0.7, // Lower confidence for fallback
      analysis: `Fallback pattern generated for ${rhythmType}. Consider checking AI service connectivity.`
    };
  }

  static calculateMetricsFromWaveform(waveformData: WaveformPoint[]): ECGMetrics {
    if (waveformData.length === 0) {
      return {
        heartRate: 0,
        prInterval: null,
        qrsDuration: null,
        qtInterval: null,
        rrInterval: null
      };
    }

    // Simple peak detection for R waves
    const peaks: number[] = [];
    const threshold = 0.5;
    
    for (let i = 1; i < waveformData.length - 1; i++) {
      const current = waveformData[i].y;
      const prev = waveformData[i - 1].y;
      const next = waveformData[i + 1].y;
      
      if (current > threshold && current > prev && current > next) {
        peaks.push(i);
      }
    }

    if (peaks.length < 2) {
      return {
        heartRate: 0,
        prInterval: null,
        qrsDuration: null,
        qtInterval: null,
        rrInterval: null
      };
    }

    // Calculate RR intervals
    const rrIntervals = [];
    for (let i = 1; i < peaks.length; i++) {
      const interval = (peaks[i] - peaks[i - 1]) / 500; // Convert to seconds
      rrIntervals.push(interval);
    }

    const avgRRInterval = rrIntervals.reduce((a, b) => a + b, 0) / rrIntervals.length;
    const heartRate = Math.round(60 / avgRRInterval);

    return {
      heartRate,
      prInterval: 0.16, // Default values - would need more sophisticated analysis
      qrsDuration: 0.08,
      qtInterval: 0.42,
      rrInterval: Number(avgRRInterval.toFixed(2))
    };
  }
}
