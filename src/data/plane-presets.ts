import type { PlanePreset } from "@/src/types/plane";

export const planePresets: PlanePreset[] = [
  {
    id: "stable",
    name: "稳定型",
    description: "牺牲一点距离，换取更高的稳定性，适合第一次尝试。",
    values: {
      wingArea: 62,
      centerOfMass: 46,
      wingtipShape: "classic",
      foldAngle: 34,
      throwPower: 60,
      throwAngle: 24,
      lateralTrim: -2,
    },
  },
  {
    id: "distance",
    name: "远航型",
    description: "追求更远距离，但如果风太大，容易偏离目标圈。",
    values: {
      wingArea: 54,
      centerOfMass: 42,
      wingtipShape: "split",
      foldAngle: 28,
      throwPower: 78,
      throwAngle: 20,
      lateralTrim: -4,
    },
  },
  {
    id: "anti-wind",
    name: "抗风型",
    description: "为强侧风环境准备的折中方案，适合海岛投送任务。",
    values: {
      wingArea: 54,
      centerOfMass: 56,
      wingtipShape: "split",
      foldAngle: 32,
      throwPower: 54,
      throwAngle: 12,
      lateralTrim: -2,
    },
  },
];
