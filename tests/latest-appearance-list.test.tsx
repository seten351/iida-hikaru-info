import assert from "node:assert/strict";
import test from "node:test";

import { renderToStaticMarkup } from "react-dom/server";

import { LatestAppearanceList } from "../src/app/latest-appearance-list";
import type { Deadline } from "../src/domain/deadline";
import type { AppearanceCard } from "../src/lib/appearances";

const item: AppearanceCard = {
  id: "appearance:latest",
  title: "公開日を基準にした新着情報",
  seriesId: null,
  seriesName: null,
  category: "配信",
  sessions: [{
    id: "latest",
    startsAtPrecision: "unknown",
    startsAt: null,
    startsOn: null,
    sessionLabel: null,
  }],
  sourceUrls: ["https://example.com/official", "https://example.com/official-2"],
  publication: {
    publishedAtPrecision: "date",
    publishedAt: null,
    publishedOn: "2026-09-08",
    collectedAt: "2026-09-08T12:00:00+09:00",
  },
  isGrouped: false,
};

test("latest list keeps the publication date and every official source link", () => {
  const markup = renderToStaticMarkup(<LatestAppearanceList items={[item]} />);

  assert.match(markup, /<ol class="latest-appearance-list" aria-label="新着情報一覧">/);
  assert.match(markup, /公開日を基準にした新着情報/);
  assert.match(markup, /公式発表 <time dateTime="2026-09-08">2026年9月8日（日付のみ）<\/time>/);
  assert.match(markup, /href="https:\/\/example.com\/official"/);
  assert.match(markup, /href="https:\/\/example.com\/official-2"/);
  assert.match(markup, /aria-label="公開日を基準にした新着情報の公式情報元"/);
  assert.match(markup, /target="_blank" rel="noopener noreferrer"/);
});

function deadline(overrides: Partial<Deadline> & Pick<Deadline, "id" | "label" | "appearanceIds">): Deadline {
  return {
    projectTitle: "対象企画",
    organizer: "主催者",
    projectType: "official",
    seriesId: null,
    deadlinePrecision: "date",
    deadlineAt: null,
    deadlineOn: "2026-10-20",
    applicationUrl: null,
    note: null,
    state: "scheduled",
    informationType: "ticket_application",
    startsAtPrecision: "unknown",
    startsAt: null,
    startsOn: null,
    phaseOverride: "auto",
    saleMode: "initial",
    seriesName: null,
    category: "配信",
    targets: [],
    sourceUrls: [],
    publication: item.publication,
    ...overrides,
  };
}

test("latest list shows every session with its precision and links to the selected upcoming appearance", () => {
  const card: AppearanceCard = {
    ...item,
    sessions: [
      { id: "session-exact", startsAtPrecision: "exact", startsAt: "2026-10-21T09:30:00+09:00", startsOn: null, sessionLabel: "昼公演" },
      { id: "session-date", startsAtPrecision: "date", startsAt: null, startsOn: "2026-10-22", sessionLabel: "夜公演" },
      { id: "session-unknown", startsAtPrecision: "unknown", startsAt: null, startsOn: null, sessionLabel: "追加公演" },
    ],
  };
  const markup = renderToStaticMarkup(<LatestAppearanceList items={[card]} deadlines={[]} now="2026-10-19T00:00:00+09:00" />);

  assert.match(markup, /昼公演/);
  assert.match(markup, /2026年10月21日/);
  assert.match(markup, /夜公演/);
  assert.match(markup, /2026年10月22日/);
  assert.match(markup, /追加公演/);
  assert.match(markup, /日時未定/);
  assert.ok(markup.includes('href="/?view=upcoming&amp;appearance=appearance%3Alatest#appearance-appearance%3Alatest"'));
  assert.match(markup, /予定を見る/);
});

test("latest list shows only deadlines related by appearance or session id, preserving deadline precision and current status", () => {
  const card: AppearanceCard = {
    ...item,
    sessions: [
      { id: "session-day", startsAtPrecision: "date", startsAt: null, startsOn: "2026-10-21", sessionLabel: "昼公演" },
      { id: "session-unknown", startsAtPrecision: "unknown", startsAt: null, startsOn: null, sessionLabel: "夜公演" },
    ],
  };
  const relatedByAppearance = deadline({ id: "appearance-deadline", label: "出演連動受付", appearanceIds: [card.sessions[0].id], phaseOverride: "open" });
  const relatedBySession = deadline({ id: "session-deadline", label: "夜公演受付", appearanceIds: ["session-unknown"], deadlinePrecision: "unknown", deadlineOn: null });
  const unrelated = deadline({ id: "unrelated-deadline", label: "無関係な受付", appearanceIds: ["other-appearance"] });
  const early = renderToStaticMarkup(<LatestAppearanceList items={[card]} deadlines={[relatedByAppearance, relatedBySession, unrelated]} now="2026-10-19T00:00:00+09:00" />);
  const late = renderToStaticMarkup(<LatestAppearanceList items={[card]} deadlines={[relatedByAppearance, relatedBySession, unrelated]} now="2026-10-21T00:00:00+09:00" />);

  assert.match(early, /出演連動受付/);
  assert.match(early, /夜公演受付/);
  assert.doesNotMatch(early, /無関係な受付/);
  assert.match(early, /締切：日時未確認/);
  assert.doesNotMatch(early, /締切日時未定/);
  assert.match(early, /2026年10月20日/);
  assert.match(early, /href="\/deadlines\?receptionView=all#deadline-appearance-deadline"/);
  assert.match(early, /href="\/deadlines\?receptionView=all#deadline-session-deadline"/);
  assert.match(early, /受付中/);
  assert.match(late, /締切済み/);
});

test("latest list renders the audio work category badge", () => {
  const markup = renderToStaticMarkup(
    <LatestAppearanceList items={[{ ...item, category: "音声作品" }]} />,
  );

  assert.match(markup, /class="category-badge category-audio"/);
  assert.match(markup, />音声作品<\/span>/);
});
