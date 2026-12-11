// Náutico brand kit: business card, social banners, avatar and post
// templates, drawn from the same fonts and signal flags as the site.
//
//   node docs/brand/kit/build.mjs
//
// Each piece is an HTML page (fonts inlined, flags from src/lib/flags.ts)
// that headless Chrome turns into a PNG at its exact size, plus a print PDF
// for the business card (85 × 55 mm with 3 mm bleed). Output goes next to
// this file, in out/. Set CHROME to the browser binary if it isn't the usual
// macOS path.

import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "../../..");
const out = join(here, "out");
const tmp = join(out, ".html");
mkdirSync(tmp, { recursive: true });

const { callSign, flagSvg, PAPER_WHITE, FLAG_WHITE } = await import(pathToFileURL(join(root, "src/lib/flags.ts")).href);

const CHROME =
  process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const C = {
  paper: "#fbfaf7",
  ink: "#14213d",
  inkSoft: "#2e3650",
  mute: "#5f6675",
  blue: "#1d3f8f",
  red: "#c8102e",
  yellow: "#f2b705",
  rule: "#dfe1e6",
  night: "#0e1626",
};

const ME = {
  name: "Jorge Orejas",
  role: "Desarrollador y emprendedor",
  web: "jorgeorejas.com",
  email: "soy@jorgeorejas.com",
};

const font = (pkg, file) =>
  `data:font/woff2;base64,${readFileSync(join(root, "node_modules/@fontsource-variable", pkg, "files", file)).toString("base64")}`;
const FONTS = `
@font-face { font-family: "Unbounded"; font-weight: 200 900; src: url(${font("unbounded", "unbounded-latin-wght-normal.woff2")}) format("woff2"); }
@font-face { font-family: "Onest"; font-weight: 100 900; src: url(${font("onest", "onest-latin-wght-normal.woff2")}) format("woff2"); }
@font-face { font-family: "Onest"; font-weight: 100 900; src: url(${font("onest", "onest-latin-ext-wght-normal.woff2")}) format("woff2"); unicode-range: U+0100-024F, U+1E00-1EFF; }
`;

/** A row of flags; `gap` and `width` in any CSS unit. No border: on paper
 * the flags' white is tinted so they read; on navy it stays pure white. */
const flags = (letters, width, gap = "0.12em", ground = "paper") =>
  `<span class="flags" style="gap:${gap}">${[...letters]
    .map((c) =>
      c === " "
        ? `<span style="width:${width}"></span>`
        : `<span class="flag" style="width:${width}">${flagSvg(c, 10, ground === "navy" ? FLAG_WHITE : PAPER_WHITE).replace(/width="\d+" height="\d+"/, 'width="100%" height="100%"')}</span>`,
    )
    .join("")}</span>`;

/** Flags hanging from a line, the way a ship is dressed overall */
const dressingLine = (letters, { flag, gap, line, tie }) => `
<div class="dress" style="--flag:${flag};--gap:${gap};--line:${line};--tie:${tie}">
  <div class="dress-line"></div>
  <div class="dress-flags">${[...letters]
    .map((c) =>
      c === " "
        ? `<span class="dress-space"></span>`
        : `<span class="dress-flag"><i></i>${flagSvg(c, 10, FLAG_WHITE).replace(/width="\d+" height="\d+"/, 'width="100%" height="100%"')}</span>`,
    )
    .join("")}</div>
</div>`;

const BASE = `
${FONTS}
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: 100%; height: 100%; }
body { font-family: "Onest", sans-serif; color: ${C.ink}; -webkit-font-smoothing: antialiased; }
.display { font-family: "Unbounded", sans-serif; font-weight: 700; letter-spacing: -0.025em; line-height: 1; }
.flags { display: inline-flex; vertical-align: middle; }
.flag { display: block; aspect-ratio: 10 / 8; }
.flag svg { display: block; }
.dress { position: relative; width: 100%; }
.dress-line { height: var(--line); background: currentColor; opacity: 0.55; }
.dress-flags { display: flex; justify-content: center; gap: var(--gap); }
.dress-flag { position: relative; display: block; width: var(--flag); aspect-ratio: 10 / 8; margin-top: var(--tie); }
.dress-flag i { position: absolute; left: 0; top: calc(var(--tie) * -1); width: var(--line); height: var(--tie); background: currentColor; opacity: 0.55; }
.dress-flag svg { display: block; }
.dress-space { width: calc(var(--flag) * 0.6); }
`;

