import { footerHtml, renderActionLinks, renderMenuItems } from "../parts.ts";
import type { HeadlinePattern, Palette, Skeleton, SkeletonContext } from "../types.ts";
import { headingsForVenue } from "../venue.ts";

const PALETTES: readonly Palette[] = [
  {
    key: "山茶花", temp: "warm", mark: "#963C33",
    vars: { paper: "#FFF9EF", wash: "#F6E6D9", ink: "#38231F", muted: "#694E43", accent: "#963C33", petal: "#D76653", leaf: "#516549" },
  },
  {
    key: "桔梗", temp: "calm", mark: "#384B84",
    vars: { paper: "#F8F8F4", wash: "#E5E8F1", ink: "#1E2B46", muted: "#4B5367", accent: "#384B84", petal: "#828CC5", leaf: "#43665E" },
  },
  {
    key: "鈴蘭", temp: "fresh", mark: "#126052",
    vars: { paper: "#FBFCF3", wash: "#E2F0E5", ink: "#183C32", muted: "#435F54", accent: "#126052", petal: "#5EAA8A", leaf: "#35593F" },
  },
  {
    key: "金盞花", temp: "lively", mark: "#98420C",
    vars: { paper: "#FFFBEE", wash: "#FCE9BC", ink: "#382812", muted: "#68512C", accent: "#98420C", petal: "#F4A529", leaf: "#3E654E" },
  },
  {
    key: "紫陽花", temp: "moody", mark: "#70406D",
    vars: { paper: "#FCF8FA", wash: "#EFE3EE", ink: "#342034", muted: "#674D61", accent: "#70406D", petal: "#B276A0", leaf: "#455F55" },
  },
];

const HEADINGS = { about: "ご紹介", highlights: "大切にしていること", closing: "お越しの前に" };
const CONTACT_LABELS = { phone: "電話", address: "所在地", hours: "営業時間" };

const HEADLINES: readonly HeadlinePattern[] = [
  (p) => (p.area && p.word ? `${p.area}の${p.word}、${p.store}。` : null),
  (p) => (p.area && p.word ? `${p.store}は、${p.area}にある${p.word}です。` : null),
  (p) => (p.area ? `${p.area}の${p.store}です。` : null),
  (p) => (p.word ? `${p.word}の${p.store}です。` : null),
  (p) => `${p.store}へようこそ。`,
];

// 装飾は固定の線画。店の写真やロゴとは区別し、入力の有無にかかわらず読み上げない。
const FLOWERS = `<svg class="flowers" viewBox="0 0 320 320" aria-hidden="true" focusable="false">
  <circle class="wash" cx="157" cy="150" r="132"/>
  <g class="stems" fill="none" stroke-linecap="round">
    <path d="M137 306Q186 211 118 96M147 284Q152 230 234 162M151 244Q132 203 70 184M166 225Q155 173 209 65"/>
    <path d="M158 286Q184 250 231 243M155 262Q144 245 117 241"/>
  </g>
  <g class="leaves">
    <path d="M154 263Q134 221 62 225Q107 270 154 263M158 270Q190 213 268 235Q218 263 158 270"/>
    <path d="M153 204Q126 199 110 155Q150 173 153 204M164 186Q152 136 169 116Q182 149 164 186"/>
    <path d="M194 118Q199 78 248 70Q237 103 194 118M179 144Q176 92 187 76Q200 106 179 144"/>
    <path d="M199 194Q205 157 196 141Q183 167 199 194M140 225Q110 186 80 203Q111 222 140 225"/>
  </g>
  <path class="veins" fill="none" d="M95 237L149 260M168 266L238 238M200 110L234 81M119 169L149 200"/>
  <g class="bloom" transform="translate(105 96) rotate(-15)">
    <path d="M0 2C-54 4-74-38-42-47C-39-72-4-59 0-11C7-72 43-69 46-43C78-36 56-1 9 2C67-4 65 43 43 39C42 59 6 55 1 10C-4 60-47 63-45 39C-73 35-61 4 0 2Z"/>
    <path class="veins" fill="none" d="M-39-38L-8-4M-25-41L-5-9M28-43L4-7M43-28L8-4M39 28L6 4M19 37L3 7M-28 34L-5 7M-41 23L-9 3"/>
    <circle r="12" class="heart"/><circle r="17" fill="none" class="pollen" stroke-dasharray="1 6"/>
  </g>
  <g class="bloom" transform="translate(241 147) rotate(19)">
    <path d="M0 0C-38 7-54-28-29-27C-32-46-6-39 0-6C1-37 30-47 29-25C49-26 44-1 6 0C44 0 43 29 28 25C26 42 4 29 0 6C-4 45-31 41-28 23C-51 21-35-4 0 0Z"/>
    <circle class="heart" r="8"/><circle class="pollen" fill="none" r="12" stroke-dasharray="1 6"/>
  </g>
  <path class="bloom" d="M73 185Q40 197 35 162L49 165L57 150Q75 161 73 185M208 68Q192 37 220 20L221 33L236 30Q234 55 208 68"/>
</svg>`;

