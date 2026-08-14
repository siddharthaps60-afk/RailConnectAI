import type { Train } from '@/types';
import { Badge } from '@/components/ui/Field';
import { Crown, Zap, Gauge, TrainFront, Star } from 'lucide-react';

export function TrainTypeBadge({ type }: { type: string }) {
  const map: Record<string, { icon: typeof Crown; tone: 'rail' | 'saffron' | 'green' | 'amber' | 'gray' }> = {
    Rajdhani: { icon: Crown, tone: 'saffron' },
    Shatabdi: { icon: Zap, tone: 'rail' },
    Superfast: { icon: Gauge, tone: 'green' },
    Express: { icon: TrainFront, tone: 'gray' },
    Duronto: { icon: Star, tone: 'amber' },
  };
  const cfg = map[type] ?? { icon: TrainFront, tone: 'gray' as const };
  const Icon = cfg.icon;
  return (
    <Badge tone={cfg.tone}>
      <Icon className="w-3 h-3" />
      {type}
    </Badge>
  );
}

export function TrainMiniRow({ train }: { train: Train }) {
  return (
    <div className="flex items-center gap-3 text-sm">
      <div className="font-bold text-rail-600 dark:text-rail-400">{train.number}</div>
      <div className="text-soft flex-1 truncate">{train.name}</div>
    </div>
  );
}
