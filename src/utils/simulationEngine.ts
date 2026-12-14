import { SCENARIO_MAP, SENSOR_META, SCENARIOS } from "@/data/simulationData";
import type {
  ScenarioId,
  SensorData,
  SensorKey,
  SignalPoint,
  SimulationResult,
  TrendPoint,
} from "@/types/simulation";

const POINTS = 48;

/** Amplitude of the deterministic jitter applied to the demonstration probabilities. */
const PROBABILITY_JITTER = 1.2;

/** Deterministic PRNG (mulberry32) so SSR and client hydration render the same values. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Stable numeric seed derived from a string (FNV-1a), used when no explicit seed is given. */
function hashSeed(input: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function randn(rand: () => number): number {
  // Box-Muller, keeps synthetic noise looking like sensor noise
  let u = 0;
  let v = 0;
  while (u === 0) u = rand();
  while (v === 0) v = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

function round(value: number, decimals: number): number {
  const f = 10 ** decimals;
  return Math.round(value * f) / f;
}

function timeLabel(i: number): string {
  const total = (POINTS - 1 - i) * 5;
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `-${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

/** Simple centred moving-average filter, computed in the frontend. */
export function movingAverage(values: number[], window = 5): number[] {
  const half = Math.floor(window / 2);
  return values.map((_, i) => {
    const start = Math.max(0, i - half);
    const end = Math.min(values.length - 1, i + half);
    let sum = 0;
    for (let j = start; j <= end; j++) sum += values[j]!;
    return sum / (end - start + 1);
  });
}

function normalize(value: number, min: number, max: number): number {
  return Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));
}

/**
 * Local Phase-I simulation engine.
 * Replace this function body with an API/model call later —
 * the returned `SimulationResult` shape is the integration contract.
 */
export function runSimulation(scenarioId: ScenarioId, seed?: number): SimulationResult {
  const scenario = SCENARIO_MAP[scenarioId];
  // No explicit seed → deterministic per-scenario seed, so SSR and hydration match.
  const rand = mulberry32(seed ?? hashSeed(scenarioId));

  const trends = {} as Record<SensorKey, TrendPoint[]>;
  const sensors: SensorData[] = [];

  for (const meta of SENSOR_META) {
    const profile = scenario.sensors[meta.key];
    const series: number[] = [];

    for (let i = 0; i < POINTS; i++) {
      const drift = profile.drift * (i - (POINTS - 1)) * 2;
      const wave =
        profile.noise * 0.5 * Math.sin((i / POINTS) * Math.PI * 4 + meta.key.length);
      const value = profile.base + drift + wave + randn(rand) * profile.noise * 0.7;
      series.push(value);
    }

    trends[meta.key] = series.map((v, i) => ({
      t: i,
      label: timeLabel(i),
      value: round(v, meta.decimals),
    }));

    const current = series[series.length - 1]!;
    sensors.push({
      ...meta,
      value: round(current, meta.decimals),
      status: profile.status,
      trend: profile.trend,
      sparkline: series.slice(-16).map((v) => round(v, meta.decimals)),
      normalized: Math.round(normalize(current, meta.min, meta.max)),
    });
  }

  // Pressure signal-processing demonstration: noisy raw vs moving-average filtered
  const pressureProfile = scenario.sensors.pressure;
  const raw: number[] = [];
  for (let i = 0; i < POINTS; i++) {
    const breathing = 4.5 * Math.sin((i / POINTS) * Math.PI * 6);
    const noise = randn(rand) * (pressureProfile.noise + 1.6);
    raw.push(pressureProfile.base + pressureProfile.drift * (i - (POINTS - 1)) * 2 + breathing + noise);
  }
  const filtered = movingAverage(raw, 7);
  const pressureSignal: SignalPoint[] = raw.map((v, i) => ({
    t: i,
    label: timeLabel(i),
    raw: round(v, 2),
    filtered: round(filtered[i]!, 2),
  }));

  // Demonstration probabilities: start from each scenario's defined probability profile
  // and add a small deterministic jitter, so the panel visibly evolves each tick while
  // the active scenario stays on top. Values are normalised back to ~100%.
  const rawProbabilities = SCENARIOS.map((s) => ({
    label: s.label,
    scenarioId: s.id,
    raw: Math.max(0.3, scenario.probabilities[s.id] + randn(rand) * PROBABILITY_JITTER),
  }));
  const probabilityTotal = rawProbabilities.reduce((sum, p) => sum + p.raw, 0);
  const probabilities = rawProbabilities.map((p) => ({
    label: p.label,
    scenarioId: p.scenarioId,
    value: Math.max(1, Math.round((p.raw / probabilityTotal) * 100)),
  }));

  return {
    scenarioId: scenario.id,
    scenarioLabel: scenario.label,
    healthScore: scenario.healthScore,
    severity: scenario.severity,
    twinStatus: scenario.twinStatus,
    hotspots: scenario.hotspots,
    highlights: scenario.highlights,
    sensors,
    trends,
    pressureSignal,
    prediction: {
      predicted: scenario.predictedFault,
      confidence: scenario.confidence,
      probabilities,
    },
    recommendation: scenario.recommendation,
    generatedAt: new Date().toISOString(),
  };
}
