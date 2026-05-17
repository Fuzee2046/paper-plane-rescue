import type { Award } from "@/src/types/award";

interface AwardStripProps {
  awards: Award[];
  title?: string;
  emptyText?: string;
}

export function AwardStrip({
  awards,
  title = "本轮解锁勋章",
  emptyText = "继续优化飞行表现，即可解锁专属勋章。",
}: AwardStripProps) {
  return (
    <div className="detail-block">
      <h3>{title}</h3>
      {awards.length ? (
        <div className="award-strip">
          {awards.map((award) => (
            <article key={award.id} className={`award-card award-${award.tone}`}>
              <span className="award-icon" aria-hidden="true">
                {award.icon}
              </span>
              <div>
                <strong>{award.title}</strong>
                <p>{award.description}</p>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <p className="panel-copy">{emptyText}</p>
      )}
    </div>
  );
}
