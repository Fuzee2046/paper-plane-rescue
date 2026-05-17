import Link from "next/link";

export default function HomePage() {
  return (
    <main className="landing-shell">
      <section className="hero-card">
        <p className="eyebrow">翼创云端 · 赛题五 Demo</p>
        <h1>纸飞机急救员</h1>
        <p className="hero-text">
          你将扮演一名紧急空投设计师，为海岛医疗救援任务设计纸飞机。
          现在项目已经升级为三模式救援平台：既能做航空调参教学，也能在飞行中实时操控，
          还可以挑战穿环避障的高操作玩法。
        </p>

        <div className="hero-grid">
          <article className="info-card">
            <h2>教学调参</h2>
            <p>设计纸飞机参数，发射后观看 3D 飞行轨迹，结合 AI 助教和复盘建议持续优化落点。</p>
          </article>
          <article className="info-card">
            <h2>实时操控</h2>
            <p>起飞后使用键盘做空中修正，用更强的操作感把纸飞机从“模拟器”升级为“可玩的游戏”。</p>
          </article>
          <article className="info-card">
            <h2>极限挑战</h2>
            <p>在风区中穿越空中光环、躲避障碍并完成终点投送，更适合黑客松现场演示和拉高观赏性。</p>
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
          <li>进入任务页后先阅读关卡条件，并在顶部切换玩法模式。</li>
          <li>教学调参模式适合先理解参数与飞行表现的关系。</li>
          <li>实时操控模式支持 A / D / W / 空格进行空中修正。</li>
          <li>极限挑战模式需要在穿环、避障和终点命中之间取得平衡。</li>
        </ol>
      </section>
    </main>
  );
}
