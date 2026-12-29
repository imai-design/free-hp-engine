import { footerHtml, renderActionLinks, renderContactRows, renderMenuItems } from "../parts.ts";
import type { Palette, Skeleton, SkeletonContext } from "../types.ts";
import { headingsForVenue } from "../venue.ts";

const HEADINGS = { about: "仕事のご案内", highlights: "大切にしていること", closing: "ご相談の前に" };
const LABELS = { phone: "電話", address: "所在地", hours: "営業時間" };

function palette(key: string, temp: Palette["temp"], paper: string, ink: string, sub: string, accent: string): Palette {
  return { key, temp, mark: ink, vars: { paper, ink, sub, accent } };
}

const PALETTES: readonly Palette[] = [
  palette("弁柄", "warm", "#FFF6E6", "#39281F", "#715442", "#A33C1E"),
  palette("藍墨", "calm", "#F8F5EB", "#132F40", "#455E68", "#A33A1C"),
  palette("青竹", "fresh", "#F1F9F1", "#123932", "#45615A", "#14674F"),
  palette("山吹", "lively", "#FFF4C9", "#302817", "#675334", "#9D370D"),
  palette("葡萄茶", "moody", "#FAEFF1", "#3D2233", "#6A4D5C", "#862D55"),
];

// 写真がないときだけ、家の立面図を飾りとして添える。店舗写真や実績の代わりにはしない。
const ELEVATION = `<svg class="drawing" aria-hidden="true" viewBox="0 0 400 244" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">
  <defs>
    <pattern id="lattice" width="6" height="12" patternUnits="userSpaceOnUse">
      <path d="M3 0v12" stroke-width="1.4"/>
    </pattern>
    <pattern id="tiles" width="9" height="24" patternUnits="userSpaceOnUse" patternTransform="skewX(-22)">
      <path d="M3 0v24" stroke-width="1.2"/>
    </pattern>
  </defs>
  <circle class="sun" cx="290" cy="76" r="54" stroke="none"/>
  <g stroke-width="1">
    <path d="M24 56h53M24 201h352M33 44v169M83 196v38m234-38v38M70 224h260"/>
    <path d="M28 61l10-10m-10 155 10-10m40 33 10-10m224 10 10-10" stroke-width="2"/>
    <path d="M63 86h271M177 33v181" stroke-dasharray="6 5"/>
  </g>
  <g class="walls">
    <path d="M83 201V109l94-53 103 53v92Z"/>
    <path d="M177 56h100l66 60H222Z"/>
    <path d="M177 56h100l66 60H222Z" fill="url(#tiles)"/>
    <path d="M177 56l88 60h52v85H177Z"/>
    <path d="M177 56l88 60h52v85H177Z" fill="url(#lattice)"/>
    <path d="M66 116l111-72 111 72h-19l-92-59-92 59Z"/>
    <path d="M70 118h218M185 48h97l7 6h-95M283 116h61v5h-61Z"/>
    <path d="M88 107h178v94H88Z"/>
    <path d="M112 107v94m70-94v94m58-94v94M88 130h178M88 188h94m58 0h26"/>
    <path d="M98 139h74v36H98Zm94-3h38v65h-38Z" fill="url(#lattice)"/>
    <path d="M135 139v36m-37-18h74m39-21v65m-19-16h38M147 95h60m-30-25v37"/>
    <path d="M77 122h201l-9 9H86Z"/>
    <path d="M299 201l-4-18h23l-4 18ZM307 183v-23m0 13q-16-3-15-14 13 0 15 14Zm0 4q17-3 15-14-12 0-15 14Z"/>
  </g>
</svg>`;

