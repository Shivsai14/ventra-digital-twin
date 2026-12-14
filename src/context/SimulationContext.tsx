import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { runSimulation } from "@/utils/simulationEngine";
import { AUTO_SEQUENCE, INITIAL_NORMAL_SECONDS, STAGE_DURATION } from "@/data/simulationData";
import type {
  ScenarioId,
  Severity,
  SimulationResult,
  TwinRegion,
  TwinStatus,
} from "@/types/simulation";

/** Live update cadence for the simulated telemetry (client-only). */
const UPDATE_INTERVAL_MS = 1000;

export type DemoMode = "auto" | "manual";

export interface FaultHistoryEntry {
  id: number;
  timestamp: string;
  scenarioId: ScenarioId;
  scenarioLabel: string;
  predictedFault: string;
  confidence: number;
  healthScore: number;
  severity: Severity;
  twinStatus: TwinStatus;
  hotspots: TwinRegion[];
  recommendation: string;
}

export interface SimulationContextValue {
  selected: ScenarioId;
  simulationRunning: boolean;
  demoMode: DemoMode;
  autoPaused: boolean;
  countdown: number;
  currentDuration: number;
  nextScenario: ScenarioId;
  result: SimulationResult;
  lastUpdated: string | null;
  clock: string;
  history: FaultHistoryEntry[];
  inspectedRegion: TwinRegion | null;
  setInspectedRegion: (region: TwinRegion | null) => void;
  handleSelect: (id: ScenarioId) => void;
  handleToggle: () => void;
  handleStart: () => void;
  handleStop: () => void;
  handleTogglePause: () => void;
  handleRestart: () => void;
}

function formatClock(d: Date): string {
  return [d.getHours(), d.getMinutes(), d.getSeconds()]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
}

const SimulationContext = createContext<SimulationContextValue | null>(null);

