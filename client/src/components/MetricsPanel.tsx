import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, Activity } from "lucide-react";
import type { ECGMetrics } from "@shared/schema";

interface MetricsPanelProps {
  metrics: ECGMetrics;
}

export default function MetricsPanel({ metrics }: MetricsPanelProps) {
  const formatMetric = (value: number | null): string => {
    if (value === null) return "--";
    return value.toFixed(2);
  };

  const getHeartRateColor = (hr: number): string => {
    if (hr === 0) return "text-destructive";
    if (hr < 60) return "text-yellow-600";
    if (hr > 100) return "text-orange-500";
    return "text-primary";
  };

  const getHeartRateStatus = (hr: number): string => {
    if (hr === 0) return "Asystole";
    if (hr < 60) return "Bradycardic";
    if (hr > 100) return "Tachycardic";
    return "Normal";
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <TrendingUp className="text-primary mr-2 h-5 w-5" />
          Live Metrics
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Heart Rate Display */}
          <div className="text-center">
            <div 
              className={`text-3xl font-bold font-mono transition-all duration-300 ${
                getHeartRateColor(metrics.heartRate)
              } ${metrics.heartRate > 0 ? "animate-pulse" : ""}`}
              data-testid="text-heart-rate"
            >
              {metrics.heartRate}
            </div>
            <div className="text-sm text-muted-foreground">BPM</div>
            <Badge 
              variant={metrics.heartRate === 0 ? "destructive" : "secondary"}
              className="mt-1"
            >
              {getHeartRateStatus(metrics.heartRate)}
            </Badge>
          </div>

          {/* Interval Metrics Grid */}
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="text-center p-3 bg-muted/50 rounded-lg">
              <div 
                className="font-mono font-medium text-foreground" 
                data-testid="text-pr-interval"
              >
                {formatMetric(metrics.prInterval)}
              </div>
              <div className="text-xs text-muted-foreground">PR (s)</div>
            </div>
            
            <div className="text-center p-3 bg-muted/50 rounded-lg">
              <div 
                className="font-mono font-medium text-foreground"
                data-testid="text-qrs-duration"
              >
                {formatMetric(metrics.qrsDuration)}
              </div>
              <div className="text-xs text-muted-foreground">QRS (s)</div>
            </div>
            
            <div className="text-center p-3 bg-muted/50 rounded-lg">
              <div 
                className="font-mono font-medium text-foreground"
                data-testid="text-qt-interval"
              >
                {formatMetric(metrics.qtInterval)}
              </div>
              <div className="text-xs text-muted-foreground">QT (s)</div>
            </div>
            
            <div className="text-center p-3 bg-muted/50 rounded-lg">
              <div 
                className="font-mono font-medium text-foreground"
                data-testid="text-rr-interval"
              >
                {formatMetric(metrics.rrInterval)}
              </div>
              <div className="text-xs text-muted-foreground">RR (s)</div>
            </div>
          </div>

          {/* Additional Info */}
          <div className="text-xs text-muted-foreground text-center space-y-1">
            <div className="flex items-center justify-center space-x-1">
              <Activity className="h-3 w-3" />
              <span>Real-time calculation</span>
            </div>
            <div>Normal ranges: PR 0.12-0.20s, QRS &lt;0.12s, QT &lt;0.44s</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
