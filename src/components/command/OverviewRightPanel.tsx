import { Link } from "@tanstack/react-router";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  ComposedChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ArrowUpRight } from "lucide-react";
import type { SensorData, Severity, SignalPoint, TrendPoint, TwinStatus } from "@/types/simulation";

const AXIS_TICK = {
  fontSize: 9,
  fontFamily: "var(--font-mono)",
  fill: "#6f89a8",
};

export function OverviewRightPanel({
  pressureSignal,
  flowTrend,
  sensors,
  scenarioLabel,
  severity,
  twinStatus,
  recommendation,
  simulationRunning,
  lastUpdated,
}: {
  pressureSignal: SignalPoint[];
  flowTrend: TrendPoint[];
  sensors: SensorData[];
  scenarioLabel: string;
  severity: Severity;
  twinStatus: TwinStatus;
  recommendation: string;
  simulationRunning: boolean;
  lastUpdated: string | null;
}) {
  const pressureSensor = sensors.find((s) => s.key === "pressure");
  const flowSensor = sensors.find((s) => s.key === "flow");
  const motorSensor = sensors.find((s) => s.key === "motorCurrent");

  const warningCount = sensors.filter((s) => s.status === "WARNING").length;
  const criticalCount = sensors.filter((s) => s.status === "CRITICAL").length;
  const nominalCount = sensors.length - warningCount - criticalCount;

  const pressureColor =
    pressureSensor?.status === "CRITICAL"
      ? "#ef4444"
      : pressureSensor?.status === "WARNING"
        ? "#f59e0b"
        : "#22d3ee";

  const flowColor =
    flowSensor?.status === "CRITICAL"
      ? "#ef4444"
      : flowSensor?.status === "WARNING"
        ? "#f59e0b"
        : "#38bdf8";

  const powerStatus =
    motorSensor?.status === "CRITICAL"
      ? { label: "OVERLOAD", color: "#ef4444" }
      : motorSensor?.status === "WARNING"
        ? { label: "ELEVATED", color: "#f59e0b" }
        : { label: "NOMINAL", color: "#22d3ee" };

  const conditionColor =
    twinStatus === "CRITICAL" ? "#ef4444" : twinStatus === "WARNING" ? "#f59e0b" : "#22d3ee";

  return (
    <aside className="cmd-glass flex h-full flex-col border-l border-cyan-400/20">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-cyan-400/18 bg-cyan-950/15 px-3 py-2">
        <h2 className="font-display text-[11px] font-semibold tracking-[0.18em] text-cyan-300 uppercase">
          Live Analytics
        </h2>
        <Link
          to="/dashboard/telemetry"
          className="inline-flex items-center gap-1 font-mono text-[9px] tracking-[0.14em] text-slate-400 uppercase transition-colors hover:text-cyan-300"
        >
          FULL TELEMETRY
          <ArrowUpRight className="size-3" />
        </Link>
      </div>

      {/* Charts + Operational Monitoring Stack */}
      <div className="flex flex-1 flex-col justify-between overflow-y-auto">
        {/* Chart 1: Airway Pressure Waveform (Filtered + Raw) */}
        <div className="border-b border-cyan-400/12 px-3 py-2.5">
          <div className="mb-1.5 flex items-baseline justify-between gap-2">
            <div>
              <p className="font-mono text-[9px] tracking-[0.15em] text-slate-400 uppercase">
                PRS-01 · Airway Pressure
              </p>
              <p className="font-mono text-[9px] text-slate-500">Filtered vs Raw Signal (cmH₂O)</p>
            </div>
            <div className="text-right font-mono tabular-nums">
              <span className="text-sm font-semibold" style={{ color: pressureColor }}>
                {pressureSensor ? pressureSensor.value.toFixed(1) : "--"}
              </span>
              <span className="ml-1 text-[9px] text-slate-400">cmH₂O</span>
            </div>
          </div>

          <div className="h-[146px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={pressureSignal}
                margin={{ top: 6, right: 6, left: -24, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="overviewPressureGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={pressureColor} stopOpacity={0.32} />
                    <stop offset="100%" stopColor={pressureColor} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  stroke="rgba(56, 189, 248, 0.1)"
                  strokeDasharray="2 4"
                  vertical={false}
                />
                <XAxis
                  dataKey="label"
                  tick={AXIS_TICK}
                  interval={11}
                  tickLine={false}
                  axisLine={{ stroke: "rgba(56, 189, 248, 0.18)" }}
                />
                <YAxis
                  tick={AXIS_TICK}
                  tickLine={false}
                  axisLine={{ stroke: "rgba(56, 189, 248, 0.18)" }}
                  domain={["auto", "auto"]}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#061022",
                    border: "1px solid rgba(34, 211, 238, 0.35)",
                    borderRadius: 2,
                    fontFamily: "var(--font-mono)",
                    fontSize: 10,
                    padding: "6px 8px",
                  }}
                  labelStyle={{ color: "#7e97b4" }}
                />
                <Line
                  type="linear"
                  dataKey="raw"
                  name="Raw"
                  stroke="#64748b"
                  strokeWidth={1}
                  strokeDasharray="2 2"
                  dot={false}
                  opacity={0.65}
                  isAnimationActive={false}
                />
                <Area
                  type="monotone"
                  dataKey="filtered"
                  name="Filtered"
                  stroke={pressureColor}
                  strokeWidth={1.8}
                  fill="url(#overviewPressureGrad)"
                  dot={false}
                  animationDuration={450}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Flow Rate Waveform */}
        <div className="border-b border-cyan-400/12 px-3 py-2.5">
          <div className="mb-1.5 flex items-baseline justify-between gap-2">
            <div>
              <p className="font-mono text-[9px] tracking-[0.15em] text-slate-400 uppercase">
                FLW-02 · Flow Rate Waveform
              </p>
              <p className="font-mono text-[9px] text-slate-500">
                Simulated Inspiratory Flow (L/min)
              </p>
            </div>
            <div className="text-right font-mono tabular-nums">
              <span className="text-sm font-semibold" style={{ color: flowColor }}>
                {flowSensor ? flowSensor.value.toFixed(1) : "--"}
              </span>
              <span className="ml-1 text-[9px] text-slate-400">L/min</span>
            </div>
          </div>

          <div className="h-[146px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={flowTrend} margin={{ top: 6, right: 6, left: -24, bottom: 0 }}>
                <defs>
                  <linearGradient id="overviewFlowGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={flowColor} stopOpacity={0.34} />
                    <stop offset="100%" stopColor={flowColor} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  stroke="rgba(56, 189, 248, 0.1)"
                  strokeDasharray="2 4"
                  vertical={false}
                />
                <XAxis
                  dataKey="label"
                  tick={AXIS_TICK}
                  interval={11}
                  tickLine={false}
                  axisLine={{ stroke: "rgba(56, 189, 248, 0.18)" }}
                />
                <YAxis
                  tick={AXIS_TICK}
                  tickLine={false}
                  axisLine={{ stroke: "rgba(56, 189, 248, 0.18)" }}
                  domain={["auto", "auto"]}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#061022",
                    border: "1px solid rgba(34, 211, 238, 0.35)",
                    borderRadius: 2,
                    fontFamily: "var(--font-mono)",
                    fontSize: 10,
                    padding: "6px 8px",
                  }}
                  labelStyle={{ color: "#7e97b4" }}
                  formatter={(v: number) => [`${v} L/min`, "Flow"]}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  name="Flow"
                  stroke={flowColor}
                  strokeWidth={1.8}
                  fill="url(#overviewFlowGrad)"
                  dot={false}
                  animationDuration={450}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Compact Engineering Status Panels */}
        <div className="mt-auto bg-[#061126]/65">
          <div className="grid grid-cols-2 divide-x divide-y divide-cyan-400/12 border-b border-cyan-400/12">
            <StatusCell
              label="Operating Condition"
              value={scenarioLabel.toUpperCase()}
              sub={`SEVERITY: ${severity}`}
              accent={conditionColor}
            />
            <StatusCell
              label="Power Status"
              value={powerStatus.label}
              sub={motorSensor ? `MTR-05 · ${motorSensor.value.toFixed(2)} A` : "MTR-05 · -- A"}
              accent={powerStatus.color}
            />
            <StatusCell
              label="Communication"
              value={simulationRunning ? "SIM SYNC 1Hz" : "STANDBY"}
              sub={lastUpdated ? `LAST TICK ${lastUpdated}` : "LOCAL ENGINE"}
              accent={simulationRunning ? "#22d3ee" : "#7e97b4"}
            />
            <StatusCell
              label="Sensor Status"
              value={
                criticalCount > 0
                  ? `${criticalCount} CRITICAL`
                  : warningCount > 0
                    ? `${warningCount} WARNING`
                    : "6/6 NOMINAL"
              }
              sub={`${nominalCount} NORM · ${warningCount} WARN · ${criticalCount} CRIT`}
              accent={criticalCount > 0 ? "#ef4444" : warningCount > 0 ? "#f59e0b" : "#22d3ee"}
            />
          </div>

          {/* Concise Maintenance Guidance Strip */}
          <div className="px-3 py-2.5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[9px] tracking-[0.16em] text-slate-500 uppercase">
                Recommended Action
              </span>
              <Link
                to="/dashboard/diagnostics"
                className="font-mono text-[9px] tracking-[0.14em] text-cyan-400 uppercase hover:text-cyan-300"
              >
                DIAGNOSTICS →
              </Link>
            </div>
            <p className="mt-1 text-[11px] leading-snug text-slate-300">{recommendation}</p>
          </div>
        </div>
      </div>
    </aside>
  );
}

function StatusCell({
  label,
  value,
  sub,
  accent,
}: {
  label: string;
  value: string;
  sub: string;
  accent: string;
}) {
  return (
    <div className="px-3 py-2">
      <p className="font-mono text-[8.5px] tracking-[0.15em] text-slate-500 uppercase">{label}</p>
      <p
        className="mt-0.5 truncate font-mono text-[11px] font-semibold tracking-wide"
        style={{ color: accent }}
      >
        {value}
      </p>
      <p className="mt-0.5 truncate font-mono text-[9px] text-slate-400 tabular-nums">{sub}</p>
    </div>
  );
}
