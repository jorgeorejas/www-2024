import sharp from "sharp";

/*
 * The "billete" filter: a photo redrawn like the engraving on a banknote.
 * Wavy lines run across the picture, swell where it's dark and bend with the
 * light (so faces and plates read in relief), and the deep shadows get a
 * second, crossed set of lines. Everything is one ink on paper.
 *
 * It runs once per size on the server (/api/notion-image with fx=billete, and
 * the share cards), and the CDN keeps the result, so the per-pixel loop below
 * is fine in plain JS.
 */

/** The site's ink (Flexoki base-900): the engraving, not the dollar green */
export const BILLETE_INK = "#282726";
export const BILLETE_PAPER = "#fbfaf6";

const hex = (color: string) => [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16)) as [number, number, number];

export interface BilleteOptions {
  /** Output width; the height follows the photo unless set */
  width: number;
  height?: number;
  /**
   * true: ink lines on transparent, so the page decides what shows between
   * them (paper, or the colour photo on hover). false: ink on paper.
   */
  transparent?: boolean;
}

const clamp01 = (n: number) => (n < 0 ? 0 : n > 1 ? 1 : n);

/** The photo as raw RGBA engraving, ready for sharp to encode */
export async function billete(input: Buffer, options: BilleteOptions) {
  const base = await sharp(input)
    .rotate()
    .resize({
      width: options.width,
      height: options.height,
      fit: options.height ? "cover" : "inside",
      withoutEnlargement: !options.height,
    })
    .flatten({ background: "#ffffff" })
    .toColourspace("b-w")
    .normalise({ lower: 2, upper: 98 })
    // Local contrast, so dark photos (night, games) don't fill in solid
    .clahe({ width: 48, height: 48, maxSlope: 3 })
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width: W, height: H } = base.info;
  // Line pitch: about 120 lines across, never under 3 px so they stay lines
  const pitch = Math.max(3, W / 120);
  const pitchB = pitch * 1.2;

  // The light, softened, bends the lines; the sharp copy sets their weight
  // A touch of blur so grain and noise don't break the lines
  const tone = await sharp(base.data, { raw: { width: W, height: H, channels: 1 } })
    .blur(Math.max(0.3, pitch * 0.25))
    .extractChannel(0)
    .raw()
    .toBuffer();
  const relief = await sharp(base.data, { raw: { width: W, height: H, channels: 1 } })
    .blur(Math.max(2, pitch * 4))
    .extractChannel(0)
    .raw()
    .toBuffer();

  const transparent = options.transparent ?? false;
  const [ir, ig, ib] = hex(BILLETE_INK);
  const [pr, pg, pb] = hex(BILLETE_PAPER);
  const out = Buffer.alloc(W * H * 4);

  // Crossed lines at about -55°
  const cosB = Math.cos(-0.96);
  const sinB = Math.sin(-0.96);
  const wave = (2 * Math.PI) / (pitch * 32);

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      // Light greys go to hairlines, so the paper shows and the picture reads
      const dark = Math.pow(clamp01((1 - tone[i] / 255 - 0.06) / 0.88), 1.1);
      const light = relief[i] / 255;

      // Main lines: gently wavy, pushed up and down by the light
      const v = y + pitch * 0.8 * Math.sin(x * wave + y * wave * 0.25) + pitch * 0.5 * light;
      const fa = v / pitch - Math.floor(v / pitch);
      // Never a full pitch wide: a thin gap of paper always survives
      const half = (0.05 + 0.8 * dark) * pitch * 0.5;
      const lineA = clamp01(half - Math.abs(fa - 0.5) * pitch + 0.5);

      // Cross-hatching, only in the shadows
      let lineB = 0;
      if (dark > 0.62) {
        const u = (x * cosB + y * sinB) / pitchB;
        const fb = u - Math.floor(u);
        const halfB = ((dark - 0.62) / 0.38) * pitchB * 0.3;
        lineB = clamp01(halfB - Math.abs(fb - 0.5) * pitchB + 0.5);
      }

      const ink = 1 - (1 - lineA) * (1 - lineB);
      const o = i * 4;
      if (transparent) {
        out[o] = ir;
        out[o + 1] = ig;
        out[o + 2] = ib;
        out[o + 3] = Math.round(ink * 255);
      } else {
        out[o] = Math.round(pr + (ir - pr) * ink);
        out[o + 1] = Math.round(pg + (ig - pg) * ink);
        out[o + 2] = Math.round(pb + (ib - pb) * ink);
        out[o + 3] = 255;
      }
    }
  }

  return sharp(out, { raw: { width: W, height: H, channels: 4 } });
}
