import type { MissionEvent } from "@/src/types/event";

export const missionEvents: MissionEvent[] = [
  {
    id: "gust-burst",
    title: "阵风突袭",
    badge: "高风压",
    description: "海面突然出现一段更强的横向阵风，纸飞机会更容易被推离着陆圈。",
    effectSummary: "侧风更强，横向偏差更容易放大。",
    tone: "warn",
    modifiers: {
      windStrengthDelta: 4,
      stabilityDelta: -4,
    },
  },
  {
    id: "updraft-window",
    title: "上升气流",
    badge: "升力加成",
    description: "岛屿上空形成短暂上升气流，纸飞机更容易获得额外滞空时间。",
    effectSummary: "升力增强，但距离控制会略微飘忽。",
    tone: "boost",
    modifiers: {
      liftDelta: 8,
      propulsionDelta: -2,
    },
  },
  {
    id: "damp-paper",
    title: "潮湿纸面",
    badge: "机体受潮",
    description: "空气湿度升高，纸张边缘略微变软，稳定性会受到一些影响。",
    effectSummary: "稳定性下降，需要更谨慎控制折叠角度与重心。",
    tone: "warn",
    modifiers: {
      stabilityDelta: -8,
      liftDelta: -2,
    },
  },
  {
    id: "tailwind-window",
    title: "顺风窗口",
    badge: "机会风口",
    description: "海风短暂变得更柔和，投送窗口更友好，是冲击高分的好时机。",
    effectSummary: "风阻减弱，更容易收敛距离与横向偏差。",
    tone: "boost",
    modifiers: {
      windStrengthDelta: -3,
      propulsionDelta: 4,
      stabilityDelta: 3,
    },
  },
];

export function pickMissionEvent(seed = Math.random()) {
  const index = Math.floor(seed * missionEvents.length) % missionEvents.length;
  return missionEvents[index];
}
