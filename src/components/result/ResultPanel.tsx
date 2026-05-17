import { memo } from "react";
import { AwardStrip } from "@/src/components/result/AwardStrip";
import type { Award } from "@/src/types/award";
import { getGameModeConfig } from "@/src/data/game-modes";
import type { MissionConfig } from "@/src/types/mission";
import type { SimulationResult } from "@/src/types/simulation";

interface ResultPanelProps {
  result: SimulationResult | null;
  mission: MissionConfig;
  timedOut: boolean;
  awards: Award[];
}

const StarRating = memo(function StarRating({ stars }: { stars: number }) {
  return (
    <div className="star-rating" aria-label={`本轮获得 ${stars} 星`}>
      {Array.from({ length: 5 }, (_, index) => {
        const active = index < stars;

        return (
          <span key={`star-${index}`} className={`star-icon ${active ? "active" : ""}`} aria-hidden="true">
            ★
          </span>
        );
      })}
    </div>
  );
});

export const ResultPanel = memo(function ResultPanel({ result, mission, timedOut, awards }: ResultPanelProps) {
  if (!result && !timedOut) {
    return (
      <section className="panel result-panel">
        <div className="panel-header">
          <p className="panel-kicker">任务结果</p>
          <h2>等待首次发射</h2>
        </div>
        <p className="panel-copy">
          调整参数后点击“发射执行任务”，系统会在这里显示评分、图形化星级、偏移量和命中结果。
        </p>
      </section>
    );
  }

  if (timedOut && !result) {
    return (
      <section className="panel result-panel">
        <div className="panel-header">
          <p className="panel-kicker">任务结果</p>
          <h2>本关挑战结束</h2>
        </div>
        <div className="score-banner score-banner-timeout">
          <strong>0</strong>
          <span>本轮未完成投送</span>
          <StarRating stars={0} />
        </div>
        <p className="panel-copy">
          {mission.title} 已超时，建议先根据实时落点预测重新调参，再重新挑战当前关卡。
        </p>
      </section>
    );
  }

  if (!result) {
    return null;
  }

  const modeConfig = getGameModeConfig(result.mode);

  return (
    <section className="panel result-panel">
      <div className="panel-header">
        <p className="panel-kicker">任务结果</p>
        <h2>{result.success ? "投送成功" : "投送失败"}</h2>
        <p className="panel-copy result-mode-copy">{modeConfig.title}</p>
      </div>

      <div className="score-banner">
        <strong>{result.score}</strong>
        <span>综合评分</span>
        <StarRating stars={result.stars} />
      </div>

      <div className="metric-grid">
        <div className="metric-card">
          <span>飞行距离</span>
          <strong>{result.flightDistance} 米</strong>
        </div>
        <div className="metric-card">
          <span>滞空时间</span>
          <strong>{result.airtime} 秒</strong>
        </div>
        <div className="metric-card">
          <span>横向偏差</span>
          <strong>
            {result.driftDirection === "center"
              ? "命中中心"
              : `目标${result.driftDirection === "right" ? "右侧" : "左侧"} ${Math.abs(result.driftOffset)} 米`}
          </strong>
        </div>
        <div className="metric-card">
          <span>稳定性</span>
          <strong>{result.stabilityScore}</strong>
        </div>
        <div className="metric-card">
          <span>距离修正</span>
          <strong>
            {result.distanceOffset === 0
              ? "距离精准"
              : result.distanceOffset > 0
                ? `超出 ${result.distanceOffset} 米`
                : `不足 ${Math.abs(result.distanceOffset)} 米`}
          </strong>
        </div>
        {result.mode !== "classic" ? (
          <div className="metric-card">
            <span>控制评分</span>
            <strong>{result.controlScore ?? "--"}</strong>
          </div>
        ) : null}
        {result.mode !== "classic" ? (
          <div className="metric-card">
            <span>操作次数</span>
            <strong>{result.controlActionsUsed ?? 0} 次</strong>
          </div>
        ) : null}
        {result.mode === "challenge" ? (
          <div className="metric-card">
            <span>穿环完成</span>
            <strong>{result.ringsCleared ?? 0} 个</strong>
          </div>
        ) : null}
        {result.mode === "challenge" ? (
          <div className="metric-card">
            <span>避障成功</span>
            <strong>{result.obstaclesAvoided ?? 0} 次</strong>
          </div>
        ) : null}
        {result.mode === "challenge" ? (
          <div className="metric-card">
            <span>挑战加分</span>
            <strong>+{result.challengeBonus ?? 0}</strong>
          </div>
        ) : null}
        {result.mode !== "classic" ? (
          <div className="metric-card">
            <span>剩余能量</span>
            <strong>{result.energyLeft ?? 0}</strong>
          </div>
        ) : null}
      </div>

      <AwardStrip awards={awards} />
    </section>
  );
});
