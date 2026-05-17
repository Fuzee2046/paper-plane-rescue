"use client";

import { memo } from "react";
import { Vector3 } from "three";
import type { ChallengeLayout } from "@/src/data/challenge-layouts";
import { SceneCanvas } from "@/src/components/stage/SceneCanvas";
import type { KeyboardFlightState } from "@/src/hooks/useKeyboardFlightControls";
import type { MissionEvent } from "@/src/types/event";
import type { GameMode } from "@/src/types/game-mode";
import type { MissionConfig } from "@/src/types/mission";
import type { PlaneParameters } from "@/src/types/plane";
import type { SimulationResult } from "@/src/types/simulation";

interface FlightStageProps {
  mode: GameMode;
  mission: MissionConfig;
  event: MissionEvent;
  plane: PlaneParameters;
  result: SimulationResult | null;
  previewResult: SimulationResult;
  points: Vector3[];
  launchId: number;
  livePosition?: Vector3 | null;
  keyboardState: KeyboardFlightState;
  challengeLayout?: ChallengeLayout | null;
  clearedRingIds?: string[];
  hitObstacleIds?: string[];
  controlStatusText?: string;
}

export const FlightStage = memo(function FlightStage({
  mode,
  mission,
  event,
  plane,
  result,
  previewResult,
  points,
  launchId,
  livePosition,
  keyboardState,
  challengeLayout,
  clearedRingIds,
  hitObstacleIds,
  controlStatusText,
}: FlightStageProps) {
  return (
    <section className="stage-shell">
      <div className="stage-canvas">
        <SceneCanvas
          mode={mode}
          mission={mission}
          plane={plane}
          result={result}
          previewResult={previewResult}
          points={points}
          launchId={launchId}
          livePosition={livePosition}
          keyboardState={keyboardState}
          challengeLayout={challengeLayout}
          clearedRingIds={clearedRingIds}
          hitObstacleIds={hitObstacleIds}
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
        <span>
          {mode === "classic" ? "教学调参" : mode === "control" ? "实时操控" : "极限挑战"}
        </span>
        <span>风向持续右推</span>
        <span>{event.title}</span>
        <span>{result ? `综合评分 ${result.score}` : "等待发射"}</span>
        <span>
          预测落点 {previewResult.driftDirection === "center" ? "接近中心" : `偏${previewResult.driftDirection === "right" ? "右" : "左"}`}
        </span>
        {controlStatusText ? <span>{controlStatusText}</span> : null}
      </div>
    </section>
  );
});
