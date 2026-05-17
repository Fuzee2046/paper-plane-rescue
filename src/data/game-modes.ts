import type { GameModeConfig } from "@/src/types/game-mode";

export const gameModes: GameModeConfig[] = [
  {
    id: "classic",
    title: "教学调参模式",
    shortTitle: "教学调参",
    summary: "先调好纸飞机参数，再执行发射，通过结果面板和 AI 助教逐步收敛命中率。",
    actionHint: "适合展示航空科普、参数理解和飞行复盘。",
    objectiveLabel: "通过参数优化命中目标区",
    tone: "sky",
  },
  {
    id: "control",
    title: "实时操控模式",
    shortTitle: "实时操控",
    summary: "起飞后使用键盘做空中修正，在飞行过程中主动对抗风偏与失速。",
    actionHint: "A/D 左右修正，W 抬升，空格触发短时助推。",
    objectiveLabel: "边飞边修正，完成精准投送",
    tone: "emerald",
  },
  {
    id: "challenge",
    title: "极限挑战模式",
    shortTitle: "极限挑战",
    summary: "在实时操控基础上穿越空中光环、躲避障碍，并尽量保持高分完成任务。",
    actionHint: "既要控制飞行，也要规划路径与节奏。",
    objectiveLabel: "穿环避障后完成高分投送",
    tone: "gold",
  },
];

export function getGameModeConfig(mode: GameModeConfig["id"]) {
  return gameModes.find((item) => item.id === mode) ?? gameModes[0];
}
