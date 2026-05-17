"use client";

import Link from "next/link";
import { useCallback, useDeferredValue, useEffect, useMemo, useState } from "react";
import { Vector3 } from "three";
import { CoachCard } from "@/src/components/coach/CoachCard";
import { PlaneConfigurator } from "@/src/components/controls/PlaneConfigurator";
import { MissionCard } from "@/src/components/mission/MissionCard";
import { ModeSwitcher } from "@/src/components/mission/ModeSwitcher";
import { CampaignSummaryPanel } from "@/src/components/result/CampaignSummaryPanel";
import { DebriefPanel } from "@/src/components/result/DebriefPanel";
import { ResultPanel } from "@/src/components/result/ResultPanel";
import { FlightStage } from "@/src/components/stage/FlightStage";
import { getChallengeLayout } from "@/src/data/challenge-layouts";
import { pickMissionEvent } from "@/src/data/events";
import { missions } from "@/src/data/missions";
import { planePresets } from "@/src/data/plane-presets";
import { buildAwards, buildCampaignHeadline, mergeAwards } from "@/src/lib/awards";
import { buildCalibrationHint } from "@/src/lib/calibration";
import { simulateFlight } from "@/src/lib/simulation";
import { buildTrajectoryPoints } from "@/src/lib/trajectory";
import { useKeyboardFlightControls } from "@/src/hooks/useKeyboardFlightControls";
import type { AiCoachResponse } from "@/src/types/ai-coach";
import type { Award } from "@/src/types/award";
import type { MissionEvent } from "@/src/types/event";
import type { GameMode } from "@/src/types/game-mode";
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

