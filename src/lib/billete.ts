import sharp from "sharp";

/*
 * The "billete" filter: a photo printed like a banknote. The picture stays
 * whole and keeps part of its colour, toned towards a blue ink, and a fine
 * guilloché net (two families of curved lines that cross and drift, like the
 * security pattern on a note) runs over all of it. The lines thicken in the
 * shadows and thin out in the light, so the net draws the picture too.
 *
 * It runs once per size on the server (/api/notion-image with fx=billete, and
 * the share cards), and the CDN keeps the result, so the per-pixel loop below
 * is fine in plain JS.
 */

/** Banknote blue for the shadows and the lines */
export const BILLETE_INK = "#1d3461";
export const BILLETE_PAPER = "#fbfaf6";

const hex = (color: string) => [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16)) as [number, number, number];

export interface BilleteOptions {
  /** Output width; the height follows the photo unless set */
  width: number;
  height?: number;
}

const clamp01 = (n: number) => (n < 0 ? 0 : n > 1 ? 1 : n);

/** How much of the photo's own colour survives (0: pure ink duotone) */
const COLOUR = 0.5;

/** The photo as a banknote print (raw RGB), ready for sharp to encode */
export async function billete(input: Buffer, options: BilleteOptions) {
  const photo = await sharp(input)
    .rotate()
    .resize({
      width: options.width,
      height: options.height,
      fit: options.height ? "cover" : "inside",
      withoutEnlargement: !options.height,
    })
    .flatten({ background: "#ffffff" })
    .removeAlpha()
    .toColourspace("srgb")
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width: W, height: H } = photo.info;
  const rgb = photo.data;

  // Light, with local contrast so dark photos still show the net
  const tone = await sharp(rgb, { raw: { width: W, height: H, channels: 3 } })
    .toColourspace("b-w")
    .normalise({ lower: 1, upper: 99 })
    // (the window can't be bigger than a tiny image)
    .clahe({ width: Math.min(64, W - 1), height: Math.min(64, H - 1), maxSlope: 2 })
    .extractChannel(0)
    .raw()
    .toBuffer();

  // Fine net: about 170 lines across, never under 2.5 px
  const pitch = Math.max(2.5, W / 170);
  const [ir, ig, ib] = hex(BILLETE_INK);
  const [pr, pg, pb] = hex(BILLETE_PAPER);
  const out = Buffer.alloc(W * H * 3);

  // Two families of lines, about 35° either side of horizontal, each bent by
  // its own slow waves. The bends stay gentle (slope well under 1) so the
  // lines never fold back on themselves: they curve, cross, and make the net.
  const span = Math.max(W, H);
  const f = (n: number) => (2 * Math.PI) / (span * n);
  const bend = pitch * 7;
  const tilt = Math.tan(0.6);

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      const o = i * 3;
      const light = tone[i] / 255;
      const dark = 1 - light;

      // Colour: half the photo's own, half a blue duotone of its light
      const grey = 0.299 * rgb[o] + 0.587 * rgb[o + 1] + 0.114 * rgb[o + 2];
      const sat = 0.75; // a little less saturated, like printed ink
      const cr = grey + (rgb[o] - grey) * sat;
      const cg = grey + (rgb[o + 1] - grey) * sat;
      const cb = grey + (rgb[o + 2] - grey) * sat;
      const r = (ir + (pr - ir) * light) * (1 - COLOUR) + cr * COLOUR;
      const g = (ig + (pg - ig) * light) * (1 - COLOUR) + cg * COLOUR;
      const b = (ib + (pb - ib) * light) * (1 - COLOUR) + cb * COLOUR;

      // Guilloché: each line family is a level set of a bent field
      const wa = bend * (Math.sin(x * f(0.45) + y * f(0.7)) + 0.6 * Math.sin(y * f(0.33) - x * f(0.9)));
      const wb = bend * (Math.sin(x * f(0.52) - y * f(0.6) + 1.7) + 0.6 * Math.sin(y * f(0.4) + x * f(0.8) + 0.4));
      const half = (0.12 + 0.35 * dark) * pitch * 0.5;
      let net = 0;
      for (const v of [y + x * tilt + wa, y - x * tilt + wb]) {
        const ph = v / pitch - Math.floor(v / pitch);
        const line = clamp01(half - Math.abs(ph - 0.5) * pitch + 0.5);
        net = 1 - (1 - net) * (1 - line);
      }

      // Lines take the colour towards the ink; between them, towards paper
      const up = 0.18 * light;
      const down = 0.5;
      const mix = (c: number, ink: number, paper: number) =>
        Math.round((c + (paper - c) * up) * (1 - net) + (c + (ink - c) * down) * net);
      out[o] = mix(r, ir, pr);
      out[o + 1] = mix(g, ig, pg);
      out[o + 2] = mix(b, ib, pb);
    }
  }

  return sharp(out, { raw: { width: W, height: H, channels: 3 } });
}
