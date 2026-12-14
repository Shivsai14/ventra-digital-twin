import { Cpu } from "lucide-react";
import { Panel, PanelHeading, severityColor } from "@/components/ui-kit";
import { SeverityMeter } from "@/components/SeverityMeter";
import { useAnimatedNumber } from "@/utils/useAnimatedNumber";
import type { FaultPredictionResult, Severity } from "@/types/simulation";

export function FaultPrediction({
  prediction,
  severity,
}: {
  prediction: FaultPredictionResult;
  severity: Severity;
}) {
  const confidence = useAnimatedNumber(prediction.confidence);
  const color = severityColor[severity];

  return (
    <Panel className="flex h-full flex-col">
      <PanelHeading
        eyebrow="Nearest-Centroid Classifier"
        title="Simulated Fault Prediction"
        right={<Cpu className="size-4 text-muted-foreground" />}
      />

      <div
        className="rounded-xl border p-4"
        style={{ borderColor: `${color}55`, backgroundColor: `${color}14` }}
      >
        <p className="label-tech">Predicted Condition</p>
        <p className="mt-1 text-2xl font-semibold" style={{ color }}>
          {prediction.predicted}
        </p>
      </div>

      <div className="mt-4">
        <div className="flex items-baseline justify-between">
          <p className="label-tech">Model demonstration confidence</p>
          <p className="font-mono text-sm tabular-nums" style={{ color }}>
            {Math.round(confidence)}%
          </p>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-border">
          <div
            className="h-full rounded-full transition-[width] duration-700"
            style={{ width: `${confidence}%`, backgroundColor: color }}
          />
        </div>
      </div>

      <div className="mt-5">
        <SeverityMeter severity={severity} />
      </div>

      <p className="mt-4 text-[0.68rem] text-muted-foreground">
        Model demonstration — synthetic data, not clinically validated accuracy.
      </p>
    </Panel>
  );
}