const CSS = `
*{box-sizing:border-box}
body{margin:0;background:var(--paper);color:var(--ink);font-family:system-ui,"Hiragino Kaku Gothic ProN","Yu Gothic",sans-serif;
  line-height:1.95;overflow-wrap:anywhere;line-break:strict}
main{width:min(100% - 2.5rem,64rem);margin:auto;padding:clamp(1.2rem,4vw,3rem) 0}
a{color:inherit;text-underline-offset:.25em}
a:focus-visible{outline:3px solid currentColor;outline-offset:3px}
p,h1,h2,ul,figure{margin:0}
ul{padding:0;list-style:none}
.mast{display:flex;align-items:center;gap:1em;color:var(--accent);font-size:.85rem;font-weight:650;letter-spacing:.08em}
.mast::before{content:"";flex:none;width:1.7rem;height:1.15rem;border:solid currentColor;border-width:0 0 .32rem .32rem}
.mast p{display:flex;flex-wrap:wrap;gap:0 1.1em;line-height:1.6;min-width:0}
.mast::after{content:"";flex:1;height:.8rem;border-top:2px solid currentColor;
  background:repeating-linear-gradient(90deg,currentColor 0 1px,transparent 1px 40px) top left/100% 100% no-repeat,
  repeating-linear-gradient(90deg,currentColor 0 1px,transparent 1px 8px) top left/100% 48% no-repeat}
.hero{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:3%;align-items:center;
  padding:clamp(2rem,5vw,4rem) 0}
h1,h2,.tagline{font-family:"Yu Mincho","Hiragino Mincho ProN",serif}
h1{font-size:clamp(1.8rem,5.8vw,4.3rem);letter-spacing:.05em;line-height:1.4;text-wrap:balance}
.tagline{margin-top:.9rem;font-size:clamp(1.05rem,2.1vw,1.4rem);font-weight:600;line-height:1.7}
.lead{color:var(--sub);margin-top:.7rem;font-size:.94rem;text-wrap:balance}
.drawing,.photo img{display:block;width:100%;height:auto}
.sun{fill:var(--accent)}
.walls{fill:var(--paper)}
.photo{width:100%;max-width:var(--photo-max);margin:auto}
.photo img{aspect-ratio:var(--photo-aspect);object-fit:cover}
.contact{display:flex;flex-wrap:wrap;gap:1rem 2rem;background:var(--ink);color:var(--paper);padding:1.3rem clamp(1rem,4vw,2rem)}
.detail{flex:1 1 14rem;font-size:.96rem}
.label,.v{display:block}
.label{font-size:.78rem;letter-spacing:.2em}
.v{font-weight:600}
.v a{display:inline-block;min-height:44px;padding-block:.45rem}
.v a[href^="tel:"]{padding-block:0;font-size:clamp(1.22rem,3vw,1.65rem);font-variant-numeric:tabular-nums;letter-spacing:.025em}
.actions{display:flex;gap:.8rem;flex-wrap:wrap;margin-top:1rem}
.action{min-height:44px;padding:.4rem 1.3rem;color:var(--accent);border:1px solid;text-decoration:none;font-weight:600}
.action:hover{text-decoration:underline}
.sample-notice{color:var(--sub);margin-top:1.4rem;font-size:.88rem}
section{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2fr);gap:1.5rem;
  padding:clamp(1.7rem,4vw,2.7rem) 0;border-bottom:1px solid var(--ink)}
h2{display:flex;align-items:baseline;gap:.65em;font-size:1.14rem;letter-spacing:.05em;line-height:1.7}
h2::before{content:"";flex:none;width:.55em;height:.55em;border:solid var(--accent);border-width:3px 0 0 3px}
li+li{border-top:1px dotted var(--sub);margin-top:.6rem;padding-top:.6rem}
.menu__item{display:flex;flex-wrap:wrap;align-items:baseline;gap:.25em 1em}
.menu__price{margin-left:auto;color:var(--accent);font-variant-numeric:tabular-nums;font-weight:600}
footer{padding-top:1.4rem;color:var(--sub);font-size:.8rem}
@media(max-width:42rem){
  .mast{gap:.7em;font-size:.78rem;letter-spacing:.04em}
  .mast::after{min-width:2rem}
  .hero,section{grid-template-columns:minmax(0,1fr);gap:1rem}
  h1{font-size:clamp(1.8rem,10vw,3.2rem)}
  .drawing{width:min(100%,17rem);margin:auto}
  .hero{padding:1.7rem 0 1.1rem}
  .contact{gap:.6rem}
  .detail{flex-basis:100%}
}
`;

function body(ctx: SkeletonContext): string {
  const headings = headingsForVenue(ctx.venueKind, HEADINGS);
  const visual = ctx.photo
    ? `<figure class="photo"><img src="${ctx.photo.srcHtml}" alt="${ctx.photo.altHtml}" decoding="async"></figure>`
    : ELEVATION;
  const contact = ctx.contactRows.length
    ? `<div class="contact">${renderContactRows(ctx.contactRows, LABELS, "detail", "label")}</div>`
    : "";
  const highlights = ctx.highlights.length
    ? `<section><h2>${headings.highlights}</h2><ul>${ctx.highlights.map((item) => `<li>${item}</li>`).join("")}</ul></section>`
    : "";
  const menu = ctx.menuItems.length
    ? `<section><h2>料金表</h2><ul>${renderMenuItems(ctx.menuItems)}</ul></section>`
    : "";
  return `<main>
  <div class="mast"><p>${[ctx.areaFull, ctx.word].filter(Boolean).map((text) => `<span>${text}</span>`).join("")}</p></div>
  <header class="hero">
    <div>
      <h1>${ctx.headline}</h1>
      ${ctx.tagline ? `<p class="tagline">${ctx.tagline}</p>` : ""}
      ${ctx.lead ? `<p class="lead">${ctx.lead}</p>` : ""}
    </div>
    ${visual}
  </header>
  ${contact}
  ${renderActionLinks(ctx.actions, "actions", "action")}
  ${ctx.isSample ? `<p class="sample-notice">${ctx.sampleNoticeHtml}</p>` : ""}
  <section><h2>${headings.about}</h2><p>${ctx.about}</p></section>
  ${highlights}
  ${menu}
  <section><h2>${headings.closing}</h2><p>${ctx.closing}</p></section>
  <footer>${footerHtml(ctx.isSample, ctx.venueKind, ctx.sampleSource)}</footer>
</main>`;
}

export const SASHIGANE: Skeleton = {
  key: "指矩",
  industries: ["修理・住まいのサービス"],
  palettes: PALETTES,
  headings: HEADINGS,
  contactLabels: LABELS,
  headlines: [({ store }) => store],
  css: CSS,
  body,
};
