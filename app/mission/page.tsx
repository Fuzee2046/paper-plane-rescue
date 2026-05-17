"use client";

import Link from "next/link";
import { useCallback, useDeferredValue, useEffect, useMemo, useState } from "react";
import { Vector3 } from "three";
import { CoachCard } from "@/src/components/coach/CoachCard";
import { PlaneConfigurator } from "@/src/components/controls/PlaneConfigurator";
import { MissionCard } from "@/src/components/mission/MissionCard";
import { CampaignSummaryPanel } from "@/src/components/result/CampaignSummaryPanel";
import { DebriefPanel } from "@/src/components/result/DebriefPanel";
import { ResultPanel } from "@/src/components/result/ResultPanel";
import { FlightStage } from "@/src/components/stage/FlightStage";
import { pickMissionEvent } from "@/src/data/events";
import { missions } from "@/src/data/missions";
import { planePresets } from "@/src/data/plane-presets";
import { buildAwards, buildCampaignHeadline, mergeAwards } from "@/src/lib/awards";
import { buildCalibrationHint } from "@/src/lib/calibration";
import { simulateFlight } from "@/src/lib/simulation";
import { buildTrajectoryPoints } from "@/src/lib/trajectory";
import type { AiCoachResponse } from "@/src/types/ai-coach";
import type { Award } from "@/src/types/award";
import type { MissionEvent } from "@/src/types/event";
import type { MissionConfig } from "@/src/types/mission";
import type { PlaneParameters } from "@/src/types/plane";
import type { CampaignRecord, CampaignSummary, SimulationResult } from "@/src/types/simulation";

function getPresetForMission(mission: MissionConfig) {
  return planePresets.find((preset) => preset.id === mission.recommendedPreset) ?? planePresets[0];
}

function formatTimeLabel(seconds: number) {
  const safeSeconds = Math.max(0, seconds);
  const minutes = Math.floor(safeSeconds / 60);
  const remainSeconds = safeSeconds % 60;
  return `${minutes}:${String(remainSeconds).padStart(2, "0")}`;
}

function buildCampaignSummary(records: CampaignRecord[]): CampaignSummary {
  const totalScore = records.reduce((sum, record) => sum + record.score, 0);
  const totalStars = records.reduce((sum, record) => sum + record.stars, 0);
  const successCount = records.filter((record) => record.success).length;
  const bestRecord = records.reduce((best, current) => (current.score > best.score ? current : best), records[0]);
  const averageDriftOffset =
    records.length > 0
      ? Number((records.reduce((sum, record) => sum + Math.abs(record.driftOffset), 0) / records.length).toFixed(1))
      : 0;
  const totalTimeLeft = records.reduce((sum, record) => sum + record.timeLeft, 0);

  const summary: CampaignSummary = {
    totalScore,
    totalStars,
    successCount,
    bestMissionTitle: bestRecord?.missionTitle ?? "暂无数据",
    averageDriftOffset,
    totalTimeLeft,
    headline: "",
    records,
  };

  return {
    ...summary,
    headline: buildCampaignHeadline(summary),
  };
}

