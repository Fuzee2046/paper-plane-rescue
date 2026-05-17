import { memo } from "react";
import { getGameModeConfig } from "@/src/data/game-modes";
import type { MissionEvent } from "@/src/types/event";
import type { GameMode } from "@/src/types/game-mode";
import type { MissionConfig } from "@/src/types/mission";

interface MissionCardProps {
  mode: GameMode;
  mission: MissionConfig;
  event: MissionEvent;
  missionIndex: number;
  totalMissions: number;
  timeLeft: number;
  timedOut: boolean;
  onRetry: () => void;
}

function formatTimeLabel(seconds: number) {
  const safeSeconds = Math.max(0, seconds);
  const minutes = Math.floor(safeSeconds / 60);
  const remainSeconds = safeSeconds % 60;
  return `${minutes}:${String(remainSeconds).padStart(2, "0")}`;
}

export const MissionCard = memo(function MissionCard({
  mode,
  mission,
  event,
  missionIndex,
  totalMissions,
  timeLeft,
  timedOut,
  onRetry,
}: MissionCardProps) {
  const modeConfig = getGameModeConfig(mode);

  return (
    <section className="panel">
      <div className="panel-header">
        <p className="panel-kicker">当前任务</p>
        <h2>{mission.title}</h2>
        <div className="mission-meta-row">
          <span className="mission-meta-chip">
            第 {missionIndex + 1} 关 / 共 {totalMissions} 关
          </span>
          <span className="mission-meta-chip mission-meta-chip-accent">{mission.difficulty}</span>
        </div>
      </div>

      <p className="panel-copy">{mission.briefing}</p>

      <div className={`mission-mode-card mission-mode-${modeConfig.tone}`}>
        <strong>{modeConfig.title}</strong>
        <p>{modeConfig.summary}</p>
        <small>{modeConfig.actionHint}</small>
      </div>

      <div className={`mission-event-card mission-event-${event.tone}`}>
        <div className="mission-event-header">
          <span className="mission-event-badge">{event.badge}</span>
          <strong>{event.title}</strong>
        </div>
        <p>{event.description}</p>
        <small>{event.effectSummary}</small>
      </div>

      <div className={`mission-timer-card ${timedOut ? "danger" : ""}`}>
        <div>
          <span>任务倒计时</span>
          <strong>{formatTimeLabel(timeLeft)}</strong>
        </div>
        <p>{timedOut ? "本关已超时，请重置参数后重新挑战。" : "请在规定时间内完成投送，后续关卡会逐步提高难度。"}</p>
        {timedOut ? (
          <button type="button" className="secondary-button mission-retry-button" onClick={onRetry}>
            重新挑战本关
          </button>
        ) : null}
      </div>

      <div className="metric-grid">
        <div className="metric-card">
          <span>目标距离</span>
          <strong>{mission.targetDistance} 米</strong>
        </div>
        <div className="metric-card">
          <span>风力环境</span>
          <strong>{mission.windLabel}</strong>
        </div>
        <div className="metric-card">
          <span>着陆圈半径</span>
          <strong>{mission.targetRadius} 米</strong>
        </div>
        <div className="metric-card">
          <span>推荐模板</span>
          <strong>{mission.recommendedPreset}</strong>
        </div>
        <div className="metric-card">
          <span>任务时限</span>
          <strong>{mission.durationSeconds} 秒</strong>
        </div>
      </div>

      <div className="detail-block">
        <h3>任务目标</h3>
        <p>{modeConfig.objectiveLabel} · {mission.objective}</p>
      </div>

      <div className="detail-block">
        <h3>环境提示</h3>
        <p>{mission.obstacle}</p>
      </div>
    </section>
  );
});