const page = (css, body) =>
  `<!doctype html><html lang="es"><head><meta charset="utf-8"><style>${BASE}${css}</style></head><body>${body}</body></html>`;

// ---------------------------------------------------------------- pieces

const pieces = [];
const png = (name, width, height, html) => pieces.push({ name, width, height, html });

// Business card, 85 × 55 mm + 3 mm bleed each side
const BLEED = 3;
const cardCss = (bg, fg) => `
@page { size: ${85 + BLEED * 2}mm ${55 + BLEED * 2}mm; margin: 0; }
body { background: ${bg}; color: ${fg}; }
.safe { position: absolute; left: ${BLEED + 5}mm; top: ${BLEED + 5}mm; right: ${BLEED + 5}mm; bottom: ${BLEED + 5}mm; display: flex; flex-direction: column; justify-content: space-between; }
`;
const cardFront = page(
  cardCss(C.paper, C.ink) +
    `
.top { display: flex; justify-content: space-between; align-items: flex-start; }
.name { font-size: 13.5pt; }
.role { margin-top: 1.6mm; font-size: 7.4pt; font-weight: 500; color: ${C.inkSoft}; }
.links { font-size: 7pt; line-height: 1.55; color: ${C.blue}; text-align: right; }
.bottom { display: flex; justify-content: space-between; align-items: flex-end; }
`,
  `<div class="safe">
    <div class="top">${flags("JO", "7.5mm", "0.8mm")}</div>
    <div class="bottom">
      <div><div class="display name">${ME.name}</div><div class="role">${ME.role}</div></div>
      <div class="links">${ME.email}<br>${ME.web}</div>
    </div>
  </div>`,
);
const cardBack = page(
  cardCss(C.ink, C.paper) +
    `
.safe { justify-content: center; align-items: center; gap: 4mm; }
.web { font-size: 7pt; letter-spacing: 0.04em; opacity: 0.75; }
.dress { color: ${C.paper}; }
`,
  `<div class="safe">
    ${flags("JO", "16mm", "1.6mm", "navy")}
    <div class="web">${ME.web}</div>
  </div>`,
);

// LinkedIn banner, 1584 × 396. LinkedIn covers the bottom-left corner with
// the profile photo, so everything sits on the right two thirds.
png(
  "linkedin-banner",
  1584,
  396,
  page(
    `body { background: ${C.ink}; color: ${C.paper}; position: relative; overflow: hidden; }
.dress { position: absolute; top: 46px; left: 0; color: ${C.paper}; }
.copy { position: absolute; right: 72px; bottom: 54px; text-align: right; }
.line { font-size: 46px; }
.sub { margin-top: 14px; font-size: 20px; font-weight: 500; color: #cfd4df; }
.sub b { color: ${C.paper}; font-weight: 600; }`,
    `${dressingLine("JORGE OREJAS", { flag: "62px", gap: "12px", line: "2px", tie: "14px" })}
    <div class="copy">
      <div class="display line">Desarrollador y emprendedor</div>
      <div class="sub">IA, growth y producto · <b>${ME.web}</b></div>
    </div>`,
  ),
);

// X / Twitter header, 1500 × 500 (the avatar sits bottom-left, like LinkedIn)
png(
  "x-header",
  1500,
  500,
  page(
    `body { background: ${C.ink}; color: ${C.paper}; position: relative; overflow: hidden; }
.dress { position: absolute; top: 70px; left: 0; color: ${C.paper}; }
.copy { position: absolute; right: 64px; bottom: 58px; text-align: right; }
.line { font-size: 40px; }
.sub { margin-top: 12px; font-size: 20px; font-weight: 500; color: #cfd4df; }`,
    `${dressingLine("JORGE OREJAS", { flag: "66px", gap: "12px", line: "2px", tie: "16px" })}
    <div class="copy"><div class="display line">Desarrollador y emprendedor</div><div class="sub">${ME.web}</div></div>`,
  ),
);

// Profile picture, 800 × 800, safe inside the circle crop
const avatar = (name, bg, ground) =>
  png(
    name,
    800,
    800,
    page(
      `body { background: ${bg}; display: grid; place-items: center; }`,
      flags("JO", "236px", "22px", ground),
    ),
  );
avatar("avatar-marino", C.ink, "navy");
avatar("avatar-papel", C.paper, "paper");

