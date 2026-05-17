import { Vector3 } from "three";
import type { MissionConfig } from "@/src/types/mission";
import type { FlightSample } from "@/src/lib/control-flight";
import type { SimulationResult } from "@/src/types/simulation";

const TARGET_PLATFORM_TOP_Y = 2.95;
const ISLAND_TOP_Y = 1.95;

function getLandingSurfaceHeight(
  endX: number,
  driftZ: number,
  targetX: number,
  targetZ: number,
  result: SimulationResult,
) {
  const distanceToTarget = Math.hypot(endX - targetX, driftZ - targetZ);

  if (result.targetHit || distanceToTarget <= 1.75) {
    return TARGET_PLATFORM_TOP_Y;
  }

  if (distanceToTarget <= 3.8) {
    return ISLAND_TOP_Y;
  }

  return 0.3;
}

export function buildTrajectoryPoints(
  mission: MissionConfig,
  result: SimulationResult,
): Vector3[] {
  const targetX = mission.targetDistance / 2.2;
  const endX = result.flightDistance / 2.2;
  const driftZ = result.driftOffset / 2.8;
  const archHeight = Math.max(4, result.airtime * 1.45);
  const wobbleStrength = Math.max(0.15, (100 - result.stabilityScore) / 180);
  const landingY = getLandingSurfaceHeight(endX, driftZ, targetX, 0, result);

  const points: Vector3[] = [];
  const totalSteps = 28;

  for (let step = 0; step <= totalSteps; step += 1) {
    const t = step / totalSteps;
    const x = endX * t;
    const y = Math.sin(Math.PI * t) * archHeight + (1 - t) * 1.4 + landingY * Math.pow(t, 3.2);
    const z = driftZ * t + Math.sin(t * Math.PI * 4) * wobbleStrength;

    points.push(new Vector3(x, Math.max(0.3, y), z));
  }

  const lastPoint = points[points.length - 1];
  if (lastPoint.x < targetX && result.success) {
    lastPoint.x = targetX;
  }
  lastPoint.y = landingY;

  return points;
}

export function buildRealtimeTrajectoryPoints(samples: FlightSample[]): Vector3[] {
  return samples.map((sample) => new Vector3(sample.x, sample.y, sample.z));
}
