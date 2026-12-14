export type ScenarioId =
  | "normal"
  | "air_leakage"
  | "blocked_tubing"
  | "overheating"
  | "bearing_wear"
  | "multiple_faults";

export type Severity = "LOW" | "MODERATE" | "HIGH" | "CRITICAL";

export type TwinStatus = "NORMAL" | "WARNING" | "CRITICAL";

export type SensorStatus = "NORMAL" | "WARNING" | "CRITICAL";

export type SensorKey =
  | "pressure"
  | "flow"
  | "temperature"
  | "oxygen"
  | "motorCurrent"
  | "vibration";

export type TwinRegion =
  | "tubing"
  | "airflow"
  | "motor"
  | "thermal"
  | "oxygen"
  | "outlet";

export interface SensorMeta {
  key: SensorKey;
  id: string;
  name: string;
  short: string;
  unit: string;
  min: number;
  max: number;
  decimals: number;
}

export interface SensorData extends SensorMeta {
  value: number;
  status: SensorStatus;
  trend: "up" | "down" | "flat";
  sparkline: number[];
  normalized: number;
}

export interface TrendPoint {
  t: number;
  label: string;
  value: number;
}

export interface SignalPoint {
  t: number;
  label: string;
  raw: number;
  filtered: number;
}

export interface FaultProbability {
  label: string;
  scenarioId: ScenarioId;
  value: number;
}

export interface FaultPredictionResult {
  predicted: string;
  confidence: number;
  probabilities: FaultProbability[];
}

export interface Scenario {
  id: ScenarioId;
  label: string;
  icon: string;
  blurb: string;
  healthScore: number;
  severity: Severity;
  twinStatus: TwinStatus;
  predictedFault: string;
  confidence: number;
  recommendation: string;
  highlights: string[];
  hotspots: TwinRegion[];
  probabilities: Record<ScenarioId, number>;
  sensors: Record<SensorKey, SensorProfile>;
}

export interface SensorProfile {
  base: number;
  noise: number;
  drift: number;
  status: SensorStatus;
  trend: "up" | "down" | "flat";
}

export interface SimulationResult {
  scenarioId: ScenarioId;
  scenarioLabel: string;
  healthScore: number;
  severity: Severity;
  twinStatus: TwinStatus;
  hotspots: TwinRegion[];
  highlights: string[];
  sensors: SensorData[];
  trends: Record<SensorKey, TrendPoint[]>;
  pressureSignal: SignalPoint[];
  prediction: FaultPredictionResult;
  recommendation: string;
  generatedAt: string;
}
