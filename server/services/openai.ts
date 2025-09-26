import { config } from 'dotenv';
import { resolve } from 'path';
import { readFileSync } from 'fs';
import OpenAI from "openai";

// Ensure dotenv is loaded
config();

// Try to get API key from environment
let apiKey = process.env.OPENAI_API_KEY;

if (!apiKey) {
  try {
    const envContent = readFileSync(resolve(process.cwd(), '.env'), 'utf8');
    console.log('Raw .env content:');
    console.log(envContent);
    
    // Parse manually
    const lines = envContent.split('\n');
    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed.startsWith('OPENAI_API_KEY=')) {
        apiKey = trimmed.substring('OPENAI_API_KEY='.length).trim();
        console.log('Found API key manually, length:', apiKey?.length);
        break;
      }
    }
  } catch (error) {
    console.log('Error reading .env file:', error);
  }
}

// Final check
if (!apiKey) {
  console.error('OPENAI_API_KEY not found in environment variables or .env file');
  throw new Error('OpenAI API key is required. Please set OPENAI_API_KEY in your .env file.');
}

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: apiKey || process.env.OPENAI_KEY 
});

export interface ECGGenerationPrompt {
  rhythmType: string;
  duration: number;
  noiseLevel: number;
  patientAge?: number;
  patientGender?: string;
}

export interface ECGGenerationResult {
  waveformPattern: number[];
  heartRate: number;
  metrics: {
    prInterval: number | null;
    qrsDuration: number | null;
    qtInterval: number | null;
    rrInterval: number | null;
  };
  confidence: number;
  analysis: string;
}

export async function generateECGPattern(params: ECGGenerationPrompt): Promise<ECGGenerationResult> {
  const prompt = `Generate a realistic ECG rhythm pattern for medical simulation with the following parameters:

Rhythm Type: ${params.rhythmType}
Duration: ${params.duration} seconds
Noise Level: ${params.noiseLevel}/10
Patient Age: ${params.patientAge || 'unknown'}
Patient Gender: ${params.patientGender || 'unknown'}

Generate a medically accurate ECG pattern with:
1. Realistic waveform amplitudes and morphology for the specified rhythm
2. Appropriate heart rate variability
3. Correct P, QRS, and T wave characteristics
4. Proper intervals (PR, QRS, QT, RR) for the rhythm type
5. Realistic noise based on the noise level (0=none, 10=maximum)

Rhythm specifications:
- Normal Sinus Rhythm: 60-100 BPM, regular, normal P-QRS-T sequence
- Atrial Fibrillation: 100-180 BPM, irregularly irregular, absent P waves
- Ventricular Fibrillation: Chaotic, no organized complexes, life-threatening
- Ventricular Tachycardia: 150-250 BPM, wide QRS, monomorphic or polymorphic
- Bradycardia: <60 BPM, otherwise normal morphology
- Tachycardia: >100 BPM, otherwise normal morphology
- Asystole: Flat line with minimal artifact
- PEA: QRS complexes without mechanical activity, variable morphology

Return data points for a ${params.duration}-second recording at 500 Hz sampling rate (${params.duration * 500} points).
Amplitude values should be in millivolts (-2 to +2 mV range).

Respond with JSON in this exact format:
{
  "waveformPattern": [array of ${params.duration * 500} amplitude values],
  "heartRate": number,
  "metrics": {
    "prInterval": number_or_null,
    "qrsDuration": number_or_null, 
    "qtInterval": number_or_null,
    "rrInterval": number_or_null
  },
  "confidence": number_between_0_and_1,
  "analysis": "detailed_medical_analysis_string"
}`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "You are an expert cardiologist and ECG specialist. Generate medically accurate ECG patterns for educational and simulation purposes. Ensure all rhythm characteristics are clinically correct."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" }
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    
    // Validate the response structure
    if (!result.waveformPattern || !Array.isArray(result.waveformPattern)) {
      throw new Error("Invalid waveform pattern in AI response");
    }

    return {
      waveformPattern: result.waveformPattern,
      heartRate: result.heartRate || 60,
      metrics: {
        prInterval: result.metrics?.prInterval || null,
        qrsDuration: result.metrics?.qrsDuration || null,
        qtInterval: result.metrics?.qtInterval || null,
        rrInterval: result.metrics?.rrInterval || null
      },
      confidence: Math.max(0, Math.min(1, result.confidence || 0.8)),
      analysis: result.analysis || "ECG pattern generated successfully."
    };

  } catch (error) {
    console.error("OpenAI ECG generation error:", error);
    throw new Error(`Failed to generate ECG pattern: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function analyzeECGRhythm(waveformData: number[]): Promise<{
  detectedRhythm: string;
  confidence: number;
  clinicalSignificance: string[];
  recommendations: string[];
}> {
  const prompt = `Analyze this ECG waveform data and provide clinical assessment:

Waveform Data: ${waveformData.slice(0, 100).join(',')}... (showing first 100 points of ${waveformData.length} total)

Analyze for:
1. Rhythm identification
2. Rate calculation
3. Regularity assessment
4. Morphology evaluation
5. Clinical significance

Respond with JSON in this format:
{
  "detectedRhythm": "rhythm_name",
  "confidence": confidence_score_0_to_1,
  "clinicalSignificance": ["significance1", "significance2"],
  "recommendations": ["recommendation1", "recommendation2"]
}`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system", 
          content: "You are an expert cardiologist specializing in ECG interpretation. Provide accurate clinical analysis."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" }
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    
    return {
      detectedRhythm: result.detectedRhythm || "Unknown",
      confidence: Math.max(0, Math.min(1, result.confidence || 0.5)),
      clinicalSignificance: result.clinicalSignificance || [],
      recommendations: result.recommendations || []
    };

  } catch (error) {
    console.error("OpenAI ECG analysis error:", error);
    throw new Error(`Failed to analyze ECG: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}
