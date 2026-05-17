import Link from "next/link";

export default function HomePage() {
  return (
    <main className="landing-shell">
      <section className="hero-card">
        <p className="eyebrow">翼创云端 · 赛题五 Demo</p>
        <h1>纸飞机急救员</h1>
        <p className="hero-text">
          你将扮演一名紧急空投设计师，为海岛医疗救援任务设计纸飞机。
          通过调整机翼、重心、折角和投掷方式，让一架轻巧的纸飞机穿过海风，
          把急救药包送到孤岛目标区。
        </p>

        <div className="hero-grid">
          <article className="info-card">
            <h2>核心玩法</h2>
            <p>设计纸飞机参数，发射后观看 3D 飞行轨迹，系统会根据表现给出任务评分与复盘建议。</p>
          </article>
          <article className="info-card">
            <h2>演示亮点</h2>
            <p>真实 3D 场景、任务叙事、可解释飞行结果，以及可继续扩展的 AI 教练入口。</p>
          </article>
          <article className="info-card">
            <h2>首发任务</h2>
            <p>海岛医疗投送：在强侧风环境下，把药包投送到临时红十字着陆圈内。</p>
          </article>
        </div>

        <div className="hero-actions">
          <Link href="/mission" className="primary-button">
            开始执行任务
          </Link>
          <a href="#guide" className="secondary-button">
            查看玩法说明
          </a>
        </div>
      </section>

      <section id="guide" className="guide-card">
        <h2>一分钟玩法说明</h2>
        <ol className="guide-list">
          <li>阅读任务条件，确认风力、目标距离和投送区域。</li>
          <li>根据任务环境调整纸飞机参数与投掷方式。</li>
          <li>点击发射，在 3D 场景中观看飞行过程。</li>
          <li>根据结果面板和复盘建议继续优化设计。</li>
        </ol>
      </section>
    </main>
  );
}