export default function MissionPage() {
  const [missionIndex, setMissionIndex] = useState(0);
  const mission = missions[missionIndex];
  const defaultPreset = getPresetForMission(mission);
  const [missionEvent, setMissionEvent] = useState<MissionEvent>(() => pickMissionEvent());
  const [selectedPresetId, setSelectedPresetId] = useState(defaultPreset.id);
  const [plane, setPlane] = useState<PlaneParameters>(defaultPreset.values);
  const [launchedPlane, setLaunchedPlane] = useState<PlaneParameters | null>(null);
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [latestAwards, setLatestAwards] = useState<Award[]>([]);
  const [unlockedAwards, setUnlockedAwards] = useState<Award[]>([]);
  const [, setMissionRecords] = useState<CampaignRecord[]>([]);
  const [campaignSummary, setCampaignSummary] = useState<CampaignSummary | null>(null);
  const [aiCoach, setAiCoach] = useState<AiCoachResponse | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [launchId, setLaunchId] = useState(0);
  const [trajectoryPoints, setTrajectoryPoints] = useState<Vector3[]>([]);
  const [launchHistory, setLaunchHistory] = useState<SimulationResult[]>([]);
  const [timeLeft, setTimeLeft] = useState(mission.durationSeconds);
  const deferredPlane = useDeferredValue(plane);
  const previewResult = useMemo(() => simulateFlight(mission, deferredPlane, missionEvent), [mission, deferredPlane, missionEvent]);
  const calibrationHint = useMemo(
    () => buildCalibrationHint(mission, deferredPlane, previewResult, launchHistory),
    [mission, deferredPlane, previewResult, launchHistory],
  );
  const timedOut = timeLeft <= 0 && !result?.success;
  const hasNextMission = missionIndex < missions.length - 1;

  useEffect(() => {
    if (result?.success || timeLeft <= 0) {
      return;
    }

    const timer = window.setInterval(() => {
      setTimeLeft((current) => Math.max(0, current - 1));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [result?.success, timeLeft, mission.id]);

  const handlePresetSelect = useCallback((presetId: string) => {
    const preset = planePresets.find((item) => item.id === presetId);
    if (!preset) {
      return;
    }

    setSelectedPresetId(preset.id);
    setPlane({ ...preset.values });
  }, []);

  const requestAiCoach = useCallback(async (nextMission: MissionConfig, nextPlane: PlaneParameters, nextResult: SimulationResult) => {
    setAiLoading(true);
    setAiError(null);

    try {
      const response = await fetch("/api/ai-coach", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          mission: nextMission,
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

  const handleLaunch = useCallback(() => {
    if (timedOut) {
      return;
    }

    const nextResult = previewResult;
    const nextPoints = buildTrajectoryPoints(mission, nextResult);
    const nextPlane = { ...plane };
    const nextAwards = buildAwards({
      result: nextResult,
      timeLeft,
    });

    setResult(nextResult);
    setLaunchedPlane(nextPlane);
    setLatestAwards(nextAwards);
    setUnlockedAwards((current) => mergeAwards(current, nextAwards));
    setAiCoach(null);
    setAiError(null);
    setTrajectoryPoints(nextPoints);
    setLaunchHistory((current) => [...current.slice(-5), nextResult]);
    setLaunchId((current) => current + 1);

    if (nextResult.success) {
      const nextRecord: CampaignRecord = {
        missionId: mission.id,
        missionTitle: mission.title,
        eventTitle: missionEvent.title,
        score: nextResult.score,
        stars: nextResult.stars,
        success: true,
        driftOffset: nextResult.driftOffset,
        timeLeft,
      };

      setMissionRecords((current) => {
        const filtered = current.filter((record) => record.missionId !== mission.id);
        const updated = [...filtered, nextRecord];
        if (!hasNextMission) {
          setCampaignSummary(buildCampaignSummary(updated));
        }
        return updated;
      });
    }

    void requestAiCoach(mission, nextPlane, nextResult);
  }, [hasNextMission, mission, missionEvent.title, plane, previewResult, requestAiCoach, timeLeft, timedOut]);

  const handleNextMission = useCallback(() => {
    if (!hasNextMission) {
      return;
    }

    const nextMissionIndex = missionIndex + 1;
    const nextMission = missions[nextMissionIndex];
    const nextPreset = getPresetForMission(nextMission);

    setMissionIndex(nextMissionIndex);
    setMissionEvent(pickMissionEvent());
    setSelectedPresetId(nextPreset.id);
    setPlane({ ...nextPreset.values });
    setLaunchedPlane(null);
    setResult(null);
    setLatestAwards([]);
    setAiCoach(null);
    setAiError(null);
    setAiLoading(false);
    setTrajectoryPoints([]);
    setLaunchHistory([]);
    setLaunchId((current) => current + 1);
    setTimeLeft(nextMission.durationSeconds);
  }, [hasNextMission, missionIndex]);

  const handleRetryMission = useCallback(() => {
    const retryPreset = getPresetForMission(mission);

    setMissionEvent(pickMissionEvent());
    setSelectedPresetId(retryPreset.id);
    setPlane({ ...retryPreset.values });
    setLaunchedPlane(null);
    setResult(null);
    setLatestAwards([]);
    setAiCoach(null);
    setAiError(null);
    setAiLoading(false);
    setTrajectoryPoints([]);
    setLaunchHistory([]);
    setLaunchId((current) => current + 1);
    setTimeLeft(mission.durationSeconds);
  }, [mission]);

  const handleRestartCampaign = useCallback(() => {
    const firstMission = missions[0];
    const firstPreset = getPresetForMission(firstMission);

    setMissionIndex(0);
    setMissionEvent(pickMissionEvent());
    setSelectedPresetId(firstPreset.id);
    setPlane({ ...firstPreset.values });
    setLaunchedPlane(null);
    setResult(null);
    setLatestAwards([]);
    setUnlockedAwards([]);
    setMissionRecords([]);
    setCampaignSummary(null);
    setAiCoach(null);
    setAiError(null);
    setAiLoading(false);
    setTrajectoryPoints([]);
    setLaunchHistory([]);
    setLaunchId((current) => current + 1);
    setTimeLeft(firstMission.durationSeconds);
  }, []);

  const handleRefreshAiCoach = useCallback(() => {
    if (!launchedPlane || !result) {
      return;
    }

    void requestAiCoach(mission, launchedPlane, result);
  }, [launchedPlane, mission, requestAiCoach, result]);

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
            {hasNextMission ? (
              <button type="button" className="secondary-button" onClick={handleNextMission}>
                进入下一任务
              </button>
            ) : (
              <span className="mission-final-tag">全部任务完成</span>
            )}
          </div>
        ) : timedOut ? (
          <div className="mission-success-banner mission-timeout-banner floating-panel">
            <span className="mission-success-dot mission-timeout-dot" />
            <div>
              <strong>任务超时</strong>
              <p>本轮任务已超过规定时间，请重新部署纸飞机参数后再次挑战。</p>
            </div>
            <button type="button" className="secondary-button" onClick={handleRetryMission}>
              重新挑战本关
            </button>
          </div>
        ) : null}

        <div className="mission-stage-wrap">
          <FlightStage
            mission={mission}
            event={missionEvent}
            plane={deferredPlane}
            result={result}
            previewResult={previewResult}
            points={trajectoryPoints}
            launchId={launchId}
          />
          <div className="launch-bar floating-panel">
            <button
              type="button"
              className="primary-button large"
              onClick={handleLaunch}
              disabled={timedOut || result?.success === true || campaignSummary !== null}
            >
              {timedOut ? "任务已超时" : result?.success ? "等待下一任务" : "发射执行任务"}
            </button>
            <p>
              当前关卡 {missionIndex + 1}/{missions.length} · 倒计时 {formatTimeLabel(timeLeft)}
              {timedOut ? " · 请重新挑战本关" : " · 每次发射都会重新计算飞行结果并回放轨迹"}
            </p>
          </div>
        </div>
      </section>

      <section className="mission-dock">
        <div className="dock-grid">
          <MissionCard
            mission={mission}
            event={missionEvent}
            missionIndex={missionIndex}
            totalMissions={missions.length}
            timeLeft={timeLeft}
            timedOut={timedOut}
            onRetry={handleRetryMission}
          />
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
            onRefresh={handleRefreshAiCoach}
          />
          <ResultPanel result={result} mission={mission} timedOut={timedOut} awards={latestAwards} />
          <DebriefPanel result={result} />
        </div>
      </section>

      {campaignSummary ? (
        <CampaignSummaryPanel summary={campaignSummary} awards={unlockedAwards} onRestart={handleRestartCampaign} />
      ) : null}
    </main>
  );
}
