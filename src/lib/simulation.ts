import type { MissionConfig } from "@/src/types/mission";
import type { MissionEvent } from "@/src/types/event";
import type { GameMode } from "@/src/types/game-mode";
import type { PlaneParameters } from "@/src/types/plane";
import type { SimulationLabel, SimulationResult } from "@/src/types/simulation";

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

export function simulateFlight(
  mission: MissionConfig,
  plane: PlaneParameters,
  event?: MissionEvent | null,
  mode: GameMode = "classic",
): SimulationResult {
  const effectiveWindStrength = mission.windStrength + (event?.modifiers.windStrengthDelta ?? 0);
  const wingLift = plane.wingArea * 0.9;
  const centerBalance = 100 - Math.abs(plane.centerOfMass - 48) * 3.2;
  const foldEfficiency = 100 - Math.abs(plane.foldAngle - 32) * 2.4;
  const throwVector = plane.throwPower * 0.92 + plane.throwAngle * 1.5;
  const wingtipBonus =
    plane.wingtipShape === "upturned"
      ? 18
      : plane.wingtipShape === "split"
        ? 10
        : 4;

  const lift = clamp(wingLift * 0.7 + plane.throwAngle * 1.8 + wingtipBonus * 0.4 + (event?.modifiers.liftDelta ?? 0), 0, 100);
  const stability = clamp(
    centerBalance * 0.55 + foldEfficiency * 0.3 + wingtipBonus * 1.1 + (event?.modifiers.stabilityDelta ?? 0),
    0,
    100,
  );
  const propulsion = clamp(
    throwVector * 0.6 + foldEfficiency * 0.2 - plane.wingArea * 0.18 + (event?.modifiers.propulsionDelta ?? 0),
    0,
    100,
  );
  const windResistance = clamp(
    stability * 0.35 + wingtipBonus * 2.2 + plane.centerOfMass * 0.45 - effectiveWindStrength * 1.1,
    0,
    100,
  );
  const trimAuthority = clamp(
    -plane.lateralTrim * 1.18 + (plane.centerOfMass - 48) * 0.12 + wingtipBonus * 0.08 + stability * 0.02,
    -18,
    18,
  );
  const windPush = effectiveWindStrength * 0.74;
  const residualDrift = windPush - windResistance * 0.105 - trimAuthority;

  const flightDistance = Number(
    clamp(
      propulsion * 0.92 +
        lift * 0.32 +
        stability * 0.18 -
        effectiveWindStrength * 0.52 -
        Math.abs(plane.lateralTrim) * 0.16,
      18,
      100,
    ).toFixed(1),
  );
  const airtime = Number(clamp(lift * 0.08 + stability * 0.035, 1.8, 9.5).toFixed(1));
  const driftOffset = Number(clamp(residualDrift, -18, 18).toFixed(1));
  const stabilityScore = Number(stability.toFixed(1));

  const distanceOffset = Number((flightDistance - mission.targetDistance).toFixed(1));
  const distanceError = Math.abs(distanceOffset);
  const driftError = Math.abs(driftOffset);
  const accuracyScore = Number(
    clamp(100 - distanceError * 2.2 - driftError * 2.8, 0, 100).toFixed(1),
  );
  const heightScore = Number(clamp(lift * 0.88, 0, 100).toFixed(1));
  const driftDirection = driftError <= 1.2 ? "center" : driftOffset > 0 ? "right" : "left";

  const labels: SimulationLabel[] = [];
  if (distanceOffset < -5) labels.push("distance_short");
  if (distanceOffset > 7) labels.push("distance_long");
  if (driftError > mission.targetRadius) labels.push("drift_heavy");
  if (stabilityScore < 58) labels.push("unstable");
  if (heightScore > 60) labels.push("good_lift");
  if (windResistance > 62) labels.push("good_wind_resistance");

  const targetHit = distanceError <= 6 && driftError <= mission.targetRadius;
  const success = targetHit && stabilityScore >= 55;
  const score = Math.round(
    clamp(accuracyScore * 0.45 + stabilityScore * 0.25 + heightScore * 0.1 + windResistance * 0.2, 0, 100),
  );
  const stars = score >= 90 ? 5 : score >= 80 ? 4 : score >= 68 ? 3 : score >= 55 ? 2 : 1;

  const highlights = success
    ? ["药包成功进入目标区", "飞行姿态保持稳定", "侧风修正效果较好"]
    : ["目标未命中，需要继续调校", "系统已记录关键偏差原因", "建议先解决风偏和距离控制"];

  const recommendations: string[] = [];
  if (labels.includes("distance_short")) {
    recommendations.push("提高投掷力度，或适当减小机翼面积。");
  }
  if (labels.includes("distance_long")) {
    recommendations.push("降低投掷力度，或把投掷角度调高一点。");
  }
  if (labels.includes("drift_heavy")) {
    recommendations.push(
      driftDirection === "right"
        ? "飞机持续落在目标右侧，优先把侧向修正往左调，再考虑上反翼尖和重心前移。"
        : "飞机持续落在目标左侧，优先把侧向修正往右调，再微调投掷力度和翼尖形状。",
    );
  }
  if (labels.includes("unstable")) {
    recommendations.push("把折叠角度往 32 度附近收敛，提升飞行稳定性。");
  }
  if (recommendations.length === 0) {
    recommendations.push("当前设计已经比较接近成功，可以做小幅微调来冲击更高评分。");
  }

  const summary = success
    ? "投送成功，纸飞机顺利穿过海风并将药包送入目标圈。"
    : driftDirection === "right"
      ? "投送失败，飞机整体航迹仍向目标右侧偏移，需要继续增强左向修正。"
      : driftDirection === "left"
        ? "投送失败，飞机整体航迹偏向目标左侧，需要适当收回侧向修正。"
        : "投送失败，飞行结果显示你的设计还需要针对环境进行优化。";

  return {
    mode,
    success,
    score,
    stars,
    flightDistance,
    distanceOffset,
    airtime,
    driftOffset,
    driftDirection,
    stabilityScore,
    accuracyScore,
    heightScore,
    targetHit,
    labels,
    highlights,
    recommendations,
    summary,
  };
}
