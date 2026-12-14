import { createFileRoute } from "@tanstack/react-router";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useSimulation } from "@/context/SimulationContext";
import { useAnimatedNumber } from "@/utils/useAnimatedNumber";
import type { SensorData, SensorStatus, TrendPoint } from "@/types/simulation";

const TITLE = "VENTRA — Ventilator Digital Twin";
const DESCRIPTION =
  "Full-screen multisensor engineering telemetry workstation displaying live simulated trends, statistics, and signal processing across all 6 ventilator sensors.";

const STATUS_HEX: Record<SensorStatus, string> = {
  NORMAL: "#22d3ee",
  WARNING: "#f59e0b",
  CRITICAL: "#ef4444",
};

const AXIS_TICK = {
  fontSize: 9.5,
  fontFamily: "var(--font-mono)",
  fill: "#6f89a8",
};

export const Route = createFileRoute("/dashboard/telemetry")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
    ],
  }),
  component: TelemetryScreen,
});

function computeStats(points: TrendPoint[]) {
  if (points.length === 0) return { min: 0, max: 0, avg: 0 };
  let min = Infinity;
  let max = -Infinity;
  let sum = 0;
  for (const p of points) {
    if (p.value < min) min = p.value;
    if (p.value > max) max = p.value;
    sum += p.value;
  }
  return { min, max, avg: sum / points.length };
}

function computeSensorHealth(sensor: SensorData): number {
  if (sensor.status === "NORMAL") {
    return Math.max(91, Math.min(99, 98 - Math.round(Math.abs(sensor.normalized - 50) * 0.1)));
  }
  if (sensor.status === "WARNING") {
    return Math.max(58, Math.min(78, 74 - Math.round(Math.abs(sensor.normalized - 50) * 0.25)));
  }
  return Math.max(24, Math.min(48, 44 - Math.round(Math.abs(sensor.normalized - 50) * 0.3)));
}

function SensorTelemetryCell({ sensor, points }: { sensor: SensorData; points: TrendPoint[] }) {
  const animated = useAnimatedNumber(sensor.value, 500);
  const color = STATUS_HEX[sensor.status];
  const stats = computeStats(points);
  const health = computeSensorHealth(sensor);
  const gradId = `tel-grad-${sensor.key}`;

  return (
    <section className="cmd-glass flex flex-col border border-cyan-400/18 p-3.5">
      {/* Header Row */}
      <div className="flex items-start justify-between gap-2 border-b border-cyan-400/12 pb-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] font-semibold tracking-[0.14em] text-cyan-400">
              {sensor.id}
            </span>
            <span className="text-slate-600">/</span>
            <h2 className="truncate font-display text-sm font-semibold tracking-wider text-slate-100 uppercase">
              {sensor.name}
            </h2>
          </div>
          <p className="mt-0.5 font-mono text-[9.5px] text-slate-500">
            Operating Range: {sensor.min}–{sensor.max} {sensor.unit} · Trend:{" "}
            {sensor.trend.toUpperCase()}
          </p>
        </div>

        <span
          className="shrink-0 border px-2 py-0.5 font-mono text-[9.5px] font-semibold tracking-[0.14em] uppercase"
          style={{
            color,
            borderColor: `${color}66`,
            backgroundColor: `${color}14`,
          }}
        >
          {sensor.status}
        </span>
      </div>

      {/* Live Value + Min / Avg / Max / Health Metrics */}
      <div className="mt-2.5 flex flex-wrap items-end justify-between gap-3">
        <div className="flex items-baseline gap-1.5">
          <span
            className="font-mono text-2xl font-semibold leading-none tabular-nums"
            style={{ color: sensor.status === "NORMAL" ? "#e6f0fa" : color }}
          >
            {animated.toFixed(sensor.decimals)}
          </span>
          <span className="font-mono text-[11px] text-slate-400">{sensor.unit}</span>
        </div>

        <div className="grid grid-cols-4 gap-3 text-right font-mono tabular-nums">
          <MetricStat label="MIN" value={stats.min.toFixed(sensor.decimals)} />
          <MetricStat label="AVG" value={stats.avg.toFixed(sensor.decimals)} />
          <MetricStat label="MAX" value={stats.max.toFixed(sensor.decimals)} />
          <MetricStat label="HEALTH" value={`${health}%`} accent={color} />
        </div>
      </div>

      {/* Detailed Historical Trend Graph */}
      <div className="mt-3 h-[175px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={points} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
            <defs>
              <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity={0.32} />
                <stop offset="100%" stopColor={color} stopOpacity={0.01} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="rgba(56, 189, 248, 0.1)" strokeDasharray="2 4" />
            <XAxis
              dataKey="label"
              tick={AXIS_TICK}
              interval={9}
              tickLine={false}
              axisLine={{ stroke: "rgba(56, 189, 248, 0.2)" }}
            />
            <YAxis
              tick={AXIS_TICK}
              tickLine={false}
              axisLine={{ stroke: "rgba(56, 189, 248, 0.2)" }}
              domain={["auto", "auto"]}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#061022",
                border: "1px solid rgba(34, 211, 238, 0.35)",
                borderRadius: 2,
                fontFamily: "var(--font-mono)",
                fontSize: 10.5,
              }}
              labelStyle={{ color: "#7e97b4" }}
              formatter={(v: number) => [`${v} ${sensor.unit}`, sensor.name]}
            />
            <Area
              type="monotone"
              dataKey="value"
              stroke={color}
              strokeWidth={1.9}
              fill={`url(#${gradId})`}
              dot={false}
              animationDuration={450}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

