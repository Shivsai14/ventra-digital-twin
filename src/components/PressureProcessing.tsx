import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Panel, PanelHeading } from "@/components/ui-kit";
import type { SignalPoint } from "@/types/simulation";

const axisStyle = {
  fontSize: 10,
  fontFamily: "var(--font-mono)",
  fill: "var(--muted-foreground)",
};

export function PressureProcessing({
  signal,
  runKey,
}: {
  signal: SignalPoint[];
  runKey: number;
}) {
  return (
    <Panel className="h-full">
      <PanelHeading eyebrow="Signal Processing" title="Pressure Signal Processing" />
      <div className="h-[260px] w-full" key={runKey}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={signal} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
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
              label={{
                value: "cmH₂O",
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
            />
            <Legend
              wrapperStyle={{
                fontFamily: "var(--font-mono)",
                fontSize: 10,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
              }}
            />
            <Line
              type="linear"
              dataKey="raw"
              name="Raw Pressure"
              stroke="var(--muted-foreground)"
              strokeWidth={1}
              dot={false}
              opacity={0.75}
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="filtered"
              name="Filtered Pressure"
              stroke="var(--cyan-signal)"
              strokeWidth={2.4}
              dot={false}
              animationDuration={700}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <p className="mt-2 font-mono text-[0.62rem] tracking-wide text-muted-foreground">
        Moving-average filtered • Simulated signal
      </p>
    </Panel>
  );
}
