import type { MissionConfig } from "@/src/types/mission";

export const missions: MissionConfig[] = [
  {
    id: "island-medical-drop",
    title: "海岛医疗投送",
    difficulty: "第 1 关 · 入门任务",
    briefing:
      "一座风浪较强的孤岛临时医疗点急需药包支援。你必须利用纸飞机穿越侧风区，把药包投送到红十字着陆圈内。",
    targetDistance: 72,
    targetRadius: 8,
    windStrength: 16,
    windLabel: "强侧风",
    durationSeconds: 90,
    recommendedPreset: "抗风型",
    obstacle: "海风会持续将飞机向右侧吹偏，若稳定性不足，飞机会在接近岛屿时提前坠落。",
    objective: "让药包进入着陆圈，偏移误差不超过 8 米。",
  },
  {
    id: "reef-supply-drop",
    title: "礁石补给投送",
    difficulty: "第 2 关 · 进阶任务",
    briefing:
      "补给箱需要投送到环礁上的临时补给点。目标区域更小，风向变化更明显，你需要在更短时间内完成精准降落。",
    targetDistance: 80,
    targetRadius: 6,
    windStrength: 18,
    windLabel: "强侧风",
    durationSeconds: 75,
    recommendedPreset: "抗风型",
    obstacle: "补给点周围存在礁石与回旋气流，横向偏差会被进一步放大，距离控制也更难收敛。",
    objective: "在 75 秒内完成投送，并将横向误差控制在 6 米内。",
  },
  {
    id: "storm-relay-drop",
    title: "风暴接力投送",
    difficulty: "第 3 关 · 挑战任务",
    briefing:
      "远端岛屿的救援队正在等待最后一批药品。你需要在强风环境下完成终极任务，兼顾稳定性、距离与落点精度。",
    targetDistance: 88,
    targetRadius: 5,
    windStrength: 22,
    windLabel: "强侧风",
    durationSeconds: 60,
    recommendedPreset: "抗风型",
    obstacle: "风暴边缘气流会持续推偏纸飞机，只要横向修正稍有不足，就会直接错过最终着陆台。",
    objective: "在 60 秒内完成终极投送，让药包稳定落入最终着陆圈。",
  },
];