const CSS = `
:root{--mincho:"Yu Mincho",YuMincho,"Hiragino Mincho ProN","Noto Serif JP",serif}
*{box-sizing:border-box}
body{margin:0;background:var(--paper);color:var(--ink);line-height:1.95;
  font-family:"Hiragino Sans","Yu Gothic",Meiryo,sans-serif;overflow-wrap:anywhere}
h1,h2,p,figure,ul,dl,dd{margin:0}
a{color:var(--accent);text-underline-offset:.24em}
a:focus-visible{outline:3px solid var(--accent);outline-offset:4px}
.wrap{width:min(92%,60rem);margin-inline:auto}
.cover{display:grid;grid-template-columns:minmax(0,1fr) 39%;align-items:center;
  margin-top:clamp(1.25rem,4vw,3rem);border-block:1px solid var(--accent);
  padding:clamp(1.25rem,4vw,3rem) 2%}
.imprint{display:flex;align-items:center;gap:.8rem;color:var(--accent);font-size:.85rem;letter-spacing:.12em}
.imprint::before{content:"";flex:none;width:2.25rem;border-top:2px solid var(--accent)}
h1,h2,.tagline{font-family:var(--mincho);text-wrap:balance}
h1{font-size:clamp(2rem,6vw,calc(var(--name-max)*1.9));letter-spacing:.07em;line-height:1.4;font-weight:600}
.imprint+h1{margin-top:.9rem}
.tagline{margin-top:1.2rem;font-size:clamp(1.05rem,2vw,1.35rem);color:var(--accent);letter-spacing:.045em}
.lead{margin-top:1rem;color:var(--muted)}
.flowers{display:block;width:100%;height:auto}
.wash{fill:var(--wash)}
.stems{stroke:var(--leaf);stroke-width:2.2}
.leaves{fill:var(--leaf)}
.bloom{fill:var(--petal)}
.veins{stroke:var(--paper);stroke-width:1.2}
.heart{fill:var(--ink)}
.pollen{stroke:var(--ink);stroke-linecap:round;stroke-width:3}
.sample-notice{color:var(--muted);background:var(--wash);padding:1em 1.3em;margin-top:1.5rem;font-size:.9rem}
.photo{margin:clamp(2rem,6vw,4rem) auto 0;width:min(100%,var(--photo-max))}
.photo img{width:100%;display:block;aspect-ratio:var(--photo-aspect);object-fit:cover}
.pages{max-width:51rem;padding-block:clamp(2rem,6vw,4.5rem)}
section{display:grid;grid-template-columns:31% minmax(0,1fr);gap:1rem}
section+section{border-top:1px solid var(--wash);padding-top:2.2rem;margin-top:2.2rem}
h2{color:var(--accent);font-size:1.12rem;letter-spacing:.05em;line-height:1.7}
h2::before{content:"";display:inline-block;width:.8em;height:.46em;margin:0 .65em .12em 0;
  border-radius:90% 0 90% 0;transform:rotate(-18deg);background:var(--leaf)}
ul{padding:0;list-style:none}
li+li,.row+.row{margin-top:.65rem}
.points li{display:flex;gap:.9rem;align-items:baseline}
.points li::before{content:"";flex:none;width:.4rem;height:.4rem;transform:rotate(45deg);background:var(--accent)}
.menu__item,.row{display:flex;justify-content:space-between;gap:1rem}
.menu__price{color:var(--accent);text-align:right;font-weight:700}
.actions{display:flex;flex-wrap:wrap;gap:.85rem;margin-top:1.5rem}
.action{display:inline-flex;align-items:center;justify-content:center;min-height:46px;padding:.6rem 1.15rem;
  border:1px solid var(--accent);font-size:.95rem;font-weight:700;text-decoration:none}
.action--reserve,.action:hover{color:var(--paper);background:var(--accent)}
.action:hover{text-decoration:underline}
.details{background:var(--wash)}
.details section{max-width:51rem;padding-block:2.5rem}
dt{flex:0 0 5em;color:var(--muted)}
dd{flex:1;min-width:0}
footer{padding-block:1.7rem 2.4rem;color:var(--muted);font-size:.8rem}
@media(max-width:650px){
  .wrap{width:88%}
  .cover{grid-template-columns:1fr;padding:1rem 0 2rem;text-align:center}
  .flowers{grid-row:1;width:min(58%,13rem);margin:0 auto 1rem}
  .imprint{justify-content:center;font-size:.8rem}
  .imprint::before,.imprint::after{content:"";flex:none;width:1.35rem;border-top:1px solid var(--accent)}
  h1{font-size:clamp(1.75rem,9vw,calc(var(--name-max)*1.35))}
  section{grid-template-columns:minmax(0,1fr);gap:.8rem}
  section+section{padding-top:1.65rem;margin-top:1.65rem}
  .row{gap:.5rem}
  .action{flex:auto}
}
`;

