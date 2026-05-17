export type GameMode = "classic" | "control" | "challenge";

export interface GameModeConfig {
  id: GameMode;
  title: string;
  shortTitle: string;
  summary: string;
  actionHint: string;
  objectiveLabel: string;
  tone: "sky" | "emerald" | "gold";
}
