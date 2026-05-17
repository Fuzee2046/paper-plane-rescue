import { missions } from "../src/data/missions";
import type { MissionConfig } from "../src/types/mission";
import type { PlaneParameters, WingtipShape } from "../src/types/plane";
import { simulateFlight } from "../src/lib/simulation";

const baseMission = missions[0];

const scenarios: MissionConfig[] = [
  baseMission,
  {
    ...baseMission,
    id: "island-medical-drop-mid-wind",
    windStrength: 12,
    windLabel: "中风",
    briefing: "中等海风环境下的药包投送验证场景。",
  },
  {
    ...baseMission,
    id: "island-medical-drop-gust",
    windStrength: 18,
    targetRadius: 9,
    briefing: "强阵风环境下的极限投送验证场景。",
  },
];

const wingtips: WingtipShape[] = ["classic", "split", "upturned"];

function buildCandidateValues(): PlaneParameters[] {
  const candidates: PlaneParameters[] = [];

  for (const wingArea of [46, 50, 54, 58, 62, 66]) {
    for (const centerOfMass of [40, 44, 48, 52, 56]) {
      for (const foldAngle of [24, 28, 32, 36, 40]) {
        for (const throwPower of [38, 46, 54, 62, 70, 78]) {
          for (const throwAngle of [12, 16, 20, 24, 28, 32]) {
            for (const lateralTrim of [-10, -8, -6, -4, -2, 0, 2]) {
              for (const wingtipShape of wingtips) {
                candidates.push({
                  wingArea,
                  centerOfMass,
                  foldAngle,
                  throwPower,
                  throwAngle,
                  lateralTrim,
                  wingtipShape,
                });
              }
            }
          }
        }
      }
    }
  }

  return candidates;
}

function scoreCandidate(mission: MissionConfig, candidate: PlaneParameters) {
  const result = simulateFlight(mission, candidate);
  const penalty =
    Math.abs(result.distanceOffset) * 2 +
    Math.abs(result.driftOffset) * 3.4 +
    Math.max(0, 60 - result.stabilityScore) * 0.45;

  return {
    candidate,
    result,
    penalty,
  };
}

function findBestCandidate(mission: MissionConfig) {
  const candidates = buildCandidateValues();
  return candidates
    .map((candidate) => scoreCandidate(mission, candidate))
    .sort((left, right) => left.penalty - right.penalty)[0];
}

function main() {
  let hasFailure = false;

  console.log("开始验证参数调校模型...\n");

  for (const scenario of scenarios) {
    const best = findBestCandidate(scenario);
    const withinTarget =
      Math.abs(best.result.distanceOffset) <= 6 &&
      Math.abs(best.result.driftOffset) <= scenario.targetRadius &&
      best.result.stabilityScore >= 55;

    console.log(`场景：${scenario.id}`);
    console.log(`  最优评分：${best.result.score}`);
    console.log(`  距离偏差：${best.result.distanceOffset} 米`);
    console.log(`  横向偏差：${best.result.driftOffset} 米`);
    console.log(`  稳定性：${best.result.stabilityScore}`);
    console.log(`  参数：${JSON.stringify(best.candidate)}`);
    console.log(`  命中验证：${withinTarget ? "通过" : "失败"}`);
    console.log("");

    if (!withinTarget) {
      hasFailure = true;
    }
  }

  if (hasFailure) {
    console.error("存在至少一个场景未达到允许误差范围。");
    process.exit(1);
  }

  console.log("所有验证场景均达到允许误差范围。");
}

main();
