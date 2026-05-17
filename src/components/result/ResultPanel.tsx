import type { SimulationResult } from "@/src/types/simulation";

interface ResultPanelProps {
  result: SimulationResult | null;
}

export function ResultPanel({ result }: ResultPanelProps) {
  if (!result) {
    return (
      <section className="panel result-panel">
        <div className="panel-header">
          <p className="panel-kicker">任务结果</p>
          <h2>等待首次发射</h2>
        </div>
        <p className="panel-copy">调整参数后点击“发射执行任务”，系统会在这里显示评分、偏移量和命中结果。</p>
      </section>
    );
  }

  return (
    <section className="panel result-panel">
      <div className="panel-header">
        <p className="panel-kicker">任务结果</p>
        <h2>{result.success ? "投送成功" : "投送失败"}</h2>
      </div>

      <div className="score-banner">
        <strong>{result.score}</strong>
        <span>综合评分</span>
        <p>{"★".repeat(result.stars)}</p>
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
      </div>
    </section>
  );
}
