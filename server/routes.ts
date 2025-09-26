import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { ECGGenerator } from "./services/ecgGenerator";
import { analyzeECGRhythm } from "./services/openai";
import { 
  insertEcgPatternSchema, 
  insertEcgSessionSchema,
  type GenerateECGRequest,
  type GenerateECGResponse,
  type RhythmType
} from "@shared/schema";
import { z } from "zod";

const generateECGRequestSchema = z.object({
  rhythmType: z.enum(['normal', 'afib', 'vfib', 'vtach', 'brady', 'tachy', 'asystole', 'pea']),
  duration: z.number().min(10).max(300).default(30),
  noiseLevel: z.number().min(0).max(10).default(2),
  patientAge: z.number().min(0).max(120).optional(),
  patientGender: z.enum(['M', 'F']).optional()
});

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Generate ECG pattern
  app.post("/api/ecg/generate", async (req, res) => {
    try {
      const validatedData = generateECGRequestSchema.parse(req.body);
      
      const result = await ECGGenerator.generateRealisticWaveform(
        validatedData.rhythmType,
        validatedData.duration,
        validatedData.noiseLevel,
        validatedData.patientAge,
        validatedData.patientGender
      );

      // Store the pattern in storage
      const patternData = {
        userId: null, // For now, no user system
        rhythmType: validatedData.rhythmType,
        duration: validatedData.duration,
        heartRate: result.metrics.heartRate,
        waveformData: result.waveformData,
        metrics: result.metrics,
        noiseLevel: validatedData.noiseLevel
      };

      const savedPattern = await storage.createEcgPattern(patternData);

      const response: GenerateECGResponse = {
        waveformData: result.waveformData,
        metrics: result.metrics,
        confidence: result.confidence,
        rhythmAnalysis: result.analysis
      };

      res.json(response);
    } catch (error) {
      console.error("ECG generation error:", error);
      res.status(400).json({ 
        message: error instanceof Error ? error.message : "Failed to generate ECG pattern" 
      });
    }
  });

  // Analyze existing ECG data
  app.post("/api/ecg/analyze", async (req, res) => {
    try {
      const { waveformData } = req.body;
      
      if (!waveformData || !Array.isArray(waveformData)) {
        return res.status(400).json({ message: "Invalid waveform data" });
      }

      const amplitudes = waveformData.map(point => point.y);
      const analysis = await analyzeECGRhythm(amplitudes);

      res.json(analysis);
    } catch (error) {
      console.error("ECG analysis error:", error);
      res.status(500).json({ 
        message: "Failed to analyze ECG data" 
      });
    }
  });

  // Get ECG patterns history
  app.get("/api/ecg/patterns", async (req, res) => {
    try {
      const patterns = await storage.getEcgPatterns();
      res.json(patterns);
    } catch (error) {
      console.error("Error fetching ECG patterns:", error);
      res.status(500).json({ message: "Failed to fetch ECG patterns" });
    }
  });

  // Get specific ECG pattern
  app.get("/api/ecg/patterns/:id", async (req, res) => {
    try {
      const pattern = await storage.getEcgPattern(req.params.id);
      if (!pattern) {
        return res.status(404).json({ message: "ECG pattern not found" });
      }
      res.json(pattern);
    } catch (error) {
      console.error("Error fetching ECG pattern:", error);
      res.status(500).json({ message: "Failed to fetch ECG pattern" });
    }
  });

  // Create ECG session
  app.post("/api/ecg/sessions", async (req, res) => {
    try {
      const validatedData = insertEcgSessionSchema.parse(req.body);
      const session = await storage.createEcgSession(validatedData);
      res.json(session);
    } catch (error) {
      console.error("Error creating ECG session:", error);
      res.status(400).json({ message: "Failed to create ECG session" });
    }
  });

  // Update ECG session
  app.patch("/api/ecg/sessions/:id", async (req, res) => {
    try {
      const { currentRhythm, isActive } = req.body;
      const session = await storage.updateEcgSession(req.params.id, {
        currentRhythm,
        isActive,
        endTime: isActive === false ? new Date() : undefined
      });
      
      if (!session) {
        return res.status(404).json({ message: "ECG session not found" });
      }
      
      res.json(session);
    } catch (error) {
      console.error("Error updating ECG session:", error);
      res.status(400).json({ message: "Failed to update ECG session" });
    }
  });

  // Get rhythm information
  app.get("/api/ecg/rhythms/:type", async (req, res) => {
    const rhythmType = req.params.type as RhythmType;
    
    const rhythmInfo = {
      normal: {
        name: 'Normal Sinus Rhythm',
        description: 'Regular rhythm originating from the sinoatrial node with normal conduction through the atrioventricular node and ventricles.',
        rateRange: '60-100 BPM',
        regularity: 'Regular',
        pWave: 'Present, upright',
        clinicalSignificance: [
          'Normal cardiac electrical activity',
          'Adequate perfusion expected',
          'Monitor for rate changes'
        ]
      },
      afib: {
        name: 'Atrial Fibrillation',
        description: 'Irregular rhythm with absent P waves and irregular R-R intervals due to chaotic atrial electrical activity.',
        rateRange: '100-180 BPM',
        regularity: 'Irregularly irregular',
        pWave: 'Absent/fibrillatory',
        clinicalSignificance: [
          'Risk of thromboembolism',
          'Reduced cardiac output',
          'Anticoagulation consideration'
        ]
      },
      vfib: {
        name: 'Ventricular Fibrillation',
        description: 'Chaotic electrical activity with no organized QRS complexes. Life-threatening emergency requiring immediate defibrillation.',
        rateRange: 'Variable/None',
        regularity: 'Chaotic',
        pWave: 'None',
        clinicalSignificance: [
          'Cardiac arrest - no pulse',
          'Immediate CPR required',
          'Defibrillation indicated'
        ]
      },
      vtach: {
        name: 'Ventricular Tachycardia',
        description: 'Wide QRS complexes at rapid rate originating from ventricular tissue. Can be life-threatening.',
        rateRange: '150-250 BPM',
        regularity: 'Regular',
        pWave: 'May be present',
        clinicalSignificance: [
          'Risk of hemodynamic compromise',
          'May progress to VFib',
          'Consider cardioversion'
        ]
      },
      brady: {
        name: 'Bradycardia',
        description: 'Slow heart rate with otherwise normal conduction pattern. May cause symptoms if severe.',
        rateRange: '< 60 BPM',
        regularity: 'Regular',
        pWave: 'Present, upright',
        clinicalSignificance: [
          'May cause hypoperfusion',
          'Monitor for symptoms',
          'Pacing may be indicated'
        ]
      },
      tachy: {
        name: 'Tachycardia',
        description: 'Fast heart rate with normal conduction pattern. Can reduce cardiac filling time.',
        rateRange: '> 100 BPM',
        regularity: 'Regular',
        pWave: 'Present, upright',
        clinicalSignificance: [
          'Increased oxygen demand',
          'Reduced diastolic filling',
          'Investigate underlying cause'
        ]
      },
      asystole: {
        name: 'Asystole',
        description: 'Absence of electrical activity in the heart. Cardiac arrest requiring immediate CPR.',
        rateRange: '0 BPM',
        regularity: 'None',
        pWave: 'Absent',
        clinicalSignificance: [
          'Cardiac arrest - no pulse',
          'Immediate CPR required',
          'Epinephrine indicated'
        ]
      },
      pea: {
        name: 'Pulseless Electrical Activity',
        description: 'Electrical activity present without mechanical contraction. Requires immediate treatment of underlying causes.',
        rateRange: 'Variable',
        regularity: 'Variable',
        pWave: 'May be present',
        clinicalSignificance: [
          'Cardiac arrest - no pulse',
          'Treat underlying causes',
          'H\'s and T\'s protocol'
        ]
      }
    };

    const info = rhythmInfo[rhythmType];
    if (!info) {
      return res.status(404).json({ message: "Rhythm type not found" });
    }

    res.json(info);
  });

  const httpServer = createServer(app);
  return httpServer;
}
