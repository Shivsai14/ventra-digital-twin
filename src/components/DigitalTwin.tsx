import { Panel, PanelHeading, StatusChip } from "@/components/ui-kit";
import type { TwinRegion, TwinStatus } from "@/types/simulation";

const statusTone: Record<TwinStatus, string> = {
  NORMAL: "var(--cyan-signal)",
  WARNING: "var(--warning)",
  CRITICAL: "var(--critical)",
};

export function DigitalTwin({
  status,
  hotspots,
  highlights,
  scenarioLabel,
}: {
  status: TwinStatus;
  hotspots: TwinRegion[];
  highlights: string[];
  scenarioLabel: string;
}) {
  const tone = statusTone[status];
  const hot = (r: TwinRegion) => hotspots.includes(r);
  const nodeColor = (r: TwinRegion) => (hot(r) ? tone : "var(--cyan-signal)");
  const flowColor = hot("airflow") || hot("tubing") ? tone : "var(--teal-signal)";

  return (
    <Panel className="h-full">
      <PanelHeading
        eyebrow="Digital Twin"
        title="Virtual ventilator model"
        right={<StatusChip status={status} />}
      />

      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <div className="tech-grid relative min-h-[300px] overflow-hidden rounded-xl border border-border bg-background/40 p-2">
          <svg viewBox="0 0 520 260" className="h-full min-h-[280px] w-full">
            {/* Ventilator body */}
            <rect
              x="24"
              y="48"
              width="180"
              height="170"
              rx="12"
              fill="var(--panel-raised)"
              stroke="var(--border)"
              strokeWidth="2"
            />
            {/* Display */}
            <rect
              x="42"
              y="66"
              width="144"
              height="66"
              rx="6"
              fill="oklch(0.2 0.05 240)"
              stroke={tone}
              strokeWidth="1.5"
              opacity="0.9"
            />
            <polyline
              points="48,110 66,110 74,86 86,124 98,96 110,110 130,110 140,92 152,118 164,110 182,110"
              fill="none"
              stroke={tone}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <text x="48" y="80" fill="var(--muted-foreground)" fontSize="8" fontFamily="monospace">
              TWIN / {scenarioLabel.toUpperCase()}
            </text>

            {/* Motor / fan area */}
            <rect
              x="42"
              y="146"
              width="82"
              height="56"
              rx="8"
              fill="var(--panel)"
              stroke={hot("motor") || hot("thermal") ? tone : "var(--border)"}
              strokeWidth="1.5"
            />
            <g
              className="fan-spin"
              style={{ transformOrigin: "83px 174px" }}
              stroke={nodeColor("motor")}
              strokeWidth="2.5"
              fill="none"
            >
              <circle cx="83" cy="174" r="15" opacity="0.5" />
              <line x1="83" y1="159" x2="83" y2="189" />
              <line x1="68" y1="174" x2="98" y2="174" />
              <line x1="72" y1="163" x2="94" y2="185" />
              <line x1="94" y1="163" x2="72" y2="185" />
            </g>
            <text x="42" y="214" fill="var(--muted-foreground)" fontSize="8" fontFamily="monospace">
              MOTOR / FAN
            </text>

            {/* Thermal block */}
            <rect
              x="134"
              y="146"
              width="52"
              height="56"
              rx="8"
              fill="var(--panel)"
              stroke={hot("thermal") ? tone : "var(--border)"}
              strokeWidth="1.5"
            />
            <text x="139" y="176" fill={nodeColor("thermal")} fontSize="9" fontFamily="monospace">
              THERM
            </text>

            {/* Oxygen inlet */}
            <path
              d="M24 92 H0"
              stroke={nodeColor("oxygen")}
              strokeWidth="6"
              strokeLinecap="round"
              opacity="0.7"
            />
            <text x="2" y="82" fill="var(--muted-foreground)" fontSize="8" fontFamily="monospace">
              O₂ IN
            </text>

            {/* Breathing tube */}
            <path
              id="tube"
              d="M204 120 C 280 120, 300 60, 372 60 S 470 130, 470 178"
              fill="none"
              stroke={hot("tubing") ? `${tone}` : "var(--border)"}
              strokeWidth="16"
              strokeLinecap="round"
              opacity="0.55"
            />
            <path
              d="M204 120 C 280 120, 300 60, 372 60 S 470 130, 470 178"
              fill="none"
              stroke={flowColor}
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray="14 22"
              className="flow-anim"
            />

            {/* Outlet */}
            <rect
              x="446"
              y="178"
              width="48"
              height="42"
              rx="8"
              fill="var(--panel-raised)"
              stroke={hot("outlet") ? tone : "var(--border)"}
              strokeWidth="1.5"
            />
            <text x="444" y="236" fill="var(--muted-foreground)" fontSize="8" fontFamily="monospace">
              OUTLET
            </text>

            {/* Airflow direction arrow */}
            <g stroke={flowColor} strokeWidth="2" fill="none">
              <path d="M286 96 l14 -8 l-14 -8" />
            </g>
            <text x="250" y="86" fill="var(--muted-foreground)" fontSize="8" fontFamily="monospace">
              AIRFLOW
            </text>

            {/* Sensor nodes */}
            {[
              { r: "tubing" as TwinRegion, x: 258, y: 104, id: "PRS-01" },
              { r: "airflow" as TwinRegion, x: 372, y: 60, id: "FLW-02" },
              { r: "thermal" as TwinRegion, x: 160, y: 150, id: "TMP-03" },
              { r: "oxygen" as TwinRegion, x: 24, y: 92, id: "O₂-04" },
              { r: "motor" as TwinRegion, x: 83, y: 174, id: "MTR-05" },
              { r: "motor" as TwinRegion, x: 116, y: 202, id: "VIB-06" },
              { r: "outlet" as TwinRegion, x: 470, y: 178, id: "OUT" },
            ].map((n) => (
              <g key={n.id}>
                <circle
                  cx={n.x}
                  cy={n.y}
                  r="9"
                  fill={`${nodeColor(n.r)}`}
                  opacity={hot(n.r) ? 0.28 : 0.16}
                  className={hot(n.r) ? "node-pulse" : undefined}
                  style={{ transformOrigin: `${n.x}px ${n.y}px` }}
                />
                <circle cx={n.x} cy={n.y} r="3.5" fill={nodeColor(n.r)} />
                <text
                  x={n.x + 10}
                  y={n.y - 8}
                  fill={hot(n.r) ? nodeColor(n.r) : "var(--muted-foreground)"}
                  fontSize="7.5"
                  fontFamily="monospace"
                >
                  {n.id}
                </text>
              </g>
            ))}
          </svg>
        </div>

        <div className="flex flex-col gap-3">
          <div
            className="rounded-xl border p-4"
            style={{ borderColor: `${tone}55`, backgroundColor: `${tone}12` }}
          >
            <p className="label-tech">Digital Twin Status</p>
            <p className="mt-1 text-2xl font-semibold" style={{ color: tone }}>
              {status}
            </p>
            <p className="mt-2 font-mono text-[0.65rem] tracking-wide text-muted-foreground">
              Virtual airflow model active
            </p>
          </div>

          <div className="rounded-xl border border-border bg-panel-raised/50 p-4">
            <p className="label-tech">Simulated observations</p>
            <ul className="mt-2 space-y-2">
              {highlights.length === 0 && (
                <li className="text-xs text-muted-foreground">
                  No anomalous simulated behaviour.
                </li>
              )}
              {highlights.map((h) => (
                <li key={h} className="flex gap-2 text-xs text-muted-foreground">
                  <span
                    className="mt-1.5 size-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: tone }}
                  />
                  {h}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </Panel>
  );
}
