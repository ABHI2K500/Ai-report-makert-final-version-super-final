import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { 
  Info, 
  CheckCircle, 
  AlertTriangle, 
  Brain 
} from "lucide-react";

interface RhythmInfoProps {
  rhythmInfo?: {
    name: string;
    description: string;
    rateRange: string;
    regularity: string;
    pWave: string;
    clinicalSignificance: string[];
  };
  confidence: number;
  analysis: string;
}

export default function RhythmInfo({ rhythmInfo, confidence, analysis }: RhythmInfoProps) {
  if (!rhythmInfo) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Info className="text-primary mr-2 h-5 w-5" />
            Current Rhythm Analysis
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center text-muted-foreground py-8">
            <Info className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>Loading rhythm information...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const confidencePercentage = Math.round(confidence * 100);
  
  const getConfidenceColor = (conf: number): string => {
    if (conf >= 0.9) return "text-green-600";
    if (conf >= 0.7) return "text-yellow-600";
    return "text-orange-600";
  };

  const getConfidenceVariant = (conf: number): "default" | "secondary" | "destructive" => {
    if (conf >= 0.9) return "default";
    if (conf >= 0.7) return "secondary";
    return "destructive";
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Info className="text-primary mr-2 h-5 w-5" />
          Current Rhythm Analysis
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Rhythm Details */}
          <div>
            <h4 className="font-semibold text-foreground mb-2" data-testid="text-rhythm-name">
              {rhythmInfo.name}
            </h4>
            <p className="text-sm text-muted-foreground mb-4" data-testid="text-rhythm-description">
              {rhythmInfo.description}
            </p>
            
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Rate Range:</span>
                <span className="font-mono" data-testid="text-rate-range">
                  {rhythmInfo.rateRange}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Regularity:</span>
                <span data-testid="text-regularity">{rhythmInfo.regularity}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">P Wave:</span>
                <span data-testid="text-p-wave">{rhythmInfo.pWave}</span>
              </div>
            </div>
          </div>

          {/* Clinical Significance */}
          <div>
            <h4 className="font-semibold text-foreground mb-2">Clinical Significance</h4>
            <div className="space-y-2 text-sm mb-4">
              {rhythmInfo.clinicalSignificance.map((significance, index) => (
                <div key={index} className="flex items-start space-x-2">
                  <CheckCircle className="text-primary mt-0.5 h-3 w-3 flex-shrink-0" />
                  <span className="text-muted-foreground" data-testid={`text-significance-${index}`}>
                    {significance}
                  </span>
                </div>
              ))}
            </div>
            
            {/* AI Confidence */}
            <div className="p-3 bg-secondary/50 rounded-md">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <Brain className="text-primary h-4 w-4" />
                  <span className="font-medium text-sm">AI Confidence</span>
                </div>
                <Badge variant={getConfidenceVariant(confidence)}>
                  {confidencePercentage}%
                </Badge>
              </div>
              <Progress 
                value={confidencePercentage} 
                className="h-2"
                data-testid="progress-confidence"
              />
            </div>
          </div>
        </div>

        {/* AI Analysis */}
        {analysis && (
          <>
            <Separator className="my-6" />
            <div>
              <h4 className="font-semibold text-foreground mb-2 flex items-center">
                <Brain className="text-primary mr-2 h-4 w-4" />
                AI Analysis
              </h4>
              <p className="text-sm text-muted-foreground" data-testid="text-ai-analysis">
                {analysis}
              </p>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
