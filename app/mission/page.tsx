"use client";

import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { Vector3 } from "three";
import { CoachCard } from "@/src/components/coach/CoachCard";
import { PlaneConfigurator } from "@/src/components/controls/PlaneConfigurator";
import { MissionCard } from "@/src/components/mission/MissionCard";
import { DebriefPanel } from "@/src/components/result/DebriefPanel";
import { ResultPanel } from "@/src/components/result/ResultPanel";
import { FlightStage } from "@/src/components/stage/FlightStage";
import { missions } from "@/src/data/missions";
import { planePresets } from "@/src/data/plane-presets";
import { buildCalibrationHint } from "@/src/lib/calibration";
import { simulateFlight } from "@/src/lib/simulation";
import { buildTrajectoryPoints } from "@/src/lib/trajectory";
import type { AiCoachResponse } from "@/src/types/ai-coach";
import type { PlaneParameters } from "@/src/types/plane";
import type { SimulationResult } from "@/src/types/simulation";

const mission = missions[0];
const defaultPreset = planePresets.find((preset) => preset.id === "anti-wind") ?? planePresets[0];

export default function MissionPage() {
  const [selectedPresetId, setSelectedPresetId] = useState(defaultPreset.id);
  const [plane, setPlane] = useState<PlaneParameters>(defaultPreset.values);
  const [launchedPlane, setLaunchedPlane] = useState<PlaneParameters | null>(null);
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [aiCoach, setAiCoach] = useState<AiCoachResponse | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [launchId, setLaunchId] = useState(0);
  const [trajectoryPoints, setTrajectoryPoints] = useState<Vector3[]>([]);
  const [launchHistory, setLaunchHistory] = useState<SimulationResult[]>([]);
  const previewResult = useMemo(() => simulateFlight(mission, plane), [plane]);
  const calibrationHint = useMemo(
    () => buildCalibrationHint(mission, plane, previewResult, launchHistory),
    [plane, previewResult, launchHistory],
  );

  const handlePresetSelect = (presetId: string) => {
    const preset = planePresets.find((item) => item.id === presetId);
    if (!preset) {
      return;
    }

    setSelectedPresetId(preset.id);
    setPlane({ ...preset.values });
  };

  const requestAiCoach = useCallback(async (nextPlane: PlaneParameters, nextResult: SimulationResult) => {
    setAiLoading(true);
    setAiError(null);

    try {
      const response = await fetch("/api/ai-coach", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          mission,
          plane: nextPlane,
          result: nextResult,
        }),
      });

      const payload = (await response.json()) as AiCoachResponse & { error?: string };

      if (!response.ok) {
        throw new Error(payload.error ?? "AI 助教暂时不可用。");
      }

      setAiCoach({
        content: payload.content,
        provider: payload.provider,
        model: payload.model,
      });
    } catch (error) {
      setAiCoach(null);
      setAiError(error instanceof Error ? error.message : "AI 助教暂时不可用。");
    } finally {
      setAiLoading(false);
    }
  }, []);

  const handleLaunch = () => {
    const nextResult = previewResult;
    const nextPoints = buildTrajectoryPoints(mission, nextResult);
    const nextPlane = { ...plane };

    setResult(nextResult);
    setLaunchedPlane(nextPlane);
    setAiCoach(null);
    setAiError(null);
    setTrajectoryPoints(nextPoints);
    setLaunchHistory((current) => [...current.slice(-5), nextResult]);
    setLaunchId((current) => current + 1);
    void requestAiCoach(nextPlane, nextResult);
  };

  return (
    <main className="mission-shell immersive-shell">
      <section className="mission-hero">
        <header className="mission-topbar floating-panel mission-topbar-floating">
          <Link href="/" className="secondary-button compact-back-button">
            返回首页
          </Link>
        </header>

        {result?.success ? (
          <div className="mission-success-banner floating-panel">
            <span className="mission-success-dot" />
            <div>
              <strong>投送成功</strong>
              <p>
                药包已稳定落入目标台面，综合评分 {result.score}，本轮校准参数已达到可复用状态。
              </p>
            </div>
          </div>
        ) : null}

        <div className="mission-stage-wrap">
          <FlightStage
            mission={mission}
            plane={plane}
            result={result}
            previewResult={previewResult}
            points={trajectoryPoints}
            launchId={launchId}
          />
          <div className="launch-bar floating-panel">
            <button type="button" className="primary-button large" onClick={handleLaunch}>
              发射执行任务
            </button>
            <p>每次发射都会重新计算飞行结果，并在 3D 场景中回放本轮轨迹。</p>
          </div>
        </div>
      </section>

      <section className="mission-dock">
        <div className="dock-grid">
          <MissionCard mission={mission} />
          <PlaneConfigurator
            mission={mission}
            value={plane}
            presets={planePresets}
            selectedPresetId={selectedPresetId}
            previewResult={previewResult}
            calibrationHint={calibrationHint}
            onPresetSelect={handlePresetSelect}
            onChange={setPlane}
          />
          <CoachCard
            plane={launchedPlane}
            result={result}
            analysis={aiCoach}
            loading={aiLoading}
            error={aiError}
            onRefresh={() => {
              if (!launchedPlane || !result) {
                return;
              }

              void requestAiCoach(launchedPlane, result);
            }}
          />
          <ResultPanel result={result} />
          <DebriefPanel result={result} />
        </div>
      </section>
    </main>
  );
}
