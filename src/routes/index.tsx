import { createFileRoute } from "@tanstack/react-router";
import { useSimulation } from "@/context/SimulationContext";
import { OverviewLeftPanel } from "@/components/command/OverviewLeftPanel";
import { OverviewRightPanel } from "@/components/command/OverviewRightPanel";
import { VentilatorViewport3D } from "@/components/twin/VentilatorViewport3D";

const TITLE = "VENTRA — Ventilator Digital Twin Command Centre";
const DESCRIPTION =
  "Overview command centre for the software-only Phase-I ventilator digital twin featuring a 3D ventilator model, live multisensor telemetry, and real-time simulated analytics.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
    ],
  }),
  component: OverviewScreen,
});

function OverviewScreen() {
  const { result, simulationRunning, lastUpdated, inspectedRegion, setInspectedRegion } =
    useSimulation();

  return (
    <main className="grid min-h-0 flex-1 grid-cols-1 bg-transparent lg:grid-cols-[290px_minmax(0,1fr)] xl:grid-cols-[310px_minmax(0,1fr)_350px] 2xl:grid-cols-[330px_minmax(0,1fr)_380px]">
      {/* Left Panel (~22-24% width): Live Sensor Telemetry + System Health */}
      <div className="order-2 min-h-0 lg:order-1 xl:h-full">
        <OverviewLeftPanel
          sensors={result.sensors}
          healthScore={result.healthScore}
          twinStatus={result.twinStatus}
          severity={result.severity}
          prediction={result.prediction}
          pressureSignal={result.pressureSignal}
          inspectedRegion={inspectedRegion}
          onInspectRegion={setInspectedRegion}
        />
      </div>

      {/* Centre Panel (~50% width): Main 3D Ventilator Digital Twin */}
      <section
        aria-label="3D Ventilator Digital Twin"
        className="order-1 min-h-[460px] min-w-0 lg:order-2 lg:min-h-[540px] xl:h-full xl:min-h-0"
      >
        <VentilatorViewport3D
          status={result.twinStatus}
          hotspots={result.hotspots}
          highlights={result.highlights}
          scenarioLabel={result.scenarioLabel}
          sensors={result.sensors}
          simulationRunning={simulationRunning}
          inspectedRegion={inspectedRegion}
          onInspectRegion={setInspectedRegion}
        />
      </section>

      {/* Right Panel (~25-26% width): Live Analytics & Operational Status */}
      <div className="order-3 min-h-0 lg:col-span-2 xl:col-span-1 xl:h-full">
        <OverviewRightPanel
          pressureSignal={result.pressureSignal}
          flowTrend={result.trends.flow}
          sensors={result.sensors}
          scenarioLabel={result.scenarioLabel}
          severity={result.severity}
          twinStatus={result.twinStatus}
          recommendation={result.recommendation}
          simulationRunning={simulationRunning}
          lastUpdated={lastUpdated}
        />
      </div>
    </main>
  );
}
