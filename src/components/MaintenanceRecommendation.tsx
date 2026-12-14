import { Wrench } from "lucide-react";
import { Panel, PanelHeading, severityColor } from "@/components/ui-kit";
import type { Severity } from "@/types/simulation";

export function MaintenanceRecommendation({
  recommendation,
  severity,
}: {
  recommendation: string;
  severity: Severity;
}) {
  const color = severityColor[severity];
  return (
    <Panel className="h-full">
      <PanelHeading
        eyebrow="Maintenance Recommendation"
        title="Demonstration action"
        right={<Wrench className="size-4 text-muted-foreground" />}
      />
      <div
        className="rounded-xl border p-4"
        style={{ borderColor: `${color}55`, backgroundColor: `${color}12` }}
      >
        <p className="text-sm leading-relaxed" style={{ color }}>
          {recommendation}
        </p>
      </div>
      <p className="mt-3 font-mono text-[0.62rem] tracking-wide text-muted-foreground">
        Demonstration recommendation based on simulated scenario.
      </p>
    </Panel>
  );
}
