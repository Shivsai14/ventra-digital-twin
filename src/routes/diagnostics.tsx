import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { Crosshair } from "lucide-react";
import { useSimulation } from "@/context/SimulationContext";
import { useAnimatedNumber } from "@/utils/useAnimatedNumber";
import type { SensorKey, SensorStatus, Severity, TwinRegion, TwinStatus } from "@/types/simulation";

const TITLE = "Diagnostics — VENTRA Ventilator Digital Twin";
const DESCRIPTION =
  "Aerospace-grade engineering diagnostics workstation presenting system health, subsystem diagnostics, fault classification, recommendations, and session fault history.";

const SEVERITY_LEVELS: Severity[] = ["LOW", "MODERATE", "HIGH", "CRITICAL"];

const SEVERITY_HEX: Record<Severity, string> = {
  LOW: "#22d3ee",
  MODERATE: "#f59e0b",
  HIGH: "#f97316",
  CRITICAL: "#ef4444",
};

const STATUS_HEX: Record<SensorStatus | TwinStatus, string> = {
  NORMAL: "#22d3ee",
  WARNING: "#f59e0b",
  CRITICAL: "#ef4444",
};

interface SubsystemSpec {
  region: TwinRegion;
  code: string;
  name: string;
  sensorKeys: SensorKey[];
}

const SUBSYSTEMS: SubsystemSpec[] = [
  {
    region: "tubing",
    code: "SUB-01",
    name: "Breathing Circuit & Tubing",
    sensorKeys: ["pressure"],
  },
  {
    region: "airflow",
    code: "SUB-02",
    name: "Airflow Delivery Path",
    sensorKeys: ["flow", "pressure"],
  },
  {
    region: "motor",
    code: "SUB-03",
    name: "Blower Motor & Bearings",
    sensorKeys: ["motorCurrent", "vibration"],
  },
  {
    region: "thermal",
    code: "SUB-04",
    name: "Thermal & Cooling Channel",
    sensorKeys: ["temperature"],
  },
  {
    region: "oxygen",
    code: "SUB-05",
    name: "Oxygen Mixing Inlet",
    sensorKeys: ["oxygen"],
  },
  {
    region: "outlet",
    code: "SUB-06",
    name: "Patient Airway Outlet",
    sensorKeys: ["pressure", "flow"],
  },
];

export const Route = createFileRoute("/diagnostics")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
    ],
  }),
  component: DiagnosticsScreen,
});

