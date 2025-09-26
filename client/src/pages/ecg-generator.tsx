import { useState, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import ECGCanvas from "../components/ECGCanvas";
import RhythmSelector from "../components/RhythmSelector";
import MetricsPanel from "../components/MetricsPanel";
import RhythmInfo from "../components/RhythmInfo";
import { 
  Heart, 
  Sparkles, 
  Play, 
  Pause, 
  Download, 
  User, 
  Clock,
  FileText,
  BarChart3,
  Camera,
  FileSpreadsheet,
  Brain,
  History
} from "lucide-react";
import type { 
  GenerateECGResponse, 
  RhythmType, 
  WaveformPoint, 
  ECGMetrics 
} from "@shared/schema";

export default function ECGGenerator() {
  const { toast } = useToast();
  const [currentTime, setCurrentTime] = useState<string>("");
  const [selectedRhythm, setSelectedRhythm] = useState<RhythmType>("normal");
  const [duration, setDuration] = useState<number>(30);
  const [noiseLevel, setNoiseLevel] = useState<number>(2);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [waveformData, setWaveformData] = useState<WaveformPoint[]>([]);
  const [metrics, setMetrics] = useState<ECGMetrics>({
    heartRate: 72,
    prInterval: 0.16,
    qrsDuration: 0.08,
    qtInterval: 0.42,
    rrInterval: 0.83
  });
  const [confidence, setConfidence] = useState<number>(0.94);
  const [analysis, setAnalysis] = useState<string>("");

  // Update time every second
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString());
    };
    
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Generate ECG pattern mutation
  const generateECGMutation = useMutation({
    mutationFn: async (params: {
      rhythmType: RhythmType;
      duration: number;
      noiseLevel: number;
    }) => {
      const response = await apiRequest("POST", "/api/ecg/generate", params);
      return response.json() as Promise<GenerateECGResponse>;
    },
    onSuccess: (data) => {
      setWaveformData(data.waveformData);
      setMetrics(data.metrics);
      setConfidence(data.confidence);
      setAnalysis(data.rhythmAnalysis);
      toast({
        title: "ECG Pattern Generated",
        description: `New ${selectedRhythm} pattern created successfully`,
      });
    },
    onError: (error) => {
      toast({
        title: "Generation Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Fetch rhythm information
  const { data: rhythmInfo } = useQuery<{
    name: string;
    description: string;
    rateRange: string;
    regularity: string;
    pWave: string;
    clinicalSignificance: string[];
  }>({
    queryKey: ["/api/ecg/rhythms", selectedRhythm],
    enabled: !!selectedRhythm,
  });

  // Generate new ECG pattern
  const handleGenerate = () => {
    generateECGMutation.mutate({
      rhythmType: selectedRhythm,
      duration,
      noiseLevel,
    });
  };

  // Handle rhythm change
  const handleRhythmChange = (rhythm: RhythmType) => {
    setSelectedRhythm(rhythm);
    // Auto-generate when rhythm changes
    setTimeout(() => {
      generateECGMutation.mutate({
        rhythmType: rhythm,
        duration,
        noiseLevel,
      });
    }, 100);
  };

  // Initialize with default pattern
  useEffect(() => {
    handleGenerate();
  }, []);

  const noiseLabels = ["None", "Very Low", "Low", "Medium", "High", "Very High"];
  const currentNoiseLabel = noiseLabels[Math.floor(noiseLevel / 2)] || "Maximum";

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <Heart className="text-primary-foreground text-xl" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">ECG Rhythm Generator</h1>
              <p className="text-muted-foreground text-sm">AI-Powered Cardiac Rhythm Simulation</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <p className="text-sm font-medium">Dr. Sarah Johnson</p>
              <p className="text-xs text-muted-foreground">Cardiologist</p>
            </div>
            <div className="w-10 h-10 bg-secondary rounded-full flex items-center justify-center">
              <User className="text-secondary-foreground" />
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Patient Info Bar */}
        <Card>
          <CardContent className="p-4">
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Patient ID</p>
                <p className="font-mono font-medium">PT-001234</p>
              </div>
              <div>
                <p className="text-muted-foreground">Age/Gender</p>
                <p className="font-medium">45/M</p>
              </div>
              <div>
                <p className="text-muted-foreground">Time</p>
                <p className="font-mono font-medium">{currentTime}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Lead</p>
                <p className="font-medium">Lead II</p>
              </div>
              <div>
                <p className="text-muted-foreground">Speed</p>
                <p className="font-mono font-medium">25 mm/s</p>
              </div>
              <div>
                <p className="text-muted-foreground">Gain</p>
                <p className="font-mono font-medium">10 mm/mV</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Left Panel */}
          <div className="lg:col-span-1 space-y-6">
            {/* Rhythm Selection */}
            <RhythmSelector 
              selectedRhythm={selectedRhythm}
              onRhythmChange={handleRhythmChange}
              data-testid="rhythm-selector"
            />

            {/* Generation Controls */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Sparkles className="text-primary mr-2 h-5 w-5" />
                  AI Generation
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button 
                  onClick={handleGenerate}
                  disabled={generateECGMutation.isPending}
                  className="w-full"
                  data-testid="button-generate"
                >
                  {generateECGMutation.isPending ? (
                    <>
                      <div className="animate-spin mr-2 h-4 w-4 border-2 border-current border-t-transparent rounded-full" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="mr-2 h-4 w-4" />
                      Generate New Pattern
                    </>
                  )}
                </Button>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">
                    Duration: {duration}s
                  </label>
                  <Slider
                    value={[duration]}
                    onValueChange={(value) => setDuration(value[0])}
                    min={10}
                    max={60}
                    step={5}
                    className="w-full"
                    data-testid="slider-duration"
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">
                    Noise Level: {currentNoiseLabel}
                  </label>
                  <Slider
                    value={[noiseLevel]}
                    onValueChange={(value) => setNoiseLevel(value[0])}
                    min={0}
                    max={10}
                    step={1}
                    className="w-full"
                    data-testid="slider-noise"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Live Metrics */}
            <MetricsPanel 
              metrics={metrics}
              data-testid="metrics-panel"
            />
          </div>

          {/* Right Panel */}
          <div className="lg:col-span-3 space-y-6">
            {/* ECG Display */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div className="flex items-center space-x-4">
                  <CardTitle>ECG Waveform Display</CardTitle>
                  <Badge variant="default" className="pulse-animation">
                    <div className="w-2 h-2 bg-current rounded-full mr-1" />
                    Live
                  </Badge>
                </div>
                <div className="flex items-center space-x-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsPlaying(!isPlaying)}
                    data-testid="button-play-pause"
                  >
                    {isPlaying ? (
                      <Pause className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <Play className="h-4 w-4 text-primary" />
                    )}
                  </Button>
                  <Button variant="ghost" size="sm" data-testid="button-download">
                    <Download className="h-4 w-4 text-muted-foreground" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <ECGCanvas 
                  waveformData={waveformData}
                  isPlaying={isPlaying}
                  rhythmType={selectedRhythm}
                  data-testid="ecg-canvas"
                />
              </CardContent>
            </Card>

            {/* Rhythm Information */}
            <RhythmInfo 
              rhythmInfo={rhythmInfo}
              confidence={confidence}
              analysis={analysis}
              data-testid="rhythm-info"
            />

            {/* Export and Analysis Tools */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Download className="text-primary mr-2 h-5 w-5" />
                    Export Options
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button variant="secondary" className="w-full justify-start" data-testid="button-export-pdf">
                    <FileText className="mr-3 h-4 w-4 text-red-500" />
                    Export as PDF Report
                  </Button>
                  <Button variant="secondary" className="w-full justify-start" data-testid="button-export-csv">
                    <FileSpreadsheet className="mr-3 h-4 w-4 text-green-500" />
                    Export Raw Data (CSV)
                  </Button>
                  <Button variant="secondary" className="w-full justify-start" data-testid="button-export-image">
                    <Camera className="mr-3 h-4 w-4 text-blue-500" />
                    Save as Image
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Brain className="text-primary mr-2 h-5 w-5" />
                    AI Analysis
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button variant="secondary" className="w-full justify-start" data-testid="button-deep-analysis">
                    <BarChart3 className="mr-3 h-4 w-4 text-purple-500" />
                    Deep Rhythm Analysis
                  </Button>
                  <Button variant="secondary" className="w-full justify-start" data-testid="button-generate-report">
                    <FileText className="mr-3 h-4 w-4 text-orange-500" />
                    Generate Report
                  </Button>
                  <Button variant="secondary" className="w-full justify-start" data-testid="button-compare-patterns">
                    <History className="mr-3 h-4 w-4 text-indigo-500" />
                    Compare Patterns
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
