import {
  Activity,
  Ban,
  Cog,
  Layers,
  Pause,
  Play,
  RotateCcw,
  Square,
  Thermometer,
  Wind,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { SCENARIOS, SCENARIO_MAP } from "@/data/simulationData";
import type { ScenarioId } from "@/types/simulation";
import { cn } from "@/lib/utils";
import { Panel, PanelHeading } from "@/components/ui-kit";

const icons: Record<string, LucideIcon> = {
  activity: Activity,
  wind: Wind,
  ban: Ban,
  thermometer: Thermometer,
  cog: Cog,
  layers: Layers,
};

type DemoMode = "auto" | "manual";

export function ScenarioSelector({
  selected,
  onSelect,
  onToggle,
  simulationRunning,
  activeScenario,
  demoMode,
  countdown,
  nextScenario,
  currentDuration,
  autoPaused,
  onTogglePause,
  onRestart,
}: {
  selected: ScenarioId;
  onSelect: (id: ScenarioId) => void;
  onToggle: () => void;
  simulationRunning: boolean;
  activeScenario: ScenarioId;
  demoMode: DemoMode;
  countdown: number;
  nextScenario: ScenarioId;
  currentDuration: number;
  autoPaused: boolean;
  onTogglePause: () => void;
  onRestart: () => void;
}) {
  const isAuto = demoMode === "auto";
  const nextLabel = SCENARIO_MAP[nextScenario].label;
  const currentLabel = SCENARIO_MAP[selected].label;

  return (
    <Panel>
      <PanelHeading
        eyebrow="Operating Condition"
        title="Select simulation scenario"
        right={
          <p className="hidden max-w-xs text-right text-xs text-muted-foreground sm:block">
            Choose a synthetic fault profile, then run the Digital Twin.
          </p>
        }
      />

      {/* Presentation controls */}
      <div className="mb-4 flex flex-col gap-3 rounded-xl border border-border bg-panel-raised/40 p-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="grid grid-cols-2 gap-x-6 gap-y-1 sm:grid-cols-4">
          <Stat label="Mode" value={isAuto ? "AUTO DEMO" : "MANUAL DEMO"} />
          <Stat label="Current Scenario" value={currentLabel} />
          <Stat
            label="Next Scenario"
            value={isAuto ? nextLabel : "—"}
            muted={!isAuto}
          />
          <Stat
            label="Countdown"
            value={isAuto ? (autoPaused ? "PAUSED" : `${countdown}s`) : "—"}
            muted={!isAuto}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[0.58rem] tracking-[0.14em] text-muted-foreground uppercase">
            Stage {currentDuration}s
          </span>
          <button
            type="button"
            onClick={onTogglePause}
            disabled={!isAuto}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-[0.62rem] tracking-[0.14em] uppercase transition-colors",
              isAuto
                ? "border-primary/40 bg-primary/10 text-primary hover:bg-primary/20"
                : "cursor-not-allowed border-border bg-transparent text-muted-foreground/50",
            )}
          >
            {autoPaused ? (
              <Play className="size-3.5 fill-current" />
            ) : (
              <Pause className="size-3.5" />
            )}
            {autoPaused ? "Resume" : "Pause"}
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="inline-flex items-center gap-1.5 rounded-lg border border-primary/40 bg-primary/10 px-3 py-1.5 font-mono text-[0.62rem] tracking-[0.14em] text-primary uppercase transition-colors hover:bg-primary/20"
          >
            <RotateCcw className="size-3.5" />
            Restart
          </button>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {SCENARIOS.map((s) => {
          const Icon = icons[s.icon] ?? Activity;
          const isSelected = s.id === selected;
          const isActive = s.id === activeScenario;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => onSelect(s.id)}
              className={cn(
                "group relative rounded-xl border p-4 text-left transition-all duration-300",
                isSelected
                  ? "border-primary/60 bg-primary/10 glow-cyan"
                  : "border-border bg-panel-raised/50 hover:border-primary/40 hover:bg-panel-raised",
              )}
            >
              <div className="flex items-center justify-between">
                <Icon
                  className={cn(
                    "size-5 transition-colors",
                    isSelected ? "text-primary" : "text-muted-foreground",
                  )}
                />
                {isActive && (
                  <span className="font-mono text-[0.55rem] tracking-[0.16em] text-primary uppercase">
                    Active
                  </span>
                )}
              </div>
              <p className="mt-3 text-sm font-semibold">{s.label}</p>
              <p className="mt-1 text-[0.7rem] leading-snug text-muted-foreground">
                {s.blurb}
              </p>
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-mono text-[0.68rem] tracking-wide text-muted-foreground">
          Active scenario: <span className="text-primary">{currentLabel}</span>
        </p>
        <button
          type="button"
          onClick={onToggle}
          className={cn(
            "inline-flex items-center gap-2 rounded-lg border px-6 py-2.5 font-mono text-xs tracking-[0.18em] uppercase transition-all active:scale-[0.98]",
            simulationRunning
              ? "border-destructive/50 bg-destructive/15 text-destructive hover:bg-destructive/25"
              : "border-primary/50 bg-primary/15 text-primary hover:bg-primary/25 hover:glow-cyan",
          )}
        >
          {simulationRunning ? (
            <Square className="size-4 fill-current" />
          ) : (
            <Play className="size-4 fill-current" />
          )}
          {simulationRunning ? "Stop Simulation" : "Start Simulation"}
        </button>
      </div>
    </Panel>
  );
}

function Stat({
  label,
  value,
  muted,
}: {
  label: string;
  value: string;
  muted?: boolean;
}) {
  return (
    <div>
      <p className="label-tech">{label}</p>
      <p
        className={cn(
          "mt-0.5 font-mono text-xs tabular-nums",
          muted ? "text-muted-foreground" : "text-foreground",
        )}
      >
        {value}
      </p>
    </div>
  );
}
