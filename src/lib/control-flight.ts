import type { MissionConfig } from "@/src/types/mission";
import type { PlaneParameters } from "@/src/types/plane";
import type { GameMode } from "@/src/types/game-mode";
import type { SimulationResult } from "@/src/types/simulation";

export interface FlightSample {
  x: number;
  y: number;
  z: number;
}

export interface FlightControlInput {
  left: boolean;
  right: boolean;
  up: boolean;
  boost: boolean;
}

export interface ControlFlightState {
  elapsed: number;
  position: FlightSample;
  guidePath: FlightSample[];
  guideProgress: number;
  guideSpeed: number;
  lateralOffset: number;
  verticalOffset: number;
  lateralVelocity: number;
  verticalVelocity: number;
  boostVelocity: number;
  energy: number;
  boostsLeft: number;
  actionsUsed: number;
  actionCooldown: number;
  points: FlightSample[];
  completed: boolean;
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function sampleGuidePath(path: FlightSample[], progress: number) {
  if (path.length === 0) {
    return { x: 0, y: 1.45, z: 0 };
  }

  if (path.length === 1) {
    return path[0];
  }

  const clampedProgress = clamp(progress, 0, 1);
  const scaledIndex = clampedProgress * (path.length - 1);
  const lowerIndex = Math.floor(scaledIndex);
  const upperIndex = Math.min(path.length - 1, lowerIndex + 1);
  const mix = scaledIndex - lowerIndex;
  const start = path[lowerIndex];
  const end = path[upperIndex];

  return {
    x: start.x + (end.x - start.x) * mix,
    y: start.y + (end.y - start.y) * mix,
    z: start.z + (end.z - start.z) * mix,
  };
}

export function createControlFlightState(mission: MissionConfig, plane: PlaneParameters, guidePath: FlightSample[]): ControlFlightState {
  const safeGuidePath =
    guidePath.length >= 2
      ? guidePath
      : [
          { x: 0, y: 1.45, z: 0 },
          { x: mission.targetDistance / 4.4, y: 3.6, z: 0 },
          { x: mission.targetDistance / 2.2, y: 0.3, z: 0 },
        ];
  const startPoint = safeGuidePath[0];
  const guideSpeed = clamp(0.16 + plane.throwPower * 0.0012 + plane.wingArea * 0.0003, 0.18, 0.28);

  return {
    elapsed: 0,
    position: startPoint,
    guidePath: safeGuidePath,
    guideProgress: 0,
    guideSpeed,
    lateralOffset: 0,
    verticalOffset: 0,
    lateralVelocity: 0,
    verticalVelocity: 0,
    boostVelocity: 0,
    energy: 100,
    boostsLeft: 3,
    actionsUsed: 0,
    actionCooldown: 0,
    points: [startPoint],
    completed: false,
  };
}

export function stepControlFlight(
  current: ControlFlightState,
  mission: MissionConfig,
  plane: PlaneParameters,
  input: FlightControlInput,
  deltaSeconds: number,
): ControlFlightState {
  if (current.completed) {
    return current;
  }

  let guideProgress = current.guideProgress;
  let lateralOffset = current.lateralOffset;
  let verticalOffset = current.verticalOffset;
  let lateralVelocity = current.lateralVelocity;
  let verticalVelocity = current.verticalVelocity;
  let boostVelocity = current.boostVelocity;
  let energy = current.energy;
  let boostsLeft = current.boostsLeft;
  let actionsUsed = current.actionsUsed;
  let actionCooldown = Math.max(0, current.actionCooldown - deltaSeconds);

  const frameScale = deltaSeconds * 60;
  const windDrift = clamp(mission.windStrength * 0.0042 - plane.lateralTrim * 0.0075, -0.085, 0.085);
  const maxAltitudeOffset = 1.45;

  if ((input.left || input.right || input.up) && energy > 0) {
    if (actionCooldown <= 0) {
      actionsUsed += 1;
      actionCooldown = 0.16;
    }

    if (input.left) {
      lateralVelocity -= 0.085 * frameScale;
      energy = Math.max(0, energy - 8 * deltaSeconds);
    }
    if (input.right) {
      lateralVelocity += 0.085 * frameScale;
      energy = Math.max(0, energy - 8 * deltaSeconds);
    }
    if (input.up && verticalOffset < maxAltitudeOffset) {
      verticalVelocity += 0.065 * frameScale;
      energy = Math.max(0, energy - 10 * deltaSeconds);
    }
  }

  if (input.boost && boostsLeft > 0) {
    boostsLeft -= 1;
    actionsUsed += 1;
    boostVelocity += 0.05;
  }

  guideProgress = clamp(guideProgress + (current.guideSpeed + boostVelocity) * deltaSeconds, 0, 1);
  boostVelocity = Math.max(0, boostVelocity - deltaSeconds * 0.09);

  lateralVelocity += windDrift * frameScale;
  lateralVelocity = clamp(lateralVelocity * 0.9, -0.65, 0.65);
  lateralOffset = clamp(lateralOffset + lateralVelocity * deltaSeconds, -2.6, 2.6);

  verticalVelocity -= clamp(0.03 - plane.wingArea * 0.00015, 0.014, 0.026) * frameScale;
  verticalVelocity = clamp(verticalVelocity * 0.88, -0.55, 0.42);
  verticalOffset = clamp(verticalOffset + verticalVelocity * deltaSeconds, -0.95, maxAltitudeOffset);

  const basePoint = sampleGuidePath(current.guidePath, guideProgress);
  const x = basePoint.x;
  const y = basePoint.y + verticalOffset;
  const z = basePoint.z + lateralOffset;
  const elapsed = current.elapsed + deltaSeconds;
  const completed = guideProgress >= 1 || y <= 0.35 || elapsed >= 7.5;
  const safeY = completed ? Math.max(0.3, y) : y;
  const nextPoint = {
    x,
    y: safeY,
    z,
  };

  return {
    elapsed,
    position: nextPoint,
    guidePath: current.guidePath,
    guideProgress,
    guideSpeed: current.guideSpeed,
    lateralOffset,
    verticalOffset,
    lateralVelocity,
    verticalVelocity,
    boostVelocity,
    energy,
    boostsLeft,
    actionsUsed,
    actionCooldown,
    points: [...current.points, nextPoint],
    completed,
  };
}

interface FinalizeExtras {
  mode: GameMode;
  ringsCleared?: number;
  obstaclesAvoided?: number;
  challengeBonus?: number;
}

export function finalizeControlFlightResult(
  mission: MissionConfig,
  state: ControlFlightState,
  extras: FinalizeExtras,
): SimulationResult {
  const flightDistance = Number((state.position.x * 2.2).toFixed(1));
  const driftOffset = Number((state.position.z * 2.8).toFixed(1));
  const airtime = Number(Math.max(1.8, Math.min(9.5, state.elapsed)).toFixed(1));
  const distanceOffset = Number((flightDistance - mission.targetDistance).toFixed(1));
  const driftDirection = Math.abs(driftOffset) <= 1.2 ? "center" : driftOffset > 0 ? "right" : "left";
  const stabilityScore = Number(
    clamp(88 - state.actionsUsed * 5 - Math.abs(driftOffset) * 1.5 + state.energy * 0.12, 40, 98).toFixed(1),
  );
  const accuracyScore = Number(
    clamp(100 - Math.abs(distanceOffset) * 2.3 - Math.abs(driftOffset) * 2.8, 0, 100).toFixed(1),
  );
  const heightScore = Number(clamp(55 + airtime * 4.2, 45, 96).toFixed(1));
  const targetHit = Math.abs(distanceOffset) <= 5 && Math.abs(driftOffset) <= mission.targetRadius;
  const controlScore = Math.round(
    clamp(72 + state.energy * 0.18 + state.boostsLeft * 3 - state.actionsUsed * 2, 20, 100),
  );
  const challengeBonus = extras.challengeBonus ?? 0;
  const baseScore = clamp(accuracyScore * 0.42 + stabilityScore * 0.18 + heightScore * 0.08 + controlScore * 0.32, 0, 100);
  const score = Math.round(clamp(baseScore + challengeBonus, 0, 100));
  const stars = score >= 90 ? 5 : score >= 80 ? 4 : score >= 68 ? 3 : score >= 55 ? 2 : 1;
  const success = targetHit && stabilityScore >= 50;
  const ringsCleared = extras.ringsCleared ?? 0;
  const obstaclesAvoided = extras.obstaclesAvoided ?? 0;

  const highlights = [
    success ? "成功稳定完成空投" : "本轮飞行仍未完全命中目标",
    `飞行过程中共执行 ${state.actionsUsed} 次操控动作`,
    extras.mode === "challenge" ? `挑战路线完成 ${ringsCleared} 次穿环` : `剩余操控能量 ${Math.round(state.energy)}`,
  ];

  const recommendations = [
    driftDirection === "center"
      ? "当前横向修正节奏已经接近可用，可以重点压缩距离误差。"
      : `飞行过程中仍偏向目标${driftDirection === "right" ? "右侧" : "左侧"}，需要更早做侧向修正。`,
    state.energy < 35
      ? "本轮能量消耗偏快，建议减少连续修正，优先用短促操作而不是长按。"
      : "当前能量控制较稳，可以继续优化按键时机来换更高评分。",
  ];

  if (extras.mode === "challenge") {
    recommendations.push(
      ringsCleared === 0
        ? "挑战模式下先对准第一个光环，再考虑终点命中。"
        : "你已经能穿过部分光环，下一轮可以把避障路径再提前规划。 ",
    );
  }

  return {
    mode: extras.mode,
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
    labels: [],
    highlights,
    recommendations,
    summary: success
      ? extras.mode === "challenge"
        ? "挑战成功，你在穿环与避障压力下仍完成了目标投送。"
        : "实时操控成功，你通过空中修正把纸飞机稳定送进了目标区。"
      : extras.mode === "challenge"
        ? "挑战未完成，当前主要问题是路径规划和终点命中还没有同时兼顾。"
        : "实时操控未完成，当前主要问题是修正时机和落点距离还不够稳定。",
    controlScore,
    controlActionsUsed: state.actionsUsed,
    ringsCleared,
    obstaclesAvoided,
    challengeBonus,
    energyLeft: Math.round(state.energy),
  };
}
