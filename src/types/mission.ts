export type MissionWeatherLevel = "轻风" | "中风" | "强侧风";

export interface MissionConfig {
  id: string;
  title: string;
  difficulty: string;
  briefing: string;
  targetDistance: number;
  targetRadius: number;
  windStrength: number;
  windLabel: MissionWeatherLevel;
  durationSeconds: number;
  recommendedPreset: string;
  obstacle: string;
  objective: string;
}
