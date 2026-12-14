import type { Scenario, ScenarioId, SensorMeta } from "@/types/simulation";

/**
 * PHASE-I MOCK DATA LAYER
 * ------------------------------------------------------------------
 * All values below are synthetic demonstration values used by the
 * local simulation engine (src/utils/simulationEngine.ts).
 *
 * To connect a real backend later, replace `runSimulation()` in
 * src/utils/simulationEngine.ts with an API call that returns the same
 * `SimulationResult` shape. No UI component reads this file directly.
 */

export const SENSOR_META: SensorMeta[] = [
  {
    key: "pressure",
    id: "PRS-01",
    name: "Pressure",
    short: "PRS",
    unit: "cmH₂O",
    min: 0,
    max: 40,
    decimals: 1,
  },
  {
    key: "flow",
    id: "FLW-02",
    name: "Flow",
    short: "FLW",
    unit: "L/min",
    min: 0,
    max: 80,
    decimals: 1,
  },
  {
    key: "temperature",
    id: "TMP-03",
    name: "Temperature",
    short: "TMP",
    unit: "°C",
    min: 20,
    max: 80,
    decimals: 1,
  },
  {
    key: "oxygen",
    id: "O₂-04",
    name: "Oxygen",
    short: "O₂",
    unit: "%",
    min: 80,
    max: 100,
    decimals: 1,
  },
  {
    key: "motorCurrent",
    id: "MTR-05",
    name: "Motor Current",
    short: "MTR",
    unit: "A",
    min: 0,
    max: 6,
    decimals: 2,
  },
  {
    key: "vibration",
    id: "VIB-06",
    name: "Vibration",
    short: "VIB",
    unit: "mm/s",
    min: 0,
    max: 5,
    decimals: 2,
  },
];