function MetricStat({ label, value, accent }: { label: string; value: string; accent?: string }) {
  return (
    <div>
      <p className="text-[8.5px] tracking-[0.14em] text-slate-500 uppercase">{label}</p>
      <p
        className="mt-0.5 text-[11px] font-medium text-slate-200"
        style={accent ? { color: accent } : undefined}
      >
        {value}
      </p>
    </div>
  );
}

function TelemetryScreen() {
  const { result, simulationRunning, lastUpdated } = useSimulation();
  const nominalCount = result.sensors.filter((s) => s.status === "NORMAL").length;
  const alertCount = result.sensors.length - nominalCount;

  return (
    <main className="flex-1 overflow-y-auto bg-transparent p-3 lg:p-4">
      <div className="mx-auto flex max-w-[1800px] flex-col gap-3">
        {/* Compact Engineering Header Ribbon */}
        <div className="cmd-panel flex flex-wrap items-center justify-between gap-3 px-4 py-2.5">
          <div className="flex items-center gap-3">
            <h1 className="font-display text-sm font-bold tracking-[0.2em] text-cyan-300 uppercase">
              Multisensor Telemetry Array
            </h1>
            <span className="text-slate-600">·</span>
            <span className="font-mono text-[10.5px] tracking-[0.12em] text-slate-300 uppercase">
              Scenario: {result.scenarioLabel}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4 font-mono text-[10px] tracking-[0.12em] text-slate-400 uppercase tabular-nums">
            <span>
              NOMINAL: <strong className="text-cyan-300">{nominalCount}/6</strong>
            </span>
            <span>
              ALERTS:{" "}
              <strong className={alertCount > 0 ? "text-amber-400" : "text-slate-300"}>
                {alertCount}
              </strong>
            </span>
            <span>WINDOW: 48 SAMPLES</span>
            <span>
              SYNC: {simulationRunning ? `LIVE (${lastUpdated ?? "--:--:--"})` : "STANDBY"}
            </span>
          </div>
        </div>

        {/* Structured 6-Sensor Precision Matrix */}
        <div className="grid grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-3">
          {result.sensors.map((sensor) => (
            <SensorTelemetryCell
              key={sensor.key}
              sensor={sensor}
              points={result.trends[sensor.key]}
            />
          ))}
        </div>

        {/* Lower Analytical Band: Pressure Signal Processing + Normalized Sensor Matrix */}
        <div className="grid grid-cols-1 gap-3 xl:grid-cols-[1.55fr_1fr]">
          {/* Pressure Signal Processing (Raw vs Filtered) */}
          <section className="cmd-panel p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-cyan-400/12 pb-2">
              <div>
                <h2 className="font-display text-xs font-semibold tracking-[0.18em] text-cyan-300 uppercase">
                  Pressure Signal Processing — Moving Average Filter
                </h2>
                <p className="mt-0.5 font-mono text-[10px] text-slate-400">
                  Raw noisy airway pressure vs centred 7-sample moving-average filtered trace
                  (cmH₂O)
                </p>
              </div>
              <span className="font-mono text-[10px] tracking-[0.14em] text-slate-400 uppercase">
                PRS-01 · SIMULATED SIGNAL
              </span>
            </div>

            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={result.pressureSignal}
                  margin={{ top: 8, right: 12, left: -14, bottom: 0 }}
                >
                  <CartesianGrid stroke="rgba(56, 189, 248, 0.1)" strokeDasharray="2 4" />
                  <XAxis
                    dataKey="label"
                    tick={AXIS_TICK}
                    interval={7}
                    tickLine={false}
                    axisLine={{ stroke: "rgba(56, 189, 248, 0.2)" }}
                  />
                  <YAxis
                    tick={AXIS_TICK}
                    tickLine={false}
                    axisLine={{ stroke: "rgba(56, 189, 248, 0.2)" }}
                    domain={["auto", "auto"]}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#061022",
                      border: "1px solid rgba(34, 211, 238, 0.35)",
                      borderRadius: 2,
                      fontFamily: "var(--font-mono)",
                      fontSize: 10.5,
                    }}
                  />
                  <Legend
                    wrapperStyle={{
                      fontFamily: "var(--font-mono)",
                      fontSize: 10,
                      letterSpacing: "0.12em",
                      textTransform: "uppercase",
                    }}
                  />
                  <Line
                    type="linear"
                    dataKey="raw"
                    name="Raw Pressure"
                    stroke="#64748b"
                    strokeWidth={1.1}
                    dot={false}
                    opacity={0.75}
                    isAnimationActive={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="filtered"
                    name="Filtered Pressure"
                    stroke="#22d3ee"
                    strokeWidth={2.2}
                    dot={false}
                    animationDuration={500}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Compact Channel Calibration Summary Table */}
          <section className="cmd-panel p-4">
            <div className="mb-3 flex items-center justify-between border-b border-cyan-400/12 pb-2">
              <h2 className="font-display text-xs font-semibold tracking-[0.18em] text-cyan-300 uppercase">
                Channel Calibration Summary
              </h2>
              <span className="font-mono text-[9.5px] tracking-[0.14em] text-slate-400 uppercase">
                NORMALIZED 0–100%
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse font-mono text-[11px] tabular-nums">
                <thead>
                  <tr className="border-b border-cyan-400/15 text-left text-[9.5px] tracking-[0.14em] text-slate-500 uppercase">
                    <th className="py-1.5 pr-2 font-medium">Channel</th>
                    <th className="py-1.5 pr-2 font-medium">Reading</th>
                    <th className="py-1.5 pr-2 font-medium">Norm Band</th>
                    <th className="py-1.5 text-right font-medium">State</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cyan-400/10">
                  {result.sensors.map((s) => {
                    const color = STATUS_HEX[s.status];
                    return (
                      <tr key={s.key} className="hover:bg-cyan-400/[0.03]">
                        <td className="py-2 pr-2">
                          <span className="text-cyan-400">{s.id}</span>
                          <span className="ml-2 text-slate-300">{s.name}</span>
                        </td>
                        <td className="py-2 pr-2 text-slate-100">
                          {s.value.toFixed(s.decimals)}{" "}
                          <span className="text-slate-500">{s.unit}</span>
                        </td>
                        <td className="py-2 pr-3">
                          <div className="flex items-center gap-2">
                            <div className="h-1.5 w-20 overflow-hidden bg-slate-800">
                              <div
                                className="h-full transition-[width] duration-500"
                                style={{
                                  width: `${Math.max(4, s.normalized)}%`,
                                  backgroundColor: color,
                                }}
                              />
                            </div>
                            <span className="text-[10px] text-slate-400">{s.normalized}%</span>
                          </div>
                        </td>
                        <td
                          className="py-2 text-right text-[10px] font-semibold tracking-[0.12em]"
                          style={{ color }}
                        >
                          {s.status}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
