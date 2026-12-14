import { useAnimatedNumber } from "@/utils/useAnimatedNumber";
import { cn } from "@/lib/utils";
import type {
  FaultPredictionResult,
  SensorData,
  SensorKey,
  SensorStatus,
  Severity,
  SignalPoint,
  TwinRegion,
  TwinStatus,
} from "@/types/simulation";

const SENSOR_TO_REGION: Record<SensorKey, TwinRegion> = {
  pressure: "tubing",
  flow: "airflow",
  temperature: "thermal",
  oxygen: "oxygen",
  motorCurrent: "motor",
  vibration: "motor",
};

const STATUS_HEX: Record<SensorStatus, string> = {
  NORMAL: "#22d3ee",
  WARNING: "#f59e0b",
  CRITICAL: "#ef4444",
};

const STATUS_SHORT: Record<SensorStatus, string> = {
  NORMAL: "NORM",
  WARNING: "WARN",
  CRITICAL: "CRIT",
};

function MicroSpark({ values, color }: { values: number[]; color: string }) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const pts = values
    .map((v, i) => {
      const x = (i / Math.max(1, values.length - 1)) * 72;
      const y = 18 - ((v - min) / span) * 14 - 2;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <svg viewBox="0 0 72 18" className="h-[18px] w-[68px] shrink-0" aria-hidden="true">
      <polyline
        points={pts}
        fill="none"
        stroke={color}
        strokeWidth="1.4"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}

function SensorRow({
  sensor,
  isInspected,
  onSelect,
}: {
  sensor: SensorData;
  isInspected: boolean;
  onSelect: () => void;
}) {
  const animated = useAnimatedNumber(sensor.value, 550);
  const color = STATUS_HEX[sensor.status];

  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "group flex w-full flex-col gap-1.5 border-b border-cyan-400/10 px-3 py-2 text-left transition-colors last:border-b-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-cyan-400",
        isInspected ? "bg-cyan-400/12" : "hover:bg-cyan-400/[0.05]",
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-baseline gap-2">
          <span className="font-mono text-[10px] font-medium tracking-[0.12em] text-cyan-400/85">
            {sensor.id}
          </span>
          <span className="truncate text-xs font-medium text-slate-200">{sensor.name}</span>
        </div>
        <span
          className="font-mono text-[9px] font-semibold tracking-[0.14em] uppercase"
          style={{ color }}
        >
          {STATUS_SHORT[sensor.status]}
        </span>
      </div>

      <div className="flex items-center justify-between gap-2">
        <div className="flex items-baseline gap-1">
          <span
            className="font-mono text-base font-semibold leading-none tabular-nums"
            style={{ color: sensor.status === "NORMAL" ? "#e6f0fa" : color }}
          >
            {animated.toFixed(sensor.decimals)}
          </span>
          <span className="font-mono text-[10px] text-slate-400">{sensor.unit}</span>
        </div>

        <MicroSpark values={sensor.sparkline} color={color} />
      </div>

      {/* Compact calibrated bar indicator */}
      <div className="h-[3px] w-full overflow-hidden bg-slate-800/90">
        <div
          className="h-full transition-[width] duration-500 ease-out"
          style={{
            width: `${Math.max(4, sensor.normalized)}%`,
            backgroundColor: color,
            boxShadow: `0 0 8px ${color}80`,
          }}
        />
      </div>
    </button>
  );
}

