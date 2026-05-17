import { memo } from "react";
import { buildDiagnosis } from "@/src/lib/diagnosis";
import type { SimulationResult } from "@/src/types/simulation";

interface DebriefPanelProps {
  result: SimulationResult | null;
}

export const DebriefPanel = memo(function DebriefPanel({ result }: DebriefPanelProps) {
  if (!result) {
    return (
      <section className="panel">
        <div className="panel-header">
          <p className="panel-kicker">飞行复盘</p>
          <h2>等待飞行数据</h2>
        </div>
        <p className="panel-copy">系统会在首轮发射后根据当前模式自动生成失败原因、亮点总结和下一步优化建议。</p>
      </section>
    );
  }

  const diagnosis = buildDiagnosis(result);

  return (
    <section className="panel">
      <div className="panel-header">
        <p className="panel-kicker">飞行复盘</p>
        <h2>为什么这次会是这个结果</h2>
      </div>

      <p className="panel-copy">{diagnosis.summary}</p>

      <div className="detail-block">
        <h3>关键观察</h3>
        <ul className="bullet-list">
          {diagnosis.highlights.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>

      <div className="detail-block">
        <h3>下一步建议</h3>
        <ul className="bullet-list">
          {diagnosis.recommendations.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </section>
  );
});
