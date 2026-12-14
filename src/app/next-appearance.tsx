"use client";

import {
  categoryClassNames,
  formatAppearanceAgendaStart,
  getNextAppearance,
  type AppearanceCard,
} from "@/lib/appearances";
import { createAppearanceDetailHref } from "@/lib/public-list-navigation";
import { useDeadlineNow } from "./deadline-clock";

const weekday = new Intl.DateTimeFormat("ja-JP", { weekday: "short", timeZone: "UTC" });

export function NextAppearance({ upcoming, now, year }: {
  upcoming: AppearanceCard[];
  now: string;
  year: string | null;
}) {
  const next = getNextAppearance(upcoming, useDeadlineNow(now), year);
  if (!next) return null;

  const { card, session, day, daysUntil, today } = next;
  const [eventYear, month, date] = day.split("-");
  const countdown = daysUntil === 0 ? "本日" : daysUntil === 1 ? "明日" : `あと${daysUntil}日`;

  return (
    <section className="next-appearance" aria-labelledby="next-heading">
      <a className="next-appearance__link" href={createAppearanceDetailHref(card.id)}>
        <div className="next-appearance__heading">
          <h2 id="next-heading">次の出演</h2>
          <span>{countdown}</span>
        </div>
        <div className="next-appearance__schedule">
          <time dateTime={session.startsAt ?? day}>
            <span><span className={eventYear === today.slice(0, 4) ? "sr-only" : undefined}>{eventYear}年</span>{Number(month)}月{Number(date)}日({weekday.format(new Date(day))})</span>{" "}
            <span>{session.startsAt ? formatAppearanceAgendaStart(session) : "時刻未確認"}</span>
          </time>
          {session.sessionLabel && <span>{session.sessionLabel}</span>}
        </div>
        <div className="next-appearance__title">
          <span className={`category-badge ${categoryClassNames[card.category]}`}>{card.category}</span>
          <h3>{card.title}</h3>
        </div>
        <span className="next-appearance__detail"><span>出演詳細 </span><span aria-hidden="true">→</span></span>
      </a>
    </section>
  );
}
