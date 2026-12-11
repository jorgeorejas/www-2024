/*
 * Náutico emblems: every entry hoists its call sign in International Code of
 * Signals flags. The call sign is the initials of the first three words of
 * the title that carry meaning (articles and prepositions skipped, accents
 * dropped): "Entre la idea y la ejecución" → EIE. Drawn as inline SVG, so
 * nothing has to be uploaded to Notion.
 */

const STOP = new Set([
  "de", "del", "la", "el", "los", "las", "y", "e", "o", "u", "en", "a", "al",
  "que", "por", "para", "con", "sin", "un", "una", "unos", "unas", "es", "lo",
  "the", "of", "and", "an", "to", "for", "in", "on",
]);

/** Up to `max` letters A–Z from the title's meaningful words */
export function callSign(title: string, max = 3): string {
  const plain = title.normalize("NFD").replace(/\p{M}/gu, "").toUpperCase();
  const words = plain.split(/[^A-Z0-9]+/).filter((w) => w && !STOP.has(w.toLowerCase()));
  const letters = words.map((w) => w[0]).filter((c) => /[A-Z]/.test(c));
  return (letters.length ? letters : ["J", "O", "R"]).slice(0, max).join("");
}

const R = "#c8102e";
const Y = "#f2b705";
const B = "#1d3f8f";
const K = "#14213d";
const W = "#ffffff";

// Each flag on a 10×8 board
const rect = (x: number, y: number, w: number, h: number, c: string) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
const poly = (pts: string, c: string) => `<polygon points="${pts}" fill="${c}"/>`;
const cross = (c: string) => `<path d="M0 0L10 8M10 0L0 8" stroke="${c}" stroke-width="1.6"/>`;

const SHAPES: Record<string, string> = {
  A: rect(0, 0, 5, 8, W) + poly("5,0 10,0 7.5,4 10,8 5,8", B),
  B: poly("0,0 10,0 7.5,4 10,8 0,8", R),
  C: [B, W, R, W, B].map((c, i) => rect(0, i * 1.6, 10, 1.6, c)).join(""),
  D: rect(0, 0, 10, 8, Y) + rect(0, 2, 10, 4, B),
  E: rect(0, 0, 10, 4, B) + rect(0, 4, 10, 4, R),
  F: rect(0, 0, 10, 8, W) + poly("5,0 10,4 5,8 0,4", R),
  G: [0, 1, 2, 3, 4, 5].map((i) => rect(i * (10 / 6), 0, 10 / 6, 8, i % 2 ? B : Y)).join(""),
  H: rect(0, 0, 5, 8, W) + rect(5, 0, 5, 8, R),
  I: rect(0, 0, 10, 8, Y) + `<circle cx="5" cy="4" r="2.2" fill="${K}"/>`,
  J: rect(0, 0, 10, 8, B) + rect(0, 8 / 3, 10, 8 / 3, W),
  K: rect(0, 0, 5, 8, Y) + rect(5, 0, 5, 8, B),
  L: rect(0, 0, 5, 4, Y) + rect(5, 0, 5, 4, K) + rect(0, 4, 5, 4, K) + rect(5, 4, 5, 4, Y),
  M: rect(0, 0, 10, 8, B) + cross(W),
  N: [0, 1, 2, 3].flatMap((i) => [0, 1, 2, 3].map((j) => rect(i * 2.5, j * 2, 2.5, 2, (i + j) % 2 ? W : B))).join(""),
  O: poly("0,0 10,0 10,8", R) + poly("0,0 10,8 0,8", Y),
  P: rect(0, 0, 10, 8, B) + rect(10 / 3, 8 / 3, 10 / 3, 8 / 3, W),
  Q: rect(0, 0, 10, 8, Y),
  R: rect(0, 0, 10, 8, R) + rect(4.2, 0, 1.6, 8, Y) + rect(0, 3.2, 10, 1.6, Y),
  S: rect(0, 0, 10, 8, W) + rect(10 / 3, 8 / 3, 10 / 3, 8 / 3, B),
  T: rect(0, 0, 10 / 3, 8, R) + rect(10 / 3, 0, 10 / 3, 8, W) + rect(20 / 3, 0, 10 / 3, 8, B),
  U: rect(0, 0, 5, 4, R) + rect(5, 0, 5, 4, W) + rect(0, 4, 5, 4, W) + rect(5, 4, 5, 4, R),
  V: rect(0, 0, 10, 8, W) + cross(R),
  W: rect(0, 0, 10, 8, B) + rect(10 / 6, 8 / 6, 20 / 3, 16 / 3, W) + rect(10 / 3, 8 / 3, 10 / 3, 8 / 3, R),
  X: rect(0, 0, 10, 8, W) + rect(4, 0, 2, 8, B) + rect(0, 3.2, 10, 1.6, B),
  Y:
    rect(0, 0, 10, 8, Y) +
    [0, 1, 2, 3, 4, 5].map((i) => `<path d="M${-8 + i * 3.4} 8L${i * 3.4} 0" stroke="${R}" stroke-width="1.1"/>`).join(""),
  Z: poly("0,0 10,0 5,4", Y) + poly("10,0 10,8 5,4", B) + poly("0,8 10,8 5,4", R) + poly("0,0 0,8 5,4", K),
};

/** One flag as an SVG string, `width` px wide (height is 4/5 of it) */
/**
 * White on paper: the flags' white is tinted navy so their outline reads on
 * the paper without a border. On navy grounds pass W (pure white).
 */
export const PAPER_WHITE = "#dfe3ec";
export const FLAG_WHITE = W;

export function flagSvg(letter: string, width = 12, white = PAPER_WHITE): string {
  const shape = (SHAPES[letter.toUpperCase()] ?? rect(0, 0, 10, 8, "#d9dbe0")).replaceAll(W, white);
  const h = Math.round(width * 0.8 * 10) / 10;
  return `<svg xmlns="http://www.w3.org/2000/svg" class="flag" width="${width}" height="${h}" viewBox="0 0 10 8" aria-hidden="true">${shape}</svg>`;
}