function DiagnosticsScreen() {
  const navigate = useNavigate();
  const { result, history, simulationRunning, demoMode, lastUpdated, setInspectedRegion } =
    useSimulation();

  const animatedHealth = useAnimatedNumber(result.healthScore, 600);
  const animatedConfidence = useAnimatedNumber(result.prediction.confidence, 600);

  const sevColor = SEVERITY_HEX[result.severity];
  const twinColor = STATUS_HEX[result.twinStatus];
  const sevIdx = SEVERITY_LEVELS.indexOf(result.severity);

  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - animatedHealth / 100);

  const radarData = result.sensors.map((s) => ({
    sensor: s.short,
    value: s.normalized,
  }));

  const handleInspectIn3D = (region: TwinRegion) => {
    setInspectedRegion(region);
    void navigate({ to: "/" });
  };

  return (
    <main className="flex-1 overflow-y-auto bg-transparent p-3 lg:p-4">
      <div className="mx-auto flex max-w-[1800px] flex-col gap-3">
        {/* Top Diagnostic Summary Band */}
        <div className="grid grid-cols-1 gap-2.5 lg:grid-cols-[1fr_1.15fr_1.25fr]">
          {/* Column 1: Overall System Health */}
          <section className="cmd-panel flex flex-col justify-between p-4">
            <div className="flex items-center justify-between border-b border-cyan-400/12 pb-2">
              <h1 className="font-display text-xs font-semibold tracking-[0.18em] text-cyan-300 uppercase">
                Overall System Health
              </h1>
              <span
                className="border px-2 py-0.5 font-mono text-[9.5px] font-semibold tracking-[0.14em] uppercase"
                style={{
                  color: twinColor,
                  borderColor: `${twinColor}66`,
                  backgroundColor: `${twinColor}14`,
                }}
              >
                {result.twinStatus}
              </span>
            </div>

            <div className="my-3 flex items-center gap-5">
              <div className="relative shrink-0">
                <svg width="108" height="108" viewBox="0 0 108 108">
                  <circle
                    cx="54"
                    cy="54"
                    r="50"
                    fill="none"
                    stroke="rgba(56, 189, 248, 0.16)"
                    strokeWidth="1"
                    strokeDasharray="3 4"
                  />
                  <circle
                    cx="54"
                    cy="54"
                    r={radius}
                    fill="none"
                    stroke="rgba(30, 58, 95, 0.55)"
                    strokeWidth="7"
                  />
                  <circle
                    cx="54"
                    cy="54"
                    r={radius}
                    fill="none"
                    stroke={twinColor}
                    strokeWidth="7"
                    strokeDasharray={circumference}
                    strokeDashoffset={dashOffset}
                    transform="rotate(-90 54 54)"
                    style={{ filter: `drop-shadow(0 0 7px ${twinColor}90)` }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span
                    className="font-mono text-2xl font-semibold leading-none tabular-nums"
                    style={{ color: twinColor }}
                  >
                    {Math.round(animatedHealth)}
                  </span>
                  <span className="mt-1 font-mono text-[9px] tracking-[0.14em] text-slate-400">
                    / 100
                  </span>
                </div>
              </div>

              <div className="min-w-0 flex-1 space-y-2 font-mono text-[10.5px]">
                <div>
                  <p className="text-[9px] tracking-[0.14em] text-slate-500 uppercase">
                    Operational Mode
                  </p>
                  <p className="mt-0.5 text-slate-200 uppercase">
                    {simulationRunning ? `ACTIVE · ${demoMode}` : "STANDBY"}
                  </p>
                </div>
                <div>
                  <p className="text-[9px] tracking-[0.14em] text-slate-500 uppercase">
                    Active Fault Regions
                  </p>
                  <p className="mt-0.5 text-slate-200 tabular-nums">
                    {result.hotspots.length === 0
                      ? "NONE DETECTED"
                      : `${result.hotspots.length} (${result.hotspots.join(", ").toUpperCase()})`}
                  </p>
                </div>
                <div>
                  <p className="text-[9px] tracking-[0.14em] text-slate-500 uppercase">
                    Last Diagnostic Sync
                  </p>
                  <p className="mt-0.5 text-slate-400 tabular-nums">
                    {lastUpdated ?? "INITIAL BASELINE"}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Column 2: Fault Detection & Severity */}
          <section className="cmd-panel flex flex-col justify-between p-4">
            <div className="flex items-center justify-between border-b border-cyan-400/12 pb-2">
              <h2 className="font-display text-xs font-semibold tracking-[0.18em] text-cyan-300 uppercase">
                Fault Detection & Severity
              </h2>
              <span className="font-mono text-[9.5px] tracking-[0.14em] text-slate-500 uppercase">
                NEAREST-CENTROID
              </span>
            </div>

            <div className="my-3 space-y-3.5">
              <div className="flex items-baseline justify-between gap-2">
                <div>
                  <p className="font-mono text-[9px] tracking-[0.14em] text-slate-500 uppercase">
                    Predicted Condition
                  </p>
                  <p
                    className="mt-0.5 font-display text-xl font-bold tracking-wide uppercase"
                    style={{ color: sevColor }}
                  >
                    {result.prediction.predicted}
                  </p>
                </div>
                <div className="text-right font-mono tabular-nums">
                  <p className="text-[9px] tracking-[0.14em] text-slate-500 uppercase">
                    Confidence
                  </p>
                  <p className="mt-0.5 text-lg font-semibold" style={{ color: sevColor }}>
                    {Math.round(animatedConfidence)}%
                  </p>
                </div>
              </div>

              <div className="h-1.5 w-full overflow-hidden bg-slate-800">
                <div
                  className="h-full transition-[width] duration-500"
                  style={{
                    width: `${animatedConfidence}%`,
                    backgroundColor: sevColor,
                    boxShadow: `0 0 10px ${sevColor}80`,
                  }}
                />
              </div>

              {/* 4-Stage Fault Severity Meter */}
              <div>
                <p className="mb-1.5 font-mono text-[9px] tracking-[0.14em] text-slate-500 uppercase">
                  Fault Severity Scale
                </p>
                <div className="grid grid-cols-4 gap-1.5">
                  {SEVERITY_LEVELS.map((lvl, i) => {
                    const active = i <= sevIdx;
                    const color = SEVERITY_HEX[lvl];
                    return (
                      <div key={lvl}>
                        <div
                          className="h-2 transition-colors duration-300"
                          style={{
                            backgroundColor: active ? color : "rgba(30, 58, 95, 0.55)",
                            boxShadow: active ? `0 0 10px -2px ${color}` : "none",
                          }}
                        />
                        <p
                          className="mt-1 font-mono text-[9px] tracking-[0.12em] uppercase"
                          style={{
                            color: i === sevIdx ? color : "#64748b",
                            fontWeight: i === sevIdx ? 600 : 400,
                          }}
                        >
                          {lvl}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <p className="font-mono text-[9px] text-slate-500">
              Demonstration classifier output on synthetic data — not clinically validated.
            </p>
          </section>

          {/* Column 3: Engineering Maintenance Recommendation & Observations */}
          <section className="cmd-panel flex flex-col justify-between p-4">
            <div className="flex items-center justify-between border-b border-cyan-400/12 pb-2">
              <h2 className="font-display text-xs font-semibold tracking-[0.18em] text-cyan-300 uppercase">
                Engineering Recommendations
              </h2>
              <span
                className="font-mono text-[9.5px] font-semibold tracking-[0.14em] uppercase"
                style={{ color: sevColor }}
              >
                PRIORITY: {result.severity}
              </span>
            </div>

            <div
              className="my-3 border px-3.5 py-2.5"
              style={{
                borderColor: `${sevColor}55`,
                backgroundColor: `${sevColor}10`,
              }}
            >
              <p className="text-xs leading-relaxed font-medium" style={{ color: sevColor }}>
                {result.recommendation}
              </p>
            </div>

            <div>
              <p className="mb-1.5 font-mono text-[9px] tracking-[0.14em] text-slate-500 uppercase">
                Predicted Abnormalities & Observations
              </p>
              <ul className="space-y-1">
                {result.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 font-mono text-[10.5px] text-slate-300"
                  >
                    <span className="mt-1 text-[8px]" style={{ color: sevColor }}>
                      ▸
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>

        {/* Middle Workstation Band: Component-Wise Health Table + Fault Probabilities & Radar */}
        <div className="grid grid-cols-1 gap-3 xl:grid-cols-[1.25fr_1fr]">
          {/* Component-Wise Subsystem Health Table */}
          <section className="cmd-panel p-4">
            <div className="mb-3 flex items-center justify-between border-b border-cyan-400/12 pb-2">
              <h2 className="font-display text-xs font-semibold tracking-[0.18em] text-cyan-300 uppercase">
                Component-Wise Subsystem Diagnostics
              </h2>
              <span className="font-mono text-[9.5px] tracking-[0.14em] text-slate-400 uppercase">
                6 PHYSICAL SUBSYSTEMS
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse font-mono text-[11px] tabular-nums">
                <thead>
                  <tr className="border-b border-cyan-400/15 text-left text-[9.5px] tracking-[0.14em] text-slate-500 uppercase">
                    <th className="py-2 pr-3 font-medium">Subsystem</th>
                    <th className="py-2 pr-3 font-medium">Linked Sensors</th>
                    <th className="py-2 pr-3 font-medium">Status</th>
                    <th className="py-2 text-right font-medium">3D Twin</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cyan-400/10">
                  {SUBSYSTEMS.map((sub) => {
                    const isHot = result.hotspots.includes(sub.region);
                    const linked = sub.sensorKeys
                      .map((k) => result.sensors.find((s) => s.key === k))
                      .filter((s): s is NonNullable<typeof s> => Boolean(s));

                    const worstStatus: SensorStatus = linked.some((s) => s.status === "CRITICAL")
                      ? "CRITICAL"
                      : isHot || linked.some((s) => s.status === "WARNING")
                        ? "WARNING"
                        : "NORMAL";

                    const color = STATUS_HEX[worstStatus];

                    return (
                      <tr key={sub.region} className="hover:bg-cyan-400/[0.03]">
                        <td className="py-2.5 pr-3">
                          <span className="text-[10px] text-cyan-400/80">{sub.code}</span>
                          <p className="font-sans text-xs font-medium text-slate-100">{sub.name}</p>
                        </td>
                        <td className="py-2.5 pr-3 text-[10.5px] text-slate-300">
                          {linked
                            .map((s) => `${s.id} ${s.value.toFixed(s.decimals)} ${s.unit}`)
                            .join(" · ")}
                        </td>
                        <td className="py-2.5 pr-3">
                          <span
                            className="inline-block border px-2 py-0.5 text-[9.5px] font-semibold tracking-[0.12em] uppercase"
                            style={{
                              color,
                              borderColor: `${color}66`,
                              backgroundColor: `${color}14`,
                            }}
                          >
                            {worstStatus}
                          </span>
                        </td>
                        <td className="py-2.5 text-right">
                          <button
                            type="button"
                            onClick={() => handleInspectIn3D(sub.region)}
                            className="inline-flex items-center gap-1 border border-cyan-400/25 bg-cyan-400/8 px-2 py-1 text-[9.5px] tracking-[0.12em] text-cyan-300 uppercase transition-colors hover:border-cyan-400/60 hover:bg-cyan-400/18 whitespace-nowrap"
                          >
                            <Crosshair className="size-3" />
                            INSPECT
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* Fault Probability Distribution + Normalized Radar Profile */}
          <section className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {/* Probabilities */}
            <div className="cmd-panel p-4">
              <div className="mb-3 border-b border-cyan-400/12 pb-2">
                <h2 className="font-display text-xs font-semibold tracking-[0.18em] text-cyan-300 uppercase">
                  Fault Probabilities
                </h2>
                <p className="mt-0.5 font-mono text-[9px] text-slate-500 uppercase">
                  6 Scenario Classes
                </p>
              </div>

              <div className="space-y-2.5">
                {result.prediction.probabilities.map((p) => {
                  const dominant = p.scenarioId === result.scenarioId;
                  const barColor = dominant ? sevColor : "#475569";
                  return (
                    <div key={p.scenarioId}>
                      <div className="flex items-baseline justify-between font-mono text-[10.5px]">
                        <span
                          className={dominant ? "font-semibold text-slate-100" : "text-slate-400"}
                        >
                          {p.label}
                        </span>
                        <span
                          className="tabular-nums"
                          style={{ color: dominant ? sevColor : "#7e97b4" }}
                        >
                          {p.value}%
                        </span>
                      </div>
                      <div className="mt-1 h-1.5 w-full overflow-hidden bg-slate-800/90">
                        <div
                          className="h-full transition-[width] duration-500"
                          style={{
                            width: `${p.value}%`,
                            backgroundColor: barColor,
                            boxShadow: dominant ? `0 0 10px ${barColor}80` : "none",
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Multisensor Radar Profile */}
            <div className="cmd-panel flex flex-col p-4">
              <div className="mb-2 border-b border-cyan-400/12 pb-2">
                <h2 className="font-display text-xs font-semibold tracking-[0.18em] text-cyan-300 uppercase">
                  Multisensor Signature
                </h2>
                <p className="mt-0.5 font-mono text-[9px] text-slate-500 uppercase">
                  Normalized 0–100 Vector
                </p>
              </div>
              <div className="min-h-[210px] flex-1">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarData} outerRadius="70%">
                    <PolarGrid stroke="rgba(56, 189, 248, 0.2)" />
                    <PolarAngleAxis
                      dataKey="sensor"
                      tick={{
                        fontSize: 9.5,
                        fontFamily: "var(--font-mono)",
                        fill: "#94a3b8",
                      }}
                    />
                    <PolarRadiusAxis
                      domain={[0, 100]}
                      tick={{ fontSize: 8.5, fill: "#64748b" }}
                      axisLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#061022",
                        border: "1px solid rgba(34, 211, 238, 0.35)",
                        borderRadius: 2,
                        fontFamily: "var(--font-mono)",
                        fontSize: 10.5,
                      }}
                      formatter={(v: number) => [`${v} / 100`, "Normalized"]}
                    />
                    <Radar
                      dataKey="value"
                      stroke={twinColor}
                      fill={twinColor}
                      fillOpacity={0.22}
                      strokeWidth={1.8}
                      animationDuration={450}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>
        </div>

        {/* Bottom Band: Session Fault & Scenario Event History */}
        <section className="cmd-panel p-4">
          <div className="mb-3 flex items-center justify-between border-b border-cyan-400/12 pb-2">
            <h2 className="font-display text-xs font-semibold tracking-[0.18em] text-cyan-300 uppercase">
              Fault & Scenario Event History
            </h2>
            <span className="font-mono text-[9.5px] tracking-[0.14em] text-slate-400 uppercase tabular-nums">
              {history.length} RECORDED STATE{history.length === 1 ? "" : "S"}
            </span>
          </div>

          <div className="max-h-[220px] overflow-y-auto">
            <table className="w-full border-collapse font-mono text-[10.5px] tabular-nums">
              <thead className="sticky top-0 bg-[#061124]/95">
                <tr className="border-b border-cyan-400/15 text-left text-[9px] tracking-[0.14em] text-slate-500 uppercase">
                  <th className="py-1.5 pr-3 font-medium">Time</th>
                  <th className="py-1.5 pr-3 font-medium">Scenario</th>
                  <th className="py-1.5 pr-3 font-medium">Predicted Fault</th>
                  <th className="py-1.5 pr-3 font-medium">Health</th>
                  <th className="py-1.5 pr-3 font-medium">Severity</th>
                  <th className="py-1.5 text-right font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cyan-400/10">
                {history.map((entry) => {
                  const stColor = STATUS_HEX[entry.twinStatus];
                  const svColor = SEVERITY_HEX[entry.severity];
                  return (
                    <tr key={entry.id} className="hover:bg-cyan-400/[0.04]">
                      <td className="py-2 pr-3 text-slate-400">{entry.timestamp}</td>
                      <td className="py-2 pr-3 text-slate-200">{entry.scenarioLabel}</td>
                      <td className="py-2 pr-3 text-slate-300">
                        {entry.predictedFault}{" "}
                        <span className="text-slate-500">({entry.confidence}%)</span>
                      </td>
                      <td className="py-2 pr-3 font-semibold" style={{ color: stColor }}>
                        {entry.healthScore}%
                      </td>
                      <td className="py-2 pr-3" style={{ color: svColor }}>
                        {entry.severity}
                      </td>
                      <td className="py-2 text-right font-semibold" style={{ color: stColor }}>
                        {entry.twinStatus}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
