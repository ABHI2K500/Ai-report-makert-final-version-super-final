import { useEffect, useRef, useState } from "react";
import type { WaveformPoint, RhythmType } from "@shared/schema";

interface ECGCanvasProps {
  waveformData: WaveformPoint[];
  isPlaying: boolean;
  rhythmType: RhythmType;
}

export default function ECGCanvas({ waveformData, isPlaying, rhythmType }: ECGCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();
  const [timeOffset, setTimeOffset] = useState<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * window.devicePixelRatio;
      canvas.height = rect.height * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
      canvas.style.width = rect.width + "px";
      canvas.style.height = rect.height + "px";
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const animate = () => {
      if (!isPlaying) return;

      const width = canvas.width / window.devicePixelRatio;
      const height = canvas.height / window.devicePixelRatio;

      // Clear canvas
      ctx.clearRect(0, 0, width, height);

      // Draw ECG grid
      drawECGGrid(ctx, width, height);

      // Draw waveform
      if (waveformData.length > 0) {
        drawWaveform(ctx, waveformData, width, height, timeOffset);
      }

      // Update time offset for scrolling effect
      setTimeOffset(prev => (prev + 2) % 1000);
      
      animationRef.current = requestAnimationFrame(animate);
    };

    if (isPlaying) {
      animate();
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [waveformData, isPlaying, timeOffset]);

  const drawECGGrid = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    // Draw major grid lines (5mm equivalent)
    ctx.strokeStyle = "rgba(16, 185, 129, 0.3)";
    ctx.lineWidth = 1;

    const majorGridSize = 20; // 20px = 5mm at standard ECG paper scale
    
    ctx.beginPath();
    for (let x = 0; x <= width; x += majorGridSize) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
    }
    for (let y = 0; y <= height; y += majorGridSize) {
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
    }
    ctx.stroke();

    // Draw minor grid lines (1mm equivalent)
    ctx.strokeStyle = "rgba(16, 185, 129, 0.1)";
    ctx.lineWidth = 0.5;

    const minorGridSize = 4; // 4px = 1mm
    
    ctx.beginPath();
    for (let x = 0; x <= width; x += minorGridSize) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
    }
    for (let y = 0; y <= height; y += minorGridSize) {
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
    }
    ctx.stroke();

    // Draw calibration marks
    ctx.fillStyle = "rgba(16, 185, 129, 0.7)";
    ctx.font = "10px monospace";
    ctx.fillText("1 mV", 8, 20);
    ctx.fillText("0.5 mV", 8, 40);
    
    ctx.fillText("0.2s intervals", width - 80, height - 8);
  };

  const drawWaveform = (
    ctx: CanvasRenderingContext2D, 
    data: WaveformPoint[], 
    width: number, 
    height: number, 
    offset: number
  ) => {
    if (data.length < 2) return;

    const centerY = height / 2;
    const pixelsPerSample = width / Math.max(data.length, 1000);
    
    ctx.strokeStyle = "#10B981";
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    ctx.beginPath();

    let started = false;
    for (let i = 0; i < data.length; i++) {
      const point = data[i];
      const x = (i * pixelsPerSample + offset) % width;
      const y = centerY - (point.y * 50); // Scale amplitude

      if (!started) {
        ctx.moveTo(x, y);
        started = true;
      } else {
        ctx.lineTo(x, y);
      }

      // Handle wrapping
      if (x < pixelsPerSample && i > 0) {
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x, y);
      }
    }

    ctx.stroke();

    // Draw baseline reference
    ctx.strokeStyle = "rgba(16, 185, 129, 0.3)";
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(0, centerY);
    ctx.lineTo(width, centerY);
    ctx.stroke();
    ctx.setLineDash([]);
  };

  return (
    <div className="relative h-96 bg-background overflow-hidden">
      <canvas
        ref={canvasRef}
        className="w-full h-full"
        style={{ 
          background: 'linear-gradient(rgba(16, 185, 129, 0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(16, 185, 129, 0.05) 1px, transparent 1px)',
          backgroundSize: '4px 4px'
        }}
      />
      
      {/* Calibration markers */}
      <div className="absolute top-4 left-4 text-xs text-muted-foreground font-mono space-y-2">
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 border-2 border-primary"></div>
          <span>1 mV</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-2 border border-primary"></div>
          <span>0.5 mV</span>
        </div>
      </div>
      
      <div className="absolute bottom-4 right-4 text-xs text-muted-foreground font-mono">
        <div>25 mm/s • 10 mm/mV</div>
      </div>

      {/* Rhythm type indicator */}
      <div className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm border rounded-md px-3 py-2">
        <div className="text-xs font-medium text-foreground">
          {rhythmType.toUpperCase()}
        </div>
      </div>
    </div>
  );
}
