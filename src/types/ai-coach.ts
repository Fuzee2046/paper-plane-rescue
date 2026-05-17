import type { GameMode } from "@/src/types/game-mode";
import type { MissionConfig } from "@/src/types/mission";
import type { PlaneParameters } from "@/src/types/plane";
import type { SimulationResult } from "@/src/types/simulation";

export interface AiCoachRequest {
  mode: GameMode;
  mission: MissionConfig;
  plane: PlaneParameters;
  result: SimulationResult;
}

export interface AiCoachResponse {
  content: string;
  provider: string;
  model: string;
}
