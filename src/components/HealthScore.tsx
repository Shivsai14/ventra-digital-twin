import { useAnimatedNumber } from "@/utils/useAnimatedNumber";
import { Panel, PanelHeading, severityColor } from "@/components/ui-kit";
import type { Severity } from "@/types/simulation";

export function HealthScore({
  score,
  severity,
}: {
  score: number;
  severity: Severity;
}) {
  const animated = useAnimatedNumber(score);
  const radius = 68;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - animated / 100);
  const color = severityColor[severity];

  return (
    <Panel className="flex h-full flex-col">
      <PanelHeading eyebrow="System Assessment" title="Simulated Health Score" />
      <div className="flex flex-1 flex-col items-center justify-center">
        <div className="relative">
          <svg width="180" height="180" viewBox="0 0 180 180">
            <circle
              cx="90"
              cy="90"
              r={radius}
              fill="none"
              stroke="var(--border)"
              strokeWidth="12"
            />
            <circle
              cx="90"
              cy="90"
              r={radius}
              fill="none"
              stroke={color}
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              transform="rotate(-90 90 90)"
              style={{ filter: `drop-shadow(0 0 8px ${color})` }}
            />
          </svg>
          <div className="absolute inset-0 grid place-items-center">
            <div className="text-center">
              <p
                className="font-mono text-4xl font-semibold tabular-nums"
                style={{ color }}
              >
                {Math.round(animated)}
              </p>
              <p className="label-tech mt-0.5">/ 100</p>
            </div>
          </div>
        </div>
        <p className="mt-3 text-center text-[0.7rem] text-muted-foreground">
          Derived from simulated multisensor behaviour.
        </p>
      </div>
    </Panel>
  );
}
