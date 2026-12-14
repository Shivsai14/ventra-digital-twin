import { Pause, Play, RotateCcw, Square } from "lucide-react";
import { SCENARIOS, SCENARIO_MAP } from "@/data/simulationData";
import { useSimulation } from "@/context/SimulationContext";
import { cn } from "@/lib/utils";
import type { ScenarioId } from "@/types/simulation";

const SCENARIO_TONE: Record<ScenarioId, string> = {
  normal: "#22d3ee",
  air_leakage: "#f59e0b",
  blocked_tubing: "#f59e0b",
  overheating: "#ef4444",
  bearing_wear: "#f59e0b",
  multiple_faults: "#ef4444",
};

export function BottomControlStrip() {
  const {
    selected,
    simulationRunning,
    demoMode,
    autoPaused,
    countdown,
    nextScenario,
    handleSelect,
    handleStart,
    handleStop,
    handleTogglePause,
    handleRestart,
  } = useSimulation();

  const isAuto = demoMode === "auto";
  const nextLabel = SCENARIO_MAP[nextScenario].label;

  return (
    <footer className="relative z-30 flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-cyan-400/20 bg-[#050c1b]/82 px-3 py-2 backdrop-blur-md lg:flex-nowrap lg:px-4">
      {/* Left: Existing 6 Fault Scenarios Selector */}
      <div
        role="group"
        aria-label="Fault Scenario Selector"
        className="flex flex-wrap items-center gap-1"
      >
        <span className="mr-1.5 hidden font-mono text-[9px] tracking-[0.18em] text-slate-500 uppercase xl:inline">
          SCENARIO
        </span>
        {SCENARIOS.map((s) => {
          const isSelected = s.id === selected;
          const tone = SCENARIO_TONE[s.id];
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => handleSelect(s.id)}
              className={cn(
                "border px-2.5 py-1 font-mono text-[10px] tracking-[0.1em] uppercase transition-colors whitespace-nowrap shrink-0",
                isSelected
                  ? "bg-cyan-400/12 font-semibold text-slate-100"
                  : "border-cyan-400/16 bg-[#071327]/60 text-slate-400 hover:border-cyan-400/40 hover:text-slate-200",
              )}
              style={
                isSelected
                  ? {
                      borderColor: `${tone}aa`,
                      color: tone,
                      backgroundColor: `${tone}18`,
                      boxShadow: `0 0 12px -4px ${tone}88`,
                    }
                  : undefined
              }
            >
              {s.label}
            </button>
          );
        })}
      </div>

      {/* Center: Master Simulation Controls (START, PAUSE/RESUME, STOP, RESTART) */}
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={handleStart}
          disabled={simulationRunning}
          className={cn(
            "inline-flex items-center gap-1.5 border px-3 py-1 font-mono text-[10px] font-semibold tracking-[0.14em] uppercase transition-colors whitespace-nowrap shrink-0",
            simulationRunning
              ? "cursor-not-allowed border-cyan-400/15 bg-[#071020] text-slate-600"
              : "border-cyan-400/60 bg-cyan-400/15 text-cyan-300 hover:bg-cyan-400/25",
          )}
        >
          <Play className="size-3 fill-current" />
          START
        </button>

        <button
          type="button"
          onClick={handleTogglePause}
          disabled={!simulationRunning || !isAuto}
          className={cn(
            "inline-flex items-center gap-1.5 border px-2.5 py-1 font-mono text-[10px] font-semibold tracking-[0.14em] uppercase transition-colors whitespace-nowrap shrink-0",
            simulationRunning && isAuto
              ? "border-amber-400/50 bg-amber-400/12 text-amber-300 hover:bg-amber-400/20"
              : "cursor-not-allowed border-cyan-400/12 bg-[#071020] text-slate-600",
          )}
        >
          {autoPaused ? <Play className="size-3 fill-current" /> : <Pause className="size-3" />}
          {autoPaused ? "RESUME" : "PAUSE"}
        </button>

        <button
          type="button"
          onClick={handleStop}
          disabled={!simulationRunning}
          className={cn(
            "inline-flex items-center gap-1.5 border px-2.5 py-1 font-mono text-[10px] font-semibold tracking-[0.14em] uppercase transition-colors whitespace-nowrap shrink-0",
            simulationRunning
              ? "border-rose-500/55 bg-rose-500/15 text-rose-400 hover:bg-rose-500/25"
              : "cursor-not-allowed border-cyan-400/12 bg-[#071020] text-slate-600",
          )}
        >
          <Square className="size-3 fill-current" />
          STOP
        </button>

        <button
          type="button"
          onClick={handleRestart}
          title="Restart Auto Demo from Normal"
          className="inline-flex items-center gap-1 border border-cyan-400/20 bg-[#081226] px-2 py-1 font-mono text-[10px] tracking-[0.12em] text-slate-300 uppercase transition-colors hover:border-cyan-400/45 hover:text-cyan-300 whitespace-nowrap shrink-0"
        >
          <RotateCcw className="size-3" />
          <span className="hidden 2xl:inline">AUTO</span>
        </button>
      </div>

      {/* Right: Simulation Progression Status + Software-Only Disclaimer */}
      <div className="flex items-center gap-3 font-mono text-[10px] whitespace-nowrap shrink-0">
        <div className="hidden items-center gap-2 text-slate-400 tabular-nums md:flex">
          <span className="text-cyan-300">
            {simulationRunning
              ? isAuto
                ? autoPaused
                  ? "AUTO PAUSED"
                  : `AUTO · NEXT ${nextLabel.toUpperCase()} (${countdown}s)`
                : "MANUAL HOLD"
              : "STOPPED"}
          </span>
        </div>
        <span className="hidden h-3.5 w-px bg-cyan-400/20 md:block" aria-hidden="true" />
        <span className="text-[9px] tracking-[0.14em] text-slate-500 uppercase">
          SOFTWARE-ONLY SIMULATION · SYNTHETIC DATA
        </span>
      </div>
    </footer>
  );
}