export function SimulationProvider({ children }: { children: ReactNode }) {
  const [selected, setSelected] = useState<ScenarioId>("normal");
  const [simulationRunning, setSimulationRunning] = useState(false);
  const [demoMode, setDemoMode] = useState<DemoMode>("auto");
  const [autoPaused, setAutoPaused] = useState(false);
  const [countdown, setCountdown] = useState(INITIAL_NORMAL_SECONDS);
  const [result, setResult] = useState<SimulationResult>(() => runSimulation("normal"));
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [clock, setClock] = useState("--:--:--");
  const [inspectedRegion, setInspectedRegion] = useState<TwinRegion | null>(null);
  const [history, setHistory] = useState<FaultHistoryEntry[]>(() => {
    const initial = runSimulation("normal");
    return [
      {
        id: 1,
        timestamp: "INIT",
        scenarioId: initial.scenarioId,
        scenarioLabel: initial.scenarioLabel,
        predictedFault: initial.prediction.predicted,
        confidence: initial.prediction.confidence,
        healthScore: initial.healthScore,
        severity: initial.severity,
        twinStatus: initial.twinStatus,
        hotspots: initial.hotspots,
        recommendation: initial.recommendation,
      },
    ];
  });

  const seedRef = useRef(0);
  const historyIdRef = useRef(1);
  const lastLoggedScenarioRef = useRef<ScenarioId>("normal");
  const selectedRef = useRef<ScenarioId>(selected);
  const demoModeRef = useRef<DemoMode>(demoMode);
  const autoPausedRef = useRef<boolean>(autoPaused);
  const runningRef = useRef<boolean>(simulationRunning);
  const countdownRef = useRef<number>(INITIAL_NORMAL_SECONDS);
  const didMountRef = useRef(false);

  useEffect(() => {
    selectedRef.current = selected;
  }, [selected]);
  useEffect(() => {
    demoModeRef.current = demoMode;
  }, [demoMode]);
  useEffect(() => {
    autoPausedRef.current = autoPaused;
  }, [autoPaused]);
  useEffect(() => {
    runningRef.current = simulationRunning;
  }, [simulationRunning]);

  // Persistent real-time display clock (client-only to keep SSR deterministic)
  useEffect(() => {
    const update = () => setClock(formatClock(new Date()));
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);

  const recordHistoryIfChanged = useCallback((sim: SimulationResult, ts: string) => {
    if (lastLoggedScenarioRef.current === sim.scenarioId) return;
    lastLoggedScenarioRef.current = sim.scenarioId;
    historyIdRef.current += 1;
    const entry: FaultHistoryEntry = {
      id: historyIdRef.current,
      timestamp: ts,
      scenarioId: sim.scenarioId,
      scenarioLabel: sim.scenarioLabel,
      predictedFault: sim.prediction.predicted,
      confidence: sim.prediction.confidence,
      healthScore: sim.healthScore,
      severity: sim.severity,
      twinStatus: sim.twinStatus,
      hotspots: sim.hotspots,
      recommendation: sim.recommendation,
    };
    setHistory((prev) => [entry, ...prev].slice(0, 24));
  }, []);

  // Single authoritative simulation interval — preserves existing Auto/Manual engine logic
  useEffect(() => {
    if (!simulationRunning) return;
    const tick = () => {
      let active = selectedRef.current;

      if (demoModeRef.current === "auto" && !autoPausedRef.current) {
        const remaining = countdownRef.current - 1;
        if (remaining <= 0) {
          const idx = AUTO_SEQUENCE.indexOf(active);
          active = AUTO_SEQUENCE[(idx + 1) % AUTO_SEQUENCE.length]!;
          countdownRef.current = STAGE_DURATION[active];
          setCountdown(STAGE_DURATION[active]);
          selectedRef.current = active;
          setSelected(active);
        } else {
          countdownRef.current = remaining;
          setCountdown(remaining);
        }
      }

      seedRef.current += 1;
      const next = runSimulation(active, seedRef.current);
      const ts = formatClock(new Date());
      setResult(next);
      setLastUpdated(ts);
      recordHistoryIfChanged(next, ts);
    };
    tick();
    const id = setInterval(tick, UPDATE_INTERVAL_MS);
    return () => clearInterval(id);
  }, [simulationRunning, recordHistoryIfChanged]);

  // Immediate scenario update on manual selection
  useEffect(() => {
    selectedRef.current = selected;
    if (!didMountRef.current) {
      didMountRef.current = true;
      return;
    }
    seedRef.current += 1;
    const next = runSimulation(selected, seedRef.current);
    const ts = formatClock(new Date());
    setResult(next);
    setLastUpdated(ts);
    recordHistoryIfChanged(next, ts);
  }, [selected, recordHistoryIfChanged]);

  const handleSelect = useCallback((id: ScenarioId) => {
    setDemoMode("manual");
    countdownRef.current = STAGE_DURATION[id];
    setCountdown(STAGE_DURATION[id]);
    setSelected(id);
  }, []);

  const handleTogglePause = useCallback(() => {
    setAutoPaused((prev) => !prev);
  }, []);

  const handleRestart = useCallback(() => {
    setDemoMode("auto");
    setAutoPaused(false);
    countdownRef.current = INITIAL_NORMAL_SECONDS;
    setCountdown(INITIAL_NORMAL_SECONDS);
    setSelected("normal");
  }, []);

  const handleStart = useCallback(() => {
    if (runningRef.current) return;
    setDemoMode("auto");
    setAutoPaused(false);
    countdownRef.current = INITIAL_NORMAL_SECONDS;
    setCountdown(INITIAL_NORMAL_SECONDS);
    selectedRef.current = "normal";
    setSelected("normal");
    setSimulationRunning(true);
  }, []);

  const handleStop = useCallback(() => {
    setSimulationRunning(false);
  }, []);

  const handleToggle = useCallback(() => {
    if (runningRef.current) {
      setSimulationRunning(false);
      return;
    }
    setDemoMode("auto");
    setAutoPaused(false);
    countdownRef.current = INITIAL_NORMAL_SECONDS;
    setCountdown(INITIAL_NORMAL_SECONDS);
    selectedRef.current = "normal";
    setSelected("normal");
    setSimulationRunning(true);
  }, []);

  const currentIndex = AUTO_SEQUENCE.indexOf(selected);
  const nextScenario = AUTO_SEQUENCE[(currentIndex + 1) % AUTO_SEQUENCE.length]!;

  const value = useMemo<SimulationContextValue>(
    () => ({
      selected,
      simulationRunning,
      demoMode,
      autoPaused,
      countdown,
      currentDuration: STAGE_DURATION[selected],
      nextScenario,
      result,
      lastUpdated,
      clock,
      history,
      inspectedRegion,
      setInspectedRegion,
      handleSelect,
      handleToggle,
      handleStart,
      handleStop,
      handleTogglePause,
      handleRestart,
    }),
    [
      selected,
      simulationRunning,
      demoMode,
      autoPaused,
      countdown,
      nextScenario,
      result,
      lastUpdated,
      clock,
      history,
      inspectedRegion,
      handleSelect,
      handleToggle,
      handleStart,
      handleStop,
      handleTogglePause,
      handleRestart,
    ],
  );

  return <SimulationContext.Provider value={value}>{children}</SimulationContext.Provider>;
}

export function useSimulation(): SimulationContextValue {
  const ctx = useContext(SimulationContext);
  if (!ctx) {
    throw new Error("useSimulation must be used within SimulationProvider");
  }
  return ctx;
}
