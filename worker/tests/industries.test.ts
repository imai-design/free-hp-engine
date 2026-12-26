import assert from "node:assert/strict";
import test from "node:test";
import type { GeneratedContent } from "../src/generation/provider.ts";
import { renderSite } from "../src/domain/render.ts";
import { SKELETONS } from "../src/domain/render/skeletons/index.ts";
import { resolveVenueKind, venueNoun } from "../src/domain/render/venue.ts";
import { validateInput, type Industry } from "../src/domain/validate.ts";

const NEW_INDUSTRIES = [
  "教室・スクール",
  "小売・物販",
  "修理・住まいのサービス",
  "宿・民泊",
  "農家・直売所",
  "士業・専門サービス",
  "不動産・建設",
  "医療・クリニック",
] as const satisfies readonly Industry[];

const baseInput = {
  storeName: "まちの仕事場",
  catchphrase: "一人ひとりに、丁寧に向き合います。",
  description: "地域の方に向けて、日々の仕事や活動について紹介しています。",
  colorTheme: "落ち着いた",
};

const content: GeneratedContent = {
  subheadline: "地域の方が安心して相談できる場所を目指しています。",
  aboutText: "まちの仕事場は、地域に根ざして活動しています。",
  highlights: ["一人ひとりに丁寧に対応します"],
  closingText: "お気軽にお立ち寄りください。",
};

for (const industry of NEW_INDUSTRIES) {
  test(`validate: 新業種「${industry}」を受け付ける`, () => {
    const validated = validateInput({ ...baseInput, industry });
    assert.equal(validated.industry, industry);
  });

  test(`render: 新業種「${industry}」をHTMLに表示する`, () => {
    const input = validateInput({ ...baseInput, industry });
    const html = renderSite(input, content);
    // shop は審査カテゴリ名そのまま。
    // office/company/clinic（士業・専門サービス/不動産・建設/医療・クリニック）は、
    // 名称・キャッチコピーに職種語が無いこの入力では venueNoun（事務所/会社/医院）に言い換わる
    // （2026-08-19: 審査カテゴリ名がバッジに機械的に出ていた不具合の修正）。
    const venueKind = resolveVenueKind(industry, baseInput.storeName);
    const expectedBadge = venueKind === "shop" ? industry : venueNoun(venueKind);
    assert.match(html, new RegExp(`class="[^"]*industry"[^>]*>${expectedBadge}<`, "u"));
  });
}

test("宿を店と呼ばず、農家に店頭販売を前提とした見出しを使わない", () => {
  const cases = [
    ["宿・民泊", "みどりゲストハウス", "ご宿泊をお考えの方へ"],
    ["農家・直売所", "ひなた農園", "ごあいさつ"],
  ] as const;
  for (const [industry, storeName, closing] of cases) {
    const input = validateInput({ ...baseInput, industry, storeName, address: "長野県松本市" });
    for (const { key, industries } of SKELETONS) {
      if (!industries.includes(industry)) continue;
      const html = renderSite(input, { ...content, closingText: "どうぞよろしくお願いします。" }, { skeleton: key });
      assert.ok(html.includes(closing), `${key}: ${closing}`);
      assert.doesNotMatch(html, /この店のはなし|店の案内|お立ち寄りの前に|お越しになる方へ|お越しの前に/u);
      if (key === "看板") assert.ok(html.includes("お問い合わせ"));
    }
  }
});