function distance3D(point: Vector3, target: [number, number, number]) {
  return Math.hypot(point.x - target[0], point.y - target[1], point.z - target[2]);
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function collectChallengeProgress(points: Vector3[], challengeLayout: ReturnType<typeof getChallengeLayout>) {
  const clearedRingIds = challengeLayout.rings
    .filter((ring) => points.some((point) => distance3D(point, ring.position) <= ring.radius))
    .map((ring) => ring.id);
  const hitObstacleIds = challengeLayout.obstacles
    .filter((obstacle) => points.some((point) => distance3D(point, obstacle.position) <= obstacle.radius + 0.3))
    .map((obstacle) => obstacle.id);

  return {
    clearedRingIds,
    hitObstacleIds,
  };
}

function buildArcModeResult(
  baseResult: SimulationResult,
  mode: Exclude<GameMode, "classic">,
  points: Vector3[],
  challengeLayout: ReturnType<typeof getChallengeLayout>,
): SimulationResult {
  const controlScore = Math.round(clamp(baseResult.accuracyScore * 0.56 + baseResult.stabilityScore * 0.44, 20, 100));

  if (mode === "control") {
    return {
      ...baseResult,
      mode,
      controlScore,
      controlActionsUsed: 0,
      energyLeft: 100,
      highlights: [
        baseResult.success ? "已按预设轨迹稳定完成飞行" : "已完成标准轨迹飞行，但当前落点仍未命中目标",
        "当前实时操控已暂时切回标准轨迹回放",
        `控制评分 ${controlScore}，后续可在稳定轨迹基础上再接回微操`,
      ],
      recommendations: [
        "当前优先保证飞行和轨迹稳定，后续再叠加空中微调功能。",
        baseResult.driftDirection === "center"
          ? "当前轨迹已经比较接近目标中心，可以下一步再加轻量左右修正。"
          : `当前轨迹仍偏向目标${baseResult.driftDirection === "right" ? "右侧" : "左侧"}，建议先继续优化基础参数。`,
      ],
      summary: baseResult.success
        ? "实时操控模式当前已切回稳定轨迹飞行，纸飞机成功按标准弧线完成投送。"
        : "实时操控模式当前已切回稳定轨迹飞行，但这条标准弧线还没有命中目标区。",
    };
  }

  const { clearedRingIds, hitObstacleIds } = collectChallengeProgress(points, challengeLayout);
  const challengeBonus =
    clearedRingIds.reduce((sum, ringId) => {
      const ring = challengeLayout.rings.find((item) => item.id === ringId);
      return sum + (ring?.reward ?? 0);
    }, 0) - hitObstacleIds.length * 6;
  const score = Math.round(clamp(baseResult.score + challengeBonus, 0, 100));
  const stars = score >= 90 ? 5 : score >= 80 ? 4 : score >= 68 ? 3 : score >= 55 ? 2 : 1;

  return {
    ...baseResult,
    mode,
    score,
    stars,
    controlScore,
    controlActionsUsed: 0,
    ringsCleared: clearedRingIds.length,
    obstaclesAvoided: Math.max(0, challengeLayout.obstacles.length - hitObstacleIds.length),
    challengeBonus,
    energyLeft: 100,
    highlights: [
      baseResult.success ? "已按标准挑战轨迹完成终点投送" : "已完成标准挑战轨迹飞行，但终点命中仍未达成",
      `本轮自动穿过 ${clearedRingIds.length} 个光环，命中 ${hitObstacleIds.length} 个障碍`,
      `挑战加分 ${challengeBonus >= 0 ? `+${challengeBonus}` : challengeBonus}`,
    ],
    recommendations: [
      clearedRingIds.length === 0 ? "当前标准轨迹还没有穿过光环，建议后续再微调挑战路线。" : "当前标准轨迹已经覆盖部分光环，下一步可以再叠加操作玩法。",
      hitObstacleIds.length > 0 ? "当前标准轨迹会擦碰障碍，建议后续把避障修正单独做成轻量控制。" : "当前标准轨迹避障表现正常，可以在稳定移动后再恢复操作功能。",
    ],
    summary: baseResult.success
      ? "极限挑战模式当前已切回稳定轨迹飞行，纸飞机沿标准弧线完成了挑战投送。"
      : "极限挑战模式当前已切回稳定轨迹飞行，但这条标准挑战轨迹还没有完成终点命中。",
  };
}

export default function MissionPage() {
  const [mode, setMode] = useState<GameMode>("classic");
  const [missionIndex, setMissionIndex] = useState(0);
  const mission = missions[missionIndex];
  const defaultPreset = getPresetForMission(mission);
  const challengeLayout = useMemo(() => getChallengeLayout(mission.id), [mission.id]);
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
  const [livePlanePosition, setLivePlanePosition] = useState<Vector3 | null>(null);
  const [liveFlightState, setLiveFlightState] = useState<null>(null);
  const [clearedRingIds, setClearedRingIds] = useState<string[]>([]);
  const [hitObstacleIds, setHitObstacleIds] = useState<string[]>([]);
  const [launchHistory, setLaunchHistory] = useState<SimulationResult[]>([]);
  const [timeLeft, setTimeLeft] = useState(mission.durationSeconds);
  const deferredPlane = useDeferredValue(plane);
  const previewResult = useMemo(
    () => simulateFlight(mission, deferredPlane, missionEvent, mode),
    [mission, deferredPlane, missionEvent, mode],
  );
  const calibrationHint = useMemo(
    () => buildCalibrationHint(mission, deferredPlane, previewResult, launchHistory),
    [mission, deferredPlane, previewResult, launchHistory],
  );
  const timedOut = timeLeft <= 0 && !result?.success;
  const hasNextMission = missionIndex < missions.length - 1;
  const interactivePlaybackEnabled =
    mode !== "classic" && trajectoryPoints.length >= 2 && !timedOut && campaignSummary === null;
  const { state: keyboardState } = useKeyboardFlightControls(interactivePlaybackEnabled);

  useEffect(() => {
    if (result?.success || timeLeft <= 0 || campaignSummary) {
      return;
    }

    const timer = window.setInterval(() => {
      setTimeLeft((current) => {
        const next = Math.max(0, current - 1);
        if (next === 0) {
          setLiveFlightState(null);
          setLivePlanePosition(null);
        }
        return next;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [campaignSummary, result?.success, timeLeft, mission.id]);

  const handlePresetSelect = useCallback((presetId: string) => {
    const preset = planePresets.find((item) => item.id === presetId);
    if (!preset) {
      return;
    }

    setSelectedPresetId(preset.id);
    setPlane({ ...preset.values });
  }, []);

  const requestAiCoach = useCallback(async (nextMode: GameMode, nextMission: MissionConfig, nextPlane: PlaneParameters, nextResult: SimulationResult) => {
    setAiLoading(true);
    setAiError(null);

    try {
      const response = await fetch("/api/ai-coach", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          mode: nextMode,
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

  const resetModeState = useCallback(() => {
    setResult(null);
    setLatestAwards([]);
    setAiCoach(null);
    setAiError(null);
    setAiLoading(false);
    setTrajectoryPoints([]);
    setLivePlanePosition(null);
    setLiveFlightState(null);
    setClearedRingIds([]);
    setHitObstacleIds([]);
    setLaunchId((current) => current + 1);
  }, []);

  const resolveMissionResult = useCallback(
    (nextResult: SimulationResult, nextPlane: PlaneParameters, nextPoints: Vector3[]) => {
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
      setLiveFlightState(null);
      setLivePlanePosition(null);
      setTrajectoryPoints(nextPoints);
      setLaunchHistory((current) => [...current.slice(-5), nextResult]);
      setLaunchId((current) => current + 1);

      if (nextResult.success) {
        const nextRecord: CampaignRecord = {
          missionId: mission.id,
          missionTitle: mission.title,
          eventTitle: `${mode === "challenge" ? "挑战模式" : mode === "control" ? "操控模式" : missionEvent.title}`,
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

      void requestAiCoach(mode, mission, nextPlane, nextResult);
    },
    [hasNextMission, mission, missionEvent.title, mode, requestAiCoach, timeLeft],
  );

  const handleLaunch = useCallback(() => {
    if (timedOut || campaignSummary || liveFlightState) {
      return;
    }

    const nextPlane = { ...plane };
    setResult(null);
    setLatestAwards([]);
    setLaunchedPlane(nextPlane);
    setAiCoach(null);
    setAiError(null);

    if (mode === "classic") {
      const nextResult = previewResult;
      const nextPoints = buildTrajectoryPoints(mission, nextResult);
      resolveMissionResult(nextResult, nextPlane, nextPoints);
      return;
    }

    const nextPoints = buildTrajectoryPoints(mission, previewResult);
    const nextResult = buildArcModeResult(previewResult, mode, nextPoints, challengeLayout);
    const challengeProgress =
      mode === "challenge"
        ? collectChallengeProgress(nextPoints, challengeLayout)
        : { clearedRingIds: [], hitObstacleIds: [] };

    setClearedRingIds(challengeProgress.clearedRingIds);
    setHitObstacleIds(challengeProgress.hitObstacleIds);
    resolveMissionResult(nextResult, nextPlane, nextPoints);
  }, [campaignSummary, challengeLayout, liveFlightState, mission, mode, plane, previewResult, resolveMissionResult, timedOut]);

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
    resetModeState();
    setLaunchHistory([]);
    setTimeLeft(nextMission.durationSeconds);
  }, [hasNextMission, missionIndex, resetModeState]);

  const handleRetryMission = useCallback(() => {
    const retryPreset = getPresetForMission(mission);

    setMissionEvent(pickMissionEvent());
    setSelectedPresetId(retryPreset.id);
    setPlane({ ...retryPreset.values });
    setLaunchedPlane(null);
    resetModeState();
    setLaunchHistory([]);
    setTimeLeft(mission.durationSeconds);
  }, [mission, resetModeState]);

  const handleRestartCampaign = useCallback(() => {
    const firstMission = missions[0];
    const firstPreset = getPresetForMission(firstMission);

    setMissionIndex(0);
    setMode("classic");
    setMissionEvent(pickMissionEvent());
    setSelectedPresetId(firstPreset.id);
    setPlane({ ...firstPreset.values });
    setLaunchedPlane(null);
    setUnlockedAwards([]);
    setMissionRecords([]);
    setCampaignSummary(null);
    resetModeState();
    setLaunchHistory([]);
    setTimeLeft(firstMission.durationSeconds);
  }, [resetModeState]);

  const handleModeChange = useCallback(
    (nextMode: GameMode) => {
      if (nextMode === mode) {
        return;
      }

      setMode(nextMode);
      resetModeState();
    },
    [mode, resetModeState],
  );

  const handleRefreshAiCoach = useCallback(() => {
    if (!launchedPlane || !result) {
      return;
    }

    void requestAiCoach(result.mode, mission, launchedPlane, result);
  }, [launchedPlane, mission, requestAiCoach, result]);

  const controlStatusText = useMemo(() => {
    if (mode === "classic") {
      return "当前为参数教学模式";
    }
    if (mode === "control") {
      return "当前按标准弧线轨迹飞行，可用 W 轻微上抬加速，A / D 轻微左右修正";
    }

    return result
      ? `本轮标准挑战轨迹已穿环 ${result.ringsCleared ?? 0} 个 · 避障成功 ${result.obstaclesAvoided ?? 0} 次，可用 W / A / D 做轻微修正`
      : "当前按标准挑战轨迹飞行，可用 W 轻微上抬加速，A / D 轻微左右修正";
  }, [mode, result]);

  return (
    <main className="mission-shell immersive-shell">
      <section className="mission-hero">
        <header className="mission-topbar floating-panel mission-topbar-floating">
          <Link href="/" className="secondary-button compact-back-button">
            返回首页
          </Link>
        </header>

        <ModeSwitcher currentMode={mode} onChange={handleModeChange} />

        {result?.success ? (
          <div className="mission-success-banner floating-panel">
            <span className="mission-success-dot" />
            <div>
              <strong>{mode === "classic" ? "投送成功" : mode === "control" ? "操控成功" : "挑战成功"}</strong>
              <p>
                {mode === "classic"
                  ? `药包已稳定落入目标台面，综合评分 ${result.score}，本轮校准参数已达到可复用状态。`
                  : mode === "control"
                    ? `你通过空中修正完成了精准投送，综合评分 ${result.score}，控制评分 ${result.controlScore ?? "--"}。`
                    : `你在穿环和避障压力下完成了终点投送，综合评分 ${result.score}，挑战加分 ${result.challengeBonus ?? 0}。`}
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
        ) : result && !timedOut ? (
          <div className="mission-success-banner mission-failure-banner floating-panel">
            <span className="mission-success-dot mission-failure-dot" />
            <div>
              <strong>{mode === "classic" ? "本轮投送失败" : mode === "control" ? "本轮操控失误" : "本轮挑战失败"}</strong>
              <p>
                {mode === "classic"
                  ? "当前参数组合还未命中目标区，可以重新部署参数后立即再试一轮。"
                  : mode === "control"
                    ? "飞机已经落地但未命中目标，可以立即重新起飞，再次尝试空中修正。"
                    : "挑战路线本轮未完成，可以立刻重新开始，再冲一次穿环和避障节奏。"}
              </p>
            </div>
            <button type="button" className="secondary-button" onClick={handleLaunch}>
              立即重新开始
            </button>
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
            mode={mode}
            mission={mission}
            event={missionEvent}
            plane={deferredPlane}
            result={result}
            previewResult={previewResult}
            points={trajectoryPoints}
            launchId={launchId}
            livePosition={livePlanePosition}
            keyboardState={keyboardState}
            challengeLayout={mode === "challenge" ? challengeLayout : null}
            clearedRingIds={clearedRingIds}
            hitObstacleIds={hitObstacleIds}
            controlStatusText={controlStatusText}
          />
          <div className="launch-bar floating-panel">
            <button
              type="button"
              className="primary-button large"
              onClick={handleLaunch}
              disabled={timedOut || result?.success === true || campaignSummary !== null || liveFlightState !== null}
            >
              {timedOut
                ? "任务已超时"
                : result?.success
                  ? "等待下一任务"
                  : liveFlightState
                    ? "飞行进行中"
                    : result
                      ? "重新开始本轮"
                    : mode === "classic"
                      ? "发射执行任务"
                      : mode === "control"
                        ? "起飞并进入实时操控"
                        : "开始极限挑战"}
            </button>
            <p>
              当前关卡 {missionIndex + 1}/{missions.length} · 倒计时 {formatTimeLabel(timeLeft)}
              {timedOut
                ? " · 请重新挑战本关"
                : mode === "classic"
                  ? " · 每次发射都会重新计算飞行结果并回放轨迹"
                  : mode === "control"
                    ? " · 当前按稳定轨迹飞行，可用 W / A / D 做轻微修正"
                    : " · 当前按稳定挑战轨迹飞行，可用 W / A / D 做轻微修正"}
            </p>
          </div>
        </div>
      </section>

      <section className="mission-dock">
        <div className="dock-grid">
          <MissionCard
            mode={mode}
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
