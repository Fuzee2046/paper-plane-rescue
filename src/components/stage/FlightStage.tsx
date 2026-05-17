"use client";

import { memo } from "react";
import { Vector3 } from "three";
import { SceneCanvas } from "@/src/components/stage/SceneCanvas";
import type { MissionEvent } from "@/src/types/event";
import type { MissionConfig } from "@/src/types/mission";
import type { PlaneParameters } from "@/src/types/plane";
import type { SimulationResult } from "@/src/types/simulation";

interface FlightStageProps {
  mission: MissionConfig;
  event: MissionEvent;
  plane: PlaneParameters;
  result: SimulationResult | null;
  previewResult: SimulationResult;
  points: Vector3[];
  launchId: number;
}

export const FlightStage = memo(function FlightStage({
  mission,
  event,
  plane,
  result,
  previewResult,
  points,
  launchId,
}: FlightStageProps) {
  return (
    <section className="stage-shell">
      <div className="stage-canvas">
        <SceneCanvas
          mission={mission}
          plane={plane}
          result={result}
          previewResult={previewResult}
          points={points}
          launchId={launchId}
        />
      </div>

      <div className="stage-overlay">
        <div className="stage-title-card">
          <p className="panel-kicker">3D 飞行舞台</p>
          <h2>海岛医疗投送模拟</h2>
          <p>保持抗风稳定，穿越海风走廊，把药包送进红十字目标圈。</p>
        </div>
      </div>

      <div className="stage-hud stage-hud-floating">
        <span>风向持续右推</span>
        <span>{event.title}</span>
        <span>{result ? `综合评分 ${result.score}` : "等待发射"}</span>
        <span>
          预测落点 {previewResult.driftDirection === "center" ? "接近中心" : `偏${previewResult.driftDirection === "right" ? "右" : "左"}`}
        </span>
      </div>
    </section>
  );
});