function HealthWave({ signal, color }: { signal: SignalPoint[]; color: string }) {
  const slice = signal.slice(-24);
  const vals = slice.map((p) => p.filtered);
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  const span = max - min || 1;
  const pts = vals
    .map((v, i) => {
      const x = (i / Math.max(1, vals.length - 1)) * 120;
      const y = 26 - ((v - min) / span) * 20 - 3;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <svg viewBox="0 0 120 26" className="h-6 w-full" aria-hidden="true">
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

export function OverviewLeftPanel({
  sensors,
  healthScore,
  twinStatus,
  severity,
  prediction,
  pressureSignal,
  inspectedRegion,
  onInspectRegion,
}: {
  sensors: SensorData[];
  healthScore: number;
  twinStatus: TwinStatus;
  severity: Severity;
  prediction: FaultPredictionResult;
  pressureSignal: SignalPoint[];
  inspectedRegion: TwinRegion | null;
  onInspectRegion: (region: TwinRegion | null) => void;
}) {
  const animatedHealth = useAnimatedNumber(healthScore, 650);
  const healthColor =
    twinStatus === "CRITICAL" ? "#ef4444" : twinStatus === "WARNING" ? "#f59e0b" : "#22d3ee";

  const healthLabel =
    twinStatus === "NORMAL" ? "HEALTHY" : twinStatus === "WARNING" ? "WARNING" : "CRITICAL";

  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - animatedHealth / 100);

  return (
    <aside className="cmd-glass flex h-full flex-col border-r border-cyan-400/20">
      {/* Section Header */}
      <div className="flex items-center justify-between border-b border-cyan-400/18 bg-cyan-950/15 px-3 py-2">
        <h2 className="font-display text-[11px] font-semibold tracking-[0.18em] text-cyan-300 uppercase">
          Live Sensor Telemetry
        </h2>
        <span className="font-mono text-[9px] tracking-[0.14em] text-slate-400 uppercase">
          6 CHANNELS
        </span>
      </div>

      {/* 6 Compact Sensor Rows */}
      <div className="flex flex-1 flex-col justify-between overflow-y-auto">
        <div>
          {sensors.map((sensor) => {
            const region = SENSOR_TO_REGION[sensor.key];
            const isInspected = inspectedRegion === region;
            return (
              <SensorRow
                key={sensor.key}
                sensor={sensor}
                isInspected={isInspected}
                onSelect={() => onInspectRegion(isInspected ? null : region)}
              />
            );
          })}
        </div>

        {/* System Health Circular Gauge Section (mirrors reference video circular dials) */}
        <div className="mt-auto border-t border-cyan-400/20 bg-[#061126]/65 px-3 py-3">
          <div className="mb-2 flex items-center justify-between">
            <span className="font-display text-[11px] font-semibold tracking-[0.18em] text-cyan-300 uppercase">
              System Health
            </span>
            <span
              className="font-mono text-[10px] font-semibold tracking-[0.14em] uppercase"
              style={{ color: healthColor }}
            >
              {healthLabel}
            </span>
          </div>

          <div className="flex items-center gap-3.5">
            {/* Circular Telemetry Gauge */}
            <div className="relative shrink-0">
              <svg width="92" height="92" viewBox="0 0 92 92">
                {/* Outer technical calibration ring */}
                <circle
                  cx="46"
                  cy="46"
                  r="43"
                  fill="none"
                  stroke="rgba(56, 189, 248, 0.16)"
                  strokeWidth="1"
                  strokeDasharray="3 4"
                />
                {/* Track */}
                <circle
                  cx="46"
                  cy="46"
                  r={radius}
                  fill="none"
                  stroke="rgba(30, 58, 95, 0.55)"
                  strokeWidth="6"
                />
                {/* Active health arc */}
                <circle
                  cx="46"
                  cy="46"
                  r={radius}
                  fill="none"
                  stroke={healthColor}
                  strokeWidth="6"
                  strokeLinecap="butt"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  transform="rotate(-90 46 46)"
                  style={{ filter: `drop-shadow(0 0 6px ${healthColor}99)` }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span
                  className="font-mono text-xl font-semibold leading-none tabular-nums"
                  style={{ color: healthColor }}
                >
                  {Math.round(animatedHealth)}%
                </span>
                <span className="mt-1 font-mono text-[8px] tracking-[0.16em] text-slate-400 uppercase">
                  INDEX
                </span>
              </div>
            </div>

            {/* Supporting Diagnostic Readout & Waveform */}
            <div className="min-w-0 flex-1 space-y-1.5">
              <div>
                <p className="font-mono text-[9px] tracking-[0.14em] text-slate-500 uppercase">
                  Classifier State
                </p>
                <p
                  className="truncate font-display text-sm font-semibold tracking-wide"
                  style={{ color: healthColor }}
                >
                  {prediction.predicted}
                </p>
              </div>

              <div className="flex items-center justify-between font-mono text-[10px] tabular-nums">
                <span className="text-slate-400">CONF {prediction.confidence}%</span>
                <span className="text-slate-500">·</span>
                <span style={{ color: healthColor }}>SEV {severity}</span>
              </div>

              <div className="border-t border-cyan-400/12 pt-1">
                <HealthWave signal={pressureSignal} color={healthColor} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
