import type { SimulationLabel, SimulationResult } from "@/src/types/simulation";

const labelSummaryMap: Record<SimulationLabel, string> = {
  distance_short: "飞行距离不足，药包在接近岛屿前就开始掉高。",
  distance_long: "飞机冲得太远，虽然有穿透力，但容易越过目标圈。",
  drift_heavy: "侧风把飞机明显吹偏，说明抗风设计还不够。",
  unstable: "飞行后段出现明显抖动，说明重心或折角不够稳。",
  good_lift: "升力表现不错，飞机有较长的滑翔段。",
  good_wind_resistance: "抗风能力出色，航线修正比较成功。",
};

const labelRecommendationMap: Record<SimulationLabel, string> = {
  distance_short: "可以适度提高投掷力度，或略微减小机翼面积来提升前冲能力。",
  distance_long: "可以把投掷角度稍微抬高，或降低投掷力度来避免冲出目标区。",
  drift_heavy: "优先尝试上反翼尖，或把重心略微前移来增强抗风能力。",
  unstable: "建议把重心调整到 46% - 50% 区间，并把折叠角度控制在中等范围。",
  good_lift: "当前机翼面积和投掷角度配合良好，可以继续微调命中精度。",
  good_wind_resistance: "说明翼尖和重心配置合理，可以把重点转到距离微调上。",
};

export function buildDiagnosis(result: SimulationResult) {
  const fallbackSummary = result.success
    ? "本次投送总体成功，纸飞机在风区中保持了较好的稳定和命中表现。"
    : result.driftDirection === "right"
      ? "本次投送未完成，主要问题是横向偏差持续向右，需要优先加强左向修正。"
      : result.driftDirection === "left"
        ? "本次投送未完成，主要问题是横向偏差持续向左，需要适当收回横向修正。"
        : "本次投送未完成，建议优先针对飞行距离和侧风偏移进行调整。";

  const highlights = result.labels.map((label) => labelSummaryMap[label]);
  const recommendations = result.labels.map((label) => labelRecommendationMap[label]);

  if (result.driftDirection !== "center") {
    highlights.unshift(
      `落点位于目标${result.driftDirection === "right" ? "右侧" : "左侧"} ${Math.abs(result.driftOffset).toFixed(1)} 米。`,
    );
  }

  if (recommendations.length === 0) {
    recommendations.push("当前参数已经较为平衡，可以用小步微调继续收敛落点。");
  }

  return {
    summary: result.summary || fallbackSummary,
    highlights,
    recommendations,
  };
}
