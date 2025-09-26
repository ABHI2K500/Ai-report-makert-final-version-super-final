import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Heart,
  Zap,
  AlertTriangle,
  Clock,
  Gauge,
  Minus,
  HelpCircle,
  Activity
} from "lucide-react";
import type { RhythmType } from "@shared/schema";

interface RhythmSelectorProps {
  selectedRhythm: RhythmType;
  onRhythmChange: (rhythm: RhythmType) => void;
}

const rhythmOptions = [
  {
    type: 'normal' as RhythmType,
    name: 'Normal Sinus Rhythm',
    icon: Heart,
    color: 'text-primary',
    bgColor: 'bg-primary',
    description: 'Regular, normal rhythm'
  },
  {
    type: 'afib' as RhythmType,
    name: 'Atrial Fibrillation', 
    icon: Activity,
    color: 'text-blue-500',
    bgColor: 'bg-blue-500',
    description: 'Irregular atrial rhythm'
  },
  {
    type: 'vfib' as RhythmType,
    name: 'Ventricular Fibrillation',
    icon: AlertTriangle,
    color: 'text-destructive',
    bgColor: 'bg-destructive',
    description: 'Life-threatening arrhythmia'
  },
  {
    type: 'vtach' as RhythmType,
    name: 'Ventricular Tachycardia',
    icon: Zap,
    color: 'text-orange-500',
    bgColor: 'bg-orange-500',
    description: 'Fast ventricular rhythm'
  },
  {
    type: 'brady' as RhythmType,
    name: 'Bradycardia',
    icon: Clock,
    color: 'text-yellow-600',
    bgColor: 'bg-yellow-600',
    description: 'Slow heart rate'
  },
  {
    type: 'tachy' as RhythmType,
    name: 'Tachycardia',
    icon: Gauge,
    color: 'text-purple-500',
    bgColor: 'bg-purple-500',
    description: 'Fast heart rate'
  },
  {
    type: 'asystole' as RhythmType,
    name: 'Asystole',
    icon: Minus,
    color: 'text-destructive',
    bgColor: 'bg-destructive',
    description: 'No electrical activity'
  },
  {
    type: 'pea' as RhythmType,
    name: 'PEA',
    icon: HelpCircle,
    color: 'text-amber-600',
    bgColor: 'bg-amber-600',
    description: 'Electrical without mechanical'
  }
];

export default function RhythmSelector({ selectedRhythm, onRhythmChange }: RhythmSelectorProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Activity className="text-primary mr-2 h-5 w-5" />
          Rhythm Selection
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {rhythmOptions.map((rhythm) => {
            const IconComponent = rhythm.icon;
            const isSelected = selectedRhythm === rhythm.type;
            
            return (
              <Button
                key={rhythm.type}
                variant={isSelected ? "default" : "secondary"}
                className={`w-full justify-start text-left transition-all ${
                  isSelected 
                    ? "bg-primary text-primary-foreground shadow-lg" 
                    : "bg-secondary hover:bg-accent text-secondary-foreground"
                }`}
                onClick={() => onRhythmChange(rhythm.type)}
                data-testid={`button-rhythm-${rhythm.type}`}
              >
                <IconComponent 
                  className={`mr-3 h-4 w-4 ${
                    isSelected ? "text-primary-foreground" : rhythm.color
                  }`} 
                />
                <div className="flex-1">
                  <div className="font-medium">{rhythm.name}</div>
                  <div className="text-xs opacity-80">{rhythm.description}</div>
                </div>
              </Button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