export const SCENARIOS: Scenario[] = [
  {
    id: "normal",
    label: "Normal",
    icon: "activity",
    blurb: "Baseline synthetic operation, all simulated sensors nominal.",
    healthScore: 94,
    severity: "LOW",
    twinStatus: "NORMAL",
    predictedFault: "Normal",
    confidence: 99,
    recommendation:
      "Continue simulated monitoring. No simulated maintenance action indicated.",
    highlights: [
      "Stable simulated pressure waveform",
      "Nominal simulated flow delivery",
      "Motor current within demonstration band",
    ],
    hotspots: [],
    probabilities: {
      normal: 93,
      air_leakage: 2,
      blocked_tubing: 1,
      overheating: 1,
      bearing_wear: 2,
      multiple_faults: 1,
    },
    sensors: {
      pressure: { base: 20, noise: 0.9, drift: 0, status: "NORMAL", trend: "flat" },
      flow: { base: 50, noise: 2.2, drift: 0, status: "NORMAL", trend: "flat" },
      temperature: { base: 37, noise: 0.35, drift: 0, status: "NORMAL", trend: "flat" },
      oxygen: { base: 96.5, noise: 0.6, drift: 0, status: "NORMAL", trend: "flat" },
      motorCurrent: { base: 2.25, noise: 0.08, drift: 0, status: "NORMAL", trend: "flat" },
      vibration: { base: 0.55, noise: 0.07, drift: 0, status: "NORMAL", trend: "flat" },
    },
  },
  {
    id: "air_leakage",
    label: "Air Leakage",
    icon: "wind",
    blurb: "Synthetic circuit leak: unstable pressure, compensating flow.",
    healthScore: 68,
    severity: "MODERATE",
    twinStatus: "WARNING",
    predictedFault: "Air Leakage",
    confidence: 92,
    recommendation:
      "Inspect simulated breathing circuit and connection points for leakage.",
    highlights: [
      "Simulated pressure instability",
      "Abnormal simulated flow behaviour",
      "Increased simulated motor current",
    ],
    hotspots: ["tubing", "airflow"],
    probabilities: {
      normal: 3,
      air_leakage: 91,
      blocked_tubing: 2,
      overheating: 1,
      bearing_wear: 2,
      multiple_faults: 1,
    },
    sensors: {
      pressure: { base: 14.8, noise: 2.4, drift: -0.04, status: "WARNING", trend: "down" },
      flow: { base: 62, noise: 4.2, drift: 0.05, status: "WARNING", trend: "up" },
      temperature: { base: 37.8, noise: 0.4, drift: 0, status: "NORMAL", trend: "flat" },
      oxygen: { base: 92.4, noise: 0.9, drift: -0.02, status: "WARNING", trend: "down" },
      motorCurrent: { base: 2.95, noise: 0.16, drift: 0.004, status: "WARNING", trend: "up" },
      vibration: { base: 1.1, noise: 0.14, drift: 0.002, status: "WARNING", trend: "up" },
    },
  },
  {
    id: "blocked_tubing",
    label: "Blocked Tubing",
    icon: "ban",
    blurb: "Synthetic obstruction: pressure rises while flow collapses.",
    healthScore: 52,
    severity: "HIGH",
    twinStatus: "WARNING",
    predictedFault: "Blocked Tubing",
    confidence: 95,
    recommendation: "Inspect simulated tubing pathway for obstruction.",
    highlights: [
      "Elevated simulated airway pressure",
      "Reduced simulated flow delivery",
      "Increased simulated motor load",
    ],
    hotspots: ["tubing", "outlet", "airflow"],
    probabilities: {
      normal: 2,
      air_leakage: 3,
      blocked_tubing: 90,
      overheating: 2,
      bearing_wear: 2,
      multiple_faults: 1,
    },
    sensors: {
      pressure: { base: 31.4, noise: 1.5, drift: 0.05, status: "CRITICAL", trend: "up" },
      flow: { base: 27.5, noise: 2.4, drift: -0.06, status: "CRITICAL", trend: "down" },
      temperature: { base: 39.6, noise: 0.5, drift: 0.01, status: "WARNING", trend: "up" },
      oxygen: { base: 93.2, noise: 0.8, drift: -0.01, status: "WARNING", trend: "down" },
      motorCurrent: { base: 3.45, noise: 0.15, drift: 0.005, status: "WARNING", trend: "up" },
      vibration: { base: 1.35, noise: 0.16, drift: 0.003, status: "WARNING", trend: "up" },
    },
  },
  {
    id: "overheating",
    label: "Overheating",
    icon: "thermometer",
    blurb: "Synthetic thermal fault: motor and cooling path stress.",
    healthScore: 42,
    severity: "CRITICAL",
    twinStatus: "CRITICAL",
    predictedFault: "Overheating",
    confidence: 97,
    recommendation:
      "Inspect simulated cooling path and motor temperature behaviour.",
    highlights: [
      "Elevated simulated temperature",
      "Elevated simulated motor current",
      "Critical simulated system status",
    ],
    hotspots: ["thermal", "motor"],
    probabilities: {
      normal: 1,
      air_leakage: 2,
      blocked_tubing: 3,
      overheating: 91,
      bearing_wear: 2,
      multiple_faults: 1,
    },
    sensors: {
      pressure: { base: 21.2, noise: 1.0, drift: 0, status: "NORMAL", trend: "flat" },
      flow: { base: 46.5, noise: 2.6, drift: -0.02, status: "NORMAL", trend: "down" },
      temperature: { base: 62.8, noise: 1.3, drift: 0.12, status: "CRITICAL", trend: "up" },
      oxygen: { base: 94.2, noise: 0.8, drift: -0.01, status: "WARNING", trend: "down" },
      motorCurrent: { base: 4.25, noise: 0.18, drift: 0.008, status: "CRITICAL", trend: "up" },
      vibration: { base: 1.62, noise: 0.18, drift: 0.004, status: "WARNING", trend: "up" },
    },
  },
  {
    id: "bearing_wear",
    label: "Bearing Wear",
    icon: "cog",
    blurb: "Synthetic mechanical wear: progressive vibration growth.",
    healthScore: 61,
    severity: "HIGH",
    twinStatus: "WARNING",
    predictedFault: "Bearing Wear",
    confidence: 93,
    recommendation: "Inspect simulated motor/bearing vibration trend.",
    highlights: [
      "Elevated simulated vibration",
      "Elevated simulated motor current",
      "Progressively worsening simulated trend",
    ],
    hotspots: ["motor"],
    probabilities: {
      normal: 2,
      air_leakage: 2,
      blocked_tubing: 3,
      overheating: 3,
      bearing_wear: 89,
      multiple_faults: 1,
    },
    sensors: {
      pressure: { base: 20.6, noise: 1.1, drift: 0, status: "NORMAL", trend: "flat" },
      flow: { base: 48.2, noise: 2.4, drift: -0.01, status: "NORMAL", trend: "flat" },
      temperature: { base: 42.4, noise: 0.6, drift: 0.03, status: "WARNING", trend: "up" },
      oxygen: { base: 95.4, noise: 0.7, drift: 0, status: "NORMAL", trend: "flat" },
      motorCurrent: { base: 3.6, noise: 0.17, drift: 0.007, status: "WARNING", trend: "up" },
      vibration: { base: 3.35, noise: 0.42, drift: 0.022, status: "CRITICAL", trend: "up" },
    },
  },
  {
    id: "multiple_faults",
    label: "Multiple Faults",
    icon: "layers",
    blurb:
      "Synthetic compound fault: leak + obstruction + thermal stress + bearing wear at once.",
    healthScore: 26,
    severity: "CRITICAL",
    twinStatus: "CRITICAL",
    predictedFault: "Multiple Faults",
    confidence: 84,
    recommendation:
      "Simulated compound fault — inspect circuit, tubing pathway, cooling/motor thermal behaviour and bearings together.",
    highlights: [
      "Unstable simulated pressure with added obstruction",
      "Abnormal simulated flow delivery",
      "Elevated simulated temperature",
      "Reduced simulated oxygen reading",
      "Increased simulated motor current and vibration",
    ],
    hotspots: ["tubing", "airflow", "motor", "thermal", "oxygen", "outlet"],
    probabilities: {
      normal: 2,
      air_leakage: 9,
      blocked_tubing: 9,
      overheating: 9,
      bearing_wear: 9,
      multiple_faults: 62,
    },
    sensors: {
      // Combines air-leakage instability, blocked-tubing pressure rise, overheating,
      // bearing-wear vibration plus elevated current — all within demonstration ranges.
      pressure: { base: 27.5, noise: 3.2, drift: 0.03, status: "CRITICAL", trend: "up" },
      flow: { base: 34, noise: 4.6, drift: -0.04, status: "CRITICAL", trend: "down" },
      temperature: { base: 57.5, noise: 1.2, drift: 0.09, status: "CRITICAL", trend: "up" },
      oxygen: { base: 90.6, noise: 1.0, drift: -0.02, status: "WARNING", trend: "down" },
      motorCurrent: { base: 4.6, noise: 0.2, drift: 0.008, status: "CRITICAL", trend: "up" },
      vibration: { base: 3.1, noise: 0.4, drift: 0.02, status: "CRITICAL", trend: "up" },
    },
  },
];

