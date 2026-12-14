import {
  Activity,
  Gauge,
  Minus,
  Thermometer,
  TrendingDown,
  TrendingUp,
  Waves,
  Wind,
  Zap,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { StatusChip, statusColor } from "@/components/ui-kit";
import { useAnimatedNumber } from "@/utils/useAnimatedNumber";
import type { SensorData, SensorKey } from "@/types/simulation";

const icons: Record<SensorKey, LucideIcon> = {
  pressure: Gauge,
  flow: Wind,
  temperature: Thermometer,
  oxygen: Activity,
  motorCurrent: Zap,
  vibration: Waves,
};

function Sparkline({ values, color }: { values: number[]; color: string }) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const pts = values
    .map((v, i) => {
      const x = (i / (values.length - 1)) * 100;
      const y = 26 - ((v - min) / span) * 22 - 2;
      return `${x.toFixed(2)},${y.toFixed(2)}`;
    })
    .join(" ");

  return (
    <svg viewBox="0 0 100 26" preserveAspectRatio="none" className="h-8 w-full">
      <polyline
        points={pts}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        vectorEffect="non-scaling-stroke"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SensorCard({ sensor }: { sensor: SensorData }) {
  const Icon = icons[sensor.key];
  const color = statusColor[sensor.status];
  const animated = useAnimatedNumber(sensor.value);
  const TrendIcon =
    sensor.trend === "up" ? TrendingUp : sensor.trend === "down" ? TrendingDown : Minus;

  return (
    <article
      className="panel p-4 transition-all duration-300 hover:border-primary/40"
      style={{ borderColor: sensor.status === "NORMAL" ? undefined : `${color}55` }}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2.5">
          <div
            className="grid size-9 place-items-center rounded-lg border"
            style={{ borderColor: `${color}55`, backgroundColor: `${color}14` }}
          >
            <Icon className="size-4" style={{ color }} />
          </div>
          <div>
            <p className="text-sm font-medium">{sensor.name}</p>
            <p className="font-mono text-[0.6rem] tracking-[0.14em] text-muted-foreground">
              {sensor.id}
            </p>
          </div>
        </div>
        <TrendIcon className="size-4" style={{ color }} />
      </div>

      <div className="mt-3 flex items-baseline gap-1.5">
        <span
          className="font-mono text-2xl font-semibold tabular-nums"
          style={{ color }}
        >
          {animated.toFixed(sensor.decimals)}
        </span>
        <span className="font-mono text-[0.7rem] text-muted-foreground">
          {sensor.unit}
        </span>
      </div>

      <Sparkline values={sensor.sparkline} color={color} />

      <div className="mt-1">
        <StatusChip status={sensor.status} />
      </div>
    </article>
  );
}
