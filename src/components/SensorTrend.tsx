import { useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Panel, PanelHeading, statusColor } from "@/components/ui-kit";
import { cn } from "@/lib/utils";
import type { SensorData, SensorKey, TrendPoint } from "@/types/simulation";

const axisStyle = {
  fontSize: 10,
  fontFamily: "var(--font-mono)",
  fill: "var(--muted-foreground)",
};

export function SensorTrend({
  sensors,
  trends,
  runKey,
}: {
  sensors: SensorData[];
  trends: Record<SensorKey, TrendPoint[]>;
  runKey: number;
}) {
  const [active, setActive] = useState<SensorKey>("pressure");
  const sensor = sensors.find((s) => s.key === active) ?? sensors[0]!;
  const data = trends[sensor.key];
  const color = statusColor[sensor.status];

  return (
    <Panel className="h-full">
      <PanelHeading
        eyebrow="Time-Domain Telemetry"
        title="Simulated Sensor Trend"
        right={
          <div className="flex flex-wrap gap-1.5">
            {sensors.map((s) => (
              <button
                key={s.key}
                type="button"
                onClick={() => setActive(s.key)}
                className={cn(
                  "rounded-md border px-2.5 py-1 font-mono text-[0.62rem] tracking-[0.14em] uppercase transition-colors",
                  s.key === active
                    ? "border-primary/50 bg-primary/15 text-primary"
                    : "border-border text-muted-foreground hover:text-foreground",
                )}
              >
                {s.short}
              </button>
            ))}
          </div>
        }
      />

      <div className="h-[260px] w-full" key={`${runKey}-${sensor.key}`}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
            <defs>
              <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity={0.35} />
                <stop offset="100%" stopColor={color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="var(--border)" strokeDasharray="3 5" opacity={0.6} />
            <XAxis
              dataKey="label"
              tick={axisStyle}
              interval={7}
              tickLine={false}
              axisLine={{ stroke: "var(--border)" }}
            />
            <YAxis
              tick={axisStyle}
              tickLine={false}
              axisLine={{ stroke: "var(--border)" }}
              width={54}
              domain={["auto", "auto"]}
              label={{
                value: sensor.unit,
                angle: -90,
                position: "insideLeft",
                style: { ...axisStyle, fontSize: 9 },
              }}
            />
            <Tooltip
              contentStyle={{
                background: "var(--panel-raised)",
                border: "1px solid var(--border)",
                borderRadius: 10,
                fontFamily: "var(--font-mono)",
                fontSize: 11,
              }}
              labelStyle={{ color: "var(--muted-foreground)" }}
              formatter={(v: number) => [`${v} ${sensor.unit}`, sensor.name]}
            />
            <Area
              type="monotone"
              dataKey="value"
              stroke={color}
              strokeWidth={2}
              fill="url(#trendFill)"
              dot={false}
              isAnimationActive
              animationDuration={700}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <p className="mt-2 font-mono text-[0.62rem] tracking-wide text-muted-foreground">
        Simulated time window • {data.length} synthetic samples • {sensor.id}
      </p>
    </Panel>
  );
}
