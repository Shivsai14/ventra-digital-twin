import { Panel, PanelHeading } from "@/components/ui-kit";
import type { FaultProbability as FaultProbabilityType, ScenarioId } from "@/types/simulation";

export function FaultProbability({
  probabilities,
  activeScenario,
}: {
  probabilities: FaultProbabilityType[];
  activeScenario: ScenarioId;
}) {
  return (
    <Panel className="h-full">
      <PanelHeading eyebrow="Classification Output" title="Simulated Fault Probability" />
      {activeScenario === "multiple_faults" && (
        <p className="mb-3 rounded-lg border border-critical/45 bg-critical/12 px-3 py-2 font-mono text-[0.62rem] tracking-wide text-critical uppercase">
          Multiple fault conditions active
        </p>
      )}
      <div className="space-y-3">
        {probabilities.map((p) => {
          const dominant = p.scenarioId === activeScenario;
          const color = dominant ? "var(--cyan-signal)" : "var(--muted-foreground)";
          return (
            <div key={p.scenarioId}>
              <div className="flex items-baseline justify-between">
                <span
                  className="text-xs"
                  style={{ color: dominant ? "var(--cyan-signal)" : undefined }}
                >
                  {p.label}
                </span>
                <span className="font-mono text-xs tabular-nums" style={{ color }}>
                  {p.value}%
                </span>
              </div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-border">
                <div
                  className="h-full rounded-full transition-[width] duration-700 ease-out"
                  style={{
                    width: `${p.value}%`,
                    backgroundColor: color,
                    boxShadow: dominant ? `0 0 14px -2px ${color}` : "none",
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
      <p className="mt-4 text-[0.66rem] leading-relaxed text-muted-foreground">
        Simulated demonstration probabilities generated from synthetic scenario profiles —
        these are not predictions from a trained or clinically validated AI model.
      </p>
    </Panel>
  );
}
