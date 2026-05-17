import type { MissionConfig } from "@/src/types/mission";

interface MissionCardProps {
  mission: MissionConfig;
}

export function MissionCard({ mission }: MissionCardProps) {
  return (
    <section className="panel">
      <div className="panel-header">
        <p className="panel-kicker">当前任务</p>
        <h2>{mission.title}</h2>
      </div>

      <p className="panel-copy">{mission.briefing}</p>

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
      </div>

      <div className="detail-block">
        <h3>任务目标</h3>
        <p>{mission.objective}</p>
      </div>

      <div className="detail-block">
        <h3>环境提示</h3>
        <p>{mission.obstacle}</p>
      </div>
    </section>
  );
}