export const SCENARIO_MAP: Record<ScenarioId, Scenario> = SCENARIOS.reduce(
  (acc, s) => {
    acc[s.id] = s;
    return acc;
  },
  {} as Record<ScenarioId, Scenario>,
);

/**
 * AUTOMATIC DEMONSTRATION TIMELINE
 * --------------------------------
 * Normal holds for 60s, then each fault stage runs for a configurable duration
 * (30s default) before advancing. After the last stage the demo loops to Normal.
 */
export const AUTO_SEQUENCE: ScenarioId[] = [
  "normal",
  "air_leakage",
  "blocked_tubing",
  "overheating",
  "bearing_wear",
  "multiple_faults",
];

export const INITIAL_NORMAL_SECONDS = 60;
export const FAULT_STAGE_SECONDS = 30;

export const STAGE_DURATION: Record<ScenarioId, number> = {
  normal: INITIAL_NORMAL_SECONDS,
  air_leakage: FAULT_STAGE_SECONDS,
  blocked_tubing: FAULT_STAGE_SECONDS,
  overheating: FAULT_STAGE_SECONDS,
  bearing_wear: FAULT_STAGE_SECONDS,
  multiple_faults: FAULT_STAGE_SECONDS,
};

export const PROJECT_INFO: { label: string; value: string }[] = [
  { label: "PROJECT", value: "Digital Twin-Based Predictive Maintenance of Ventilators" },
  { label: "PHASE", value: "Phase-I" },
  { label: "DATA", value: "Synthetic Sensor Dataset" },
  { label: "SENSORS", value: "6" },
  { label: "FAULT SCENARIOS", value: "6" },
  { label: "SIGNAL PROCESSING", value: "Moving Average Filtering" },
  { label: "MODEL", value: "Nearest-Centroid Classifier" },
  { label: "SYSTEM TYPE", value: "Software-only Simulation" },
];