// Post templates: an article as it would be shared, with its call sign
const article = { title: "Entre la idea y la ejecución", lede: "El valor escondido entre pensar y hacer, y cómo acortar esa distancia.", meta: "Blog · 2 min de lectura" };
const post = (name, width, height, { titleSize, pad, flagW }) =>
  png(
    name,
    width,
    height,
    page(
      `body { background: ${C.paper}; position: relative; padding: ${pad}px; display: flex; flex-direction: column; justify-content: space-between; }
.head { display: flex; align-items: center; gap: 18px; font-size: 30px; }
.head .display { font-size: 34px; }
.title { margin-top: 34px; font-size: ${titleSize}px; line-height: 1.02; letter-spacing: -0.035em; }
.lede { margin-top: 30px; font-size: 38px; line-height: 1.35; color: ${C.blue}; max-width: 90%; }
.meta { margin-top: 24px; font-size: 26px; color: ${C.mute}; }
.foot { display: flex; justify-content: space-between; align-items: flex-end; font-size: 26px; color: ${C.mute}; }
.bar { position: absolute; left: 0; right: 0; bottom: 0; height: 18px; background: ${C.ink}; }`,
      `<div class="head">${flags("JO", "46px", "4px")}<span class="display">${ME.name}</span></div>
      <div>
        ${flags(callSign(article.title), `${flagW}px`, "8px")}
        <div class="display title">${article.title}</div>
        <div class="lede">${article.lede}</div>
        <div class="meta">${article.meta}</div>
      </div>
      <div class="foot"><span>${ME.web}/blog</span></div>
      <div class="bar"></div>`,
    ),
  );
post("instagram-post", 1080, 1350, { titleSize: 104, pad: 80, flagW: 96 });
post("instagram-story", 1080, 1920, { titleSize: 118, pad: 96, flagW: 112 });

// ---------------------------------------------------------------- render

const run = (args) => execFileSync(CHROME, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-first-run", "--no-default-browser-check", ...args], { stdio: "pipe" });

for (const { name, width, height, html } of pieces) {
  const file = join(tmp, `${name}.html`);
  writeFileSync(file, html);
  run([`--window-size=${width},${height}`, "--force-device-scale-factor=1", `--screenshot=${join(out, `${name}.png`)}`, pathToFileURL(file).href]);
  console.log(`${name}.png  ${width}×${height}`);
}

// The card: a two-page print PDF (front, back). Each side is its own page in
// an iframe, so their styles never mix.
const W_MM = 85 + BLEED * 2;
const H_MM = 55 + BLEED * 2;
const sides = [
  ["tarjeta-frente", cardFront],
  ["tarjeta-dorso", cardBack],
].map(([name, html]) => {
  const file = join(tmp, `${name}.print.html`);
  writeFileSync(file, html);
  return `<iframe src="${pathToFileURL(file).href}"></iframe>`;
});
const pdfFile = join(tmp, "tarjeta.html");
writeFileSync(
  pdfFile,
  `<!doctype html><html><head><meta charset="utf-8"><style>
@page { size: ${W_MM}mm ${H_MM}mm; margin: 0; }
* { margin: 0; padding: 0; }
iframe { display: block; width: ${W_MM}mm; height: ${H_MM}mm; border: 0; break-after: page; }
</style></head><body>${sides.join("")}</body></html>`,
);
run(["--no-pdf-header-footer", "--virtual-time-budget=3000", "--allow-file-access-from-files", `--print-to-pdf=${join(out, "tarjeta-de-visita.pdf")}`, pathToFileURL(pdfFile).href]);
console.log(`tarjeta-de-visita.pdf  ${W_MM}×${H_MM} mm (85×55 + ${BLEED} mm bleed), 2 pages`);

// Headless Chrome won't make a window narrower than ~500 px, so the 600 dpi
// previews are drawn at full size with the page zoomed 6.25× (96 → 600 dpi)
const DPI = 600;
for (const [name, html] of [["tarjeta-frente", cardFront], ["tarjeta-dorso", cardBack]]) {
  const file = join(tmp, `${name}.html`);
  writeFileSync(file, html.replace("</style>", `html { zoom: ${DPI / 96}; }</style>`));
  const w = Math.round(((85 + BLEED * 2) / 25.4) * DPI);
  const h = Math.round(((55 + BLEED * 2) / 25.4) * DPI);
  run([`--window-size=${w},${h}`, "--force-device-scale-factor=1", `--screenshot=${join(out, `${name}.png`)}`, pathToFileURL(file).href]);
  console.log(`${name}.png  ${w}×${h} (${DPI} dpi)`);
}
