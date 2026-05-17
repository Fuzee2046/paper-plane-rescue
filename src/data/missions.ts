import type { MissionConfig } from "@/src/types/mission";

export const missions: MissionConfig[] = [
  {
    id: "island-medical-drop",
    title: "海岛医疗投送",
    briefing:
      "一座风浪较强的孤岛临时医疗点急需药包支援。你必须利用纸飞机穿越侧风区，把药包投送到红十字着陆圈内。",
    targetDistance: 72,
    targetRadius: 8,
    windStrength: 16,
    windLabel: "强侧风",
    recommendedPreset: "抗风型",
    obstacle: "海风会持续将飞机向右侧吹偏，若稳定性不足，飞机会在接近岛屿时提前坠落。",
    objective: "让药包进入着陆圈，偏移误差不超过 8 米。",
  },
];
