import type { GameMode } from "@/src/types/game-mode";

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

export interface CampaignRecord {
  missionId: string;
  missionTitle: string;
  eventTitle: string;
  score: number;
  stars: number;
  success: boolean;
  driftOffset: number;
  timeLeft: number;
}

export interface CampaignSummary {
  totalScore: number;
  totalStars: number;
  successCount: number;
  bestMissionTitle: string;
  averageDriftOffset: number;
  totalTimeLeft: number;
  headline: string;
  records: CampaignRecord[];
}

export interface SimulationResult {
  mode: GameMode;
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
  controlScore?: number;
  controlActionsUsed?: number;
  ringsCleared?: number;
  obstaclesAvoided?: number;
  challengeBonus?: number;
  energyLeft?: number;
}
