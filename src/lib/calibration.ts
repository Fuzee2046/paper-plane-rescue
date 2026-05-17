import type { MissionConfig } from "@/src/types/mission";
import type { PlaneParameters } from "@/src/types/plane";
import type { CalibrationHint, SimulationResult } from "@/src/types/simulation";

export function buildCalibrationHint(
  mission: MissionConfig,
  plane: PlaneParameters,
  preview: SimulationResult,
  history: SimulationResult[],
): CalibrationHint {
  const recentResults = history.slice(-3);
  const persistentOneSide =
    recentResults.length >= 3 &&
    recentResults.every(
      (item) => item.driftDirection !== "center" && item.driftDirection === recentResults[0].driftDirection,
    );

  const sideLabel =
    preview.driftDirection === "right" ? "右侧" : preview.driftDirection === "left" ? "左侧" : "中心附近";
  const sideAction = preview.driftDirection === "right" ? "往左" : "往右";
  const trimAdvice =
    preview.driftDirection === "center"
      ? "当前侧向修正已经接近合适范围。"
      : `优先把“侧向修正”继续${sideAction}微调 2 到 4 格。`;

  if (persistentOneSide && preview.driftDirection !== "center") {
    return {
      severity: "critical",
      title: `检测到连续偏向目标${sideLabel}`,
      detail: `最近 3 次发射都落在目标${sideLabel}，这说明当前设计存在稳定的横向系统偏差，而不是偶发抖动。`,
      actions: [
        trimAdvice,
        preview.driftDirection === "right"
          ? "如果侧向修正已经接近左侧极限，可尝试进一步使用上反翼尖并把重心前移。"
          : "如果侧向修正已经接近右侧极限，可适度减小机翼面积或回收折叠角度。",
        `当前风力为 ${mission.windLabel}，不要只改投掷力度，横向修正才是主要矫正手段。`,
      ],
    };
  }

  if (Math.abs(preview.driftOffset) > mission.targetRadius) {
    return {
      severity: "warn",
      title: `预测落点仍偏向目标${sideLabel}`,
      detail: `按照当前参数，落点横向误差约 ${Math.abs(preview.driftOffset).toFixed(1)} 米，仍超出目标圈允许范围。`,
      actions: [
        trimAdvice,
        Math.abs(plane.lateralTrim) < 2
          ? "你现在几乎没有使用侧向修正，建议先从小幅修正开始。"
          : "侧向修正已经生效，可以继续小步试探，不要一次调得过大。",
      ],
    };
  }

  return {
    severity: "ok",
    title: "当前参数具备命中潜力",
    detail: "实时模拟显示横向误差已进入可控范围，下一步优先微调距离与稳定性。",
    actions: [
      "若距离略短，优先提高投掷力度。",
      "若距离略长，优先减小投掷力度或轻微抬高投掷角度。",
    ],
  };
}
