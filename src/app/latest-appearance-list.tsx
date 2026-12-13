import {
  type AppearanceCard,
  categoryClassNames,
  formatAppearanceStart,
  formatPublication,
} from "@/lib/appearances";
import { AppearanceGuestAssignments } from "@/app/appearance-guest-info";
import type { Deadline } from "@/domain/deadline";
import { RelatedDeadlines } from "@/app/deadline-card";
import { createAppearanceDetailHref } from "@/lib/public-list-navigation";

type LatestAppearanceListProps = {
  items: AppearanceCard[];
  deadlines?: Deadline[];
  now?: string;
};

export function LatestAppearanceList({ items, deadlines = [], now }: LatestAppearanceListProps) {
  return (
    <ol className="latest-appearance-list" aria-label="新着情報一覧">
      {items.map((item) => {
        const hasMultipleSources = item.sourceUrls.length > 1;
        const publicationDateTime =
          item.publication.publishedAt ?? item.publication.publishedOn;

        return (
          <li key={item.id}>
            <article className="latest-appearance">
              <div className="latest-appearance__body">
                <div className="latest-appearance__meta">
                  <span
                    className={`category-badge ${categoryClassNames[item.category]}`}
                  >
                    {item.category}
                  </span>
                  <p>
                    公式発表 {publicationDateTime ? (
                      <time dateTime={publicationDateTime}>
                        {formatPublication(item.publication)}
                      </time>
                    ) : (
                      formatPublication(item.publication)
                    )}
                  </p>
                </div>
                <h3>{item.title}</h3>
                <ul className="latest-appearance__schedule" aria-label={`${item.title}の出演日時`}>
                  {item.sessions.map(session => (
                    <li key={session.id}>
                      <span>{session.sessionLabel ?? "出演日時"}</span>
                      {session.startsAtPrecision === "unknown" ? <span>{formatAppearanceStart(session)}</span> : (
                        <time dateTime={session.startsAt ?? session.startsOn!}>{formatAppearanceStart(session)}</time>
                      )}
                    </li>
                  ))}
                </ul>
                <AppearanceGuestAssignments sessions={item.sessions} />
                {now && <RelatedDeadlines items={deadlines.filter(deadline => item.sessions.some(session => deadline.appearanceIds.includes(session.id)))} now={now} showBoundaryLabels includeFinished />}
                <a className="latest-appearance__detail" href={createAppearanceDetailHref(item.id)} aria-label={`${item.title}の予定を見る`}><span>予定を見る</span> <span aria-hidden="true">→</span></a>
              </div>
              <div className="latest-appearance__sources" aria-label={`${item.title}の公式情報元`}>
                {item.sourceUrls.map((sourceUrl, index) => (
                  <a
                    className="source-link"
                    href={sourceUrl}
                    key={sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${item.title}の情報元${index + 1}を新しいタブで開く`}
                  >
                    {hasMultipleSources ? `情報元 ${index + 1}` : "情報元を見る"}{" "}
                    <span aria-hidden="true">↗</span>
                  </a>
                ))}
              </div>
            </article>
          </li>
        );
      })}
    </ol>
  );
}
