import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { Panel, PanelHeading, statusColor } from "@/components/ui-kit";
import type { SensorData, TwinStatus } from "@/types/simulation";

export function SensorComparison({
  sensors,
  status,
  runKey,
}: {
  sensors: SensorData[];
  status: TwinStatus;
  runKey: number;
}) {
  const data = sensors.map((s) => ({
    sensor: s.short,
    value: s.normalized,
    unit: s.unit,
  }));
  const color = statusColor[status];

  return (
    <Panel className="h-full">
      <PanelHeading eyebrow="Normalized Profile" title="Multisensor Comparison" />
      <div className="h-[230px] w-full" key={runKey}>
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={data} outerRadius="72%">
            <PolarGrid stroke="var(--border)" />
            <PolarAngleAxis
              dataKey="sensor"
              tick={{
                fontSize: 10,
                fontFamily: "var(--font-mono)",
                fill: "var(--muted-foreground)",
              }}
            />
            <PolarRadiusAxis
              domain={[0, 100]}
              tick={{ fontSize: 9, fill: "var(--muted-foreground)" }}
              axisLine={false}
            />
            <Tooltip
              contentStyle={{
                background: "var(--panel-raised)",
                border: "1px solid var(--border)",
                borderRadius: 10,
                fontFamily: "var(--font-mono)",
                fontSize: 11,
              }}
              formatter={(v: number) => [`${v} / 100`, "Normalized"]}
            />
            <Radar
              dataKey="value"
              stroke={color}
              fill={color}
              fillOpacity={0.25}
              strokeWidth={2}
              animationDuration={700}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-2 grid grid-cols-3 gap-2">
        {sensors.map((s) => (
          <div key={s.key} className="rounded-md border border-border bg-panel-raised/40 px-2 py-1">
            <p className="font-mono text-[0.55rem] tracking-[0.12em] text-muted-foreground uppercase">
              {s.short}
            </p>
            <p className="font-mono text-xs tabular-nums">{s.normalized}</p>
          </div>
        ))}
      </div>
      <p className="mt-2 font-mono text-[0.62rem] tracking-wide text-muted-foreground">
        Simulated / normalized data
      </p>
    </Panel>
  );
}
