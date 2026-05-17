"use client";

import { memo } from "react";
import type { AiCoachResponse } from "@/src/types/ai-coach";
import type { PlaneParameters } from "@/src/types/plane";
import type { SimulationResult } from "@/src/types/simulation";

interface CoachCardProps {
  plane: PlaneParameters | null;
  result: SimulationResult | null;
  analysis: AiCoachResponse | null;
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
}

function buildFallbackAdvice(result: SimulationResult) {
  if (result.mode === "control") {
    return result.success
      ? "这轮实时操控已经成功，说明你的按键时机和能量管理基本有效。下一轮可以减少不必要的连续修正，把更多操作留给飞行后段的关键回正时机。"
      : "这轮实时操控还没有稳定命中，问题多半出在修正时机和能量分配。建议下一轮减少频繁长按，优先在明显偏航出现前做短促修正，再用助推补足末段距离。";
  }

  if (result.mode === "challenge") {
    return result.success
      ? "这轮挑战模式已经完成，说明你能同时兼顾穿环路径和终点投送。下一轮可以继续优化操作节奏，争取在更少动作下拿到更高挑战加分。"
      : "这轮挑战模式还未收敛，当前重点不是单看终点，而是先把穿环路径和避障顺序理顺。建议下一轮锁定第一个光环作为主参考线，再逐步收回终点偏差。";
  }

  if (result.success) {
    return "本轮投送已经成功，说明你的整体设计方向是对的。下一次可以只做小幅微调，优先围绕投掷力度和投掷角度压缩误差，争取把命中位置进一步收敛到目标中心。";
  }

  if (result.driftDirection === "right") {
    return "这次失败的主因是横向偏差持续向右，说明海风影响仍然大于你的修正能力。下一轮先把侧向修正继续往左调，再观察横向误差是否明显回收，不要急着继续加大投掷力度。";
  }

  if (result.driftDirection === "left") {
    return "这次失败主要是横向修正过强，飞机已经被拉到了目标左侧。建议先小幅收回侧向修正，再根据距离结果微调投掷力度，让飞机重新回到目标中心附近。";
  }

  return result.distanceOffset > 0
    ? "当前主要问题不是偏航，而是飞过目标。建议优先降低投掷力度，或者轻微抬高投掷角度，让飞机用更柔和的滑翔方式接近目标。"
    : "当前主要问题是距离不足。建议先提升投掷力度，再确认机翼面积和重心是否过度保守，避免飞机在接近目标前就提前失速。";
}

export const CoachCard = memo(function CoachCard({ plane, result, analysis, loading, error, onRefresh }: CoachCardProps) {
  const fallbackAdvice = !result
    ? "等待第一次发射后，我会结合任务环境和当前参数，生成更具体的 AI 助教点评。"
    : buildFallbackAdvice(result);

  return (
    <section className="panel coach-card">
      <div className="panel-header">
        <p className="panel-kicker">DeepSeek 飞行助教</p>
        <h2>AI 助教点评</h2>
      </div>

      <div className={`coach-status ${loading ? "loading" : error ? "error" : "ready"}`}>
        {loading
          ? "AI 正在分析本轮飞行状态..."
          : error
            ? "AI 助教暂时不可用，已切换为本地教学建议。"
            : analysis
              ? `已接入 ${analysis.provider} · ${analysis.model}`
              : "等待第一次发射"}
      </div>

      <p className="panel-copy coach-analysis">{analysis?.content ?? fallbackAdvice}</p>

      {result ? (
        <div className="coach-tags">
          <span>{result.mode === "classic" ? "教学调参" : result.mode === "control" ? "实时操控" : "极限挑战"}</span>
          <span>{result.success ? "本轮投送成功" : "本轮待优化"}</span>
          <span>综合评分 {result.score}</span>
          <span>{result.driftDirection === "center" ? "横向误差可控" : `落点偏${result.driftDirection === "right" ? "右" : "左"}`}</span>
        </div>
      ) : (
        <div className="coach-tags">
          <span>等待飞行数据</span>
          <span>自动生成教学点评</span>
        </div>
      )}

      {result ? (
        <button type="button" className="secondary-button coach-refresh" onClick={onRefresh} disabled={loading || !plane}>
          {loading ? "分析中..." : "重新生成 AI 点评"}
        </button>
      ) : null}
    </section>
  );
});
