export type SimulationLabel =
  | "distance_short"
  | "distance_long"
  | "drift_heavy"
  | "unstable"
  | "good_lift"
  | "good_wind_resistance";

export type DriftDirection = "left" | "center" | "right";

export interface CalibrationHint {
  severity: "ok" | "warn" | "critical";
  title: string;
  detail: string;
  actions: string[];
}

export interface SimulationResult {
  success: boolean;
  score: number;
  stars: number;
  flightDistance: number;
  distanceOffset: number;
  airtime: number;
  driftOffset: number;
  driftDirection: DriftDirection;
  stabilityScore: number;
  accuracyScore: number;
  heightScore: number;
  targetHit: boolean;
  labels: SimulationLabel[];
  highlights: string[];
  recommendations: string[];
  summary: string;
}
