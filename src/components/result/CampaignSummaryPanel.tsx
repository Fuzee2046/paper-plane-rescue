import Link from "next/link";
import { AwardStrip } from "@/src/components/result/AwardStrip";
import type { Award } from "@/src/types/award";
import type { CampaignSummary } from "@/src/types/simulation";

interface CampaignSummaryPanelProps {
  summary: CampaignSummary;
  awards: Award[];
  onRestart: () => void;
}

export function CampaignSummaryPanel({ summary, awards, onRestart }: CampaignSummaryPanelProps) {
  return (
    <section className="campaign-summary-overlay">
      <div className="campaign-summary-panel floating-panel">
        <div className="panel-header">
          <p className="panel-kicker">整轮救援总结</p>
          <h2>海岛救援行动完成</h2>
        </div>

        <p className="panel-copy">{summary.headline}</p>

        <div className="campaign-summary-grid">
          <div className="score-banner campaign-score-banner">
            <strong>{summary.totalScore}</strong>
            <span>总评分</span>
            <p>累计 {summary.totalStars} 星</p>
          </div>
          <div className="metric-grid">
            <div className="metric-card">
              <span>成功关卡</span>
              <strong>
                {summary.successCount}/{summary.records.length}
              </strong>
            </div>
            <div className="metric-card">
              <span>最佳表现</span>
              <strong>{summary.bestMissionTitle}</strong>
            </div>
            <div className="metric-card">
              <span>平均横向误差</span>
              <strong>{summary.averageDriftOffset} 米</strong>
            </div>
            <div className="metric-card">
              <span>累计剩余时间</span>
              <strong>{summary.totalTimeLeft} 秒</strong>
            </div>
          </div>
        </div>

        <div className="detail-block">
          <h3>关卡战报</h3>
          <div className="campaign-record-list">
            {summary.records.map((record) => (
              <article key={record.missionId} className="campaign-record-card">
                <div>
                  <strong>{record.missionTitle}</strong>
                  <p>
                    事件：{record.eventTitle} · 得分 {record.score} · 星级 {record.stars}
                  </p>
                </div>
                <span>{record.success ? "已完成" : "未完成"}</span>
              </article>
            ))}
          </div>
        </div>

        <AwardStrip awards={awards} title="本次收集到的勋章" emptyText="本次没有解锁勋章，可以再挑战更高表现。" />

        <div className="campaign-summary-actions">
          <button type="button" className="primary-button" onClick={onRestart}>
            再玩一次
          </button>
          <Link href="/" className="secondary-button">
            返回首页
          </Link>
        </div>
      </div>
    </section>
  );
}