function contactSection(ctx: SkeletonContext): string {
  if (!ctx.contactRows.length) return "";
  const rows = ctx.contactRows
    .map((row) => `<div class="row"><dt>${CONTACT_LABELS[row.kind]}</dt><dd>${row.valueHtml}</dd></div>`)
    .join("");
  return `<div class="details"><section class="wrap"><h2>ご案内</h2><dl>${rows}</dl></section></div>`;
}

function body(ctx: SkeletonContext): string {
  const headings = headingsForVenue(ctx.venueKind, HEADINGS);
  const imprint = [ctx.areaFull, ctx.word].filter(Boolean).join("　／　");
  const photo = ctx.photo
    ? `<figure class="photo"><img src="${ctx.photo.srcHtml}" alt="${ctx.photo.altHtml}" loading="eager" decoding="async"></figure>`
    : "";
  const highlights = ctx.highlights.length
    ? `<section><h2>${headings.highlights}</h2><ul class="points">${ctx.highlights.map((item) => `<li>${item}</li>`).join("")}</ul></section>`
    : "";
  const menu = ctx.menuItems.length
    ? `<section><h2>メニュー・料金</h2><ul>${renderMenuItems(ctx.menuItems)}</ul></section>`
    : "";

  return `<header class="wrap cover">
  <div>
    ${imprint ? `<p class="imprint">${imprint}</p>` : ""}
    <h1>${ctx.storeName}</h1>
    ${ctx.tagline ? `<p class="tagline">${ctx.tagline}</p>` : ""}
    ${ctx.lead ? `<p class="lead">${ctx.lead}</p>` : ""}
  </div>
  ${FLOWERS}
</header>
<main>
  <div class="wrap">
    ${ctx.isSample ? `<p class="sample-notice">${ctx.sampleNoticeHtml}</p>` : ""}
    ${photo}
  </div>
  <div class="wrap pages">
    <section><h2>${headings.about}</h2><div><p>${ctx.headline}</p><p>${ctx.about}</p></div></section>
    ${highlights}
    ${menu}
    <section><h2>${headings.closing}</h2><div><p>${ctx.closing}</p>${renderActionLinks(ctx.actions, "actions", "action")}</div></section>
  </div>
  ${contactSection(ctx)}
</main>
<footer class="wrap">${footerHtml(ctx.isSample, ctx.venueKind, ctx.sampleSource)}</footer>`;
}

export const OSHIBANA: Skeleton = {
  key: "押し花",
  industries: ["美容・サロン", "教室・スクール"],
  palettes: PALETTES,
  headings: HEADINGS,
  contactLabels: CONTACT_LABELS,
  headlines: HEADLINES,
  css: CSS,
  body,
};
