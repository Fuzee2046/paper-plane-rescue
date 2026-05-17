export type MissionEventTone = "boost" | "warn" | "balance";

export interface MissionEventModifiers {
  windStrengthDelta?: number;
  liftDelta?: number;
  stabilityDelta?: number;
  propulsionDelta?: number;
}

export interface MissionEvent {
  id: string;
  title: string;
  badge: string;
  description: string;
  effectSummary: string;
  tone: MissionEventTone;
  modifiers: MissionEventModifiers;
}
