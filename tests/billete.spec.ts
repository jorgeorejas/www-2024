import { expect, test } from "@playwright/test";
import sharp from "sharp";
import { billete } from "../src/lib/billete";
import { billeteImg } from "../src/lib/notion/images";

/*
 * The banknote engraving (src/lib/billete.ts): darker photos take more ink,
 * the web version is ink on transparent, and only route images get it.
 */

const flat = (grey: number) =>
  sharp({ create: { width: 200, height: 120, channels: 3, background: { r: grey, g: grey, b: grey } } })
    .png()
    .toBuffer();

// Half dark, half light, so the contrast stretch has something to work with
const halves = () =>
  sharp({ create: { width: 200, height: 120, channels: 3, background: "#ffffff" } })
    .composite([{ input: { create: { width: 100, height: 120, channels: 3, background: "#202020" } }, left: 0, top: 0 }])
    .png()
    .toBuffer();

/** Mean ink (0–1) in a column range of an ink-on-transparent render */
async function ink(input: Buffer, from: number, to: number) {
  const { data, info } = await (await billete(input, { width: 200, transparent: true }))
    .raw()
    .toBuffer({ resolveWithObject: true });
  let sum = 0;
  let n = 0;
  for (let y = 0; y < info.height; y++) {
    for (let x = from; x < to; x++) {
      sum += data[(y * info.width + x) * 4 + 3] / 255;
      n++;
    }
  }
  return sum / n;
}

test.describe("billete", () => {
  test("shadows take more ink than highlights", async () => {
    const input = await halves();
    const dark = await ink(input, 0, 90);
    const light = await ink(input, 110, 200);
    expect(dark).toBeGreaterThan(0.6);
    expect(light).toBeLessThan(0.2);
    // Even the whites keep their hairlines: it's a banknote, not a blank
    expect(light).toBeGreaterThan(0);
  });

  test("keeps the size asked for, and the photo's proportions otherwise", async () => {
    const input = await flat(128);
    const free = await (await billete(input, { width: 100 })).png().toBuffer();
    expect(await sharp(free).metadata()).toMatchObject({ width: 100, height: 60 });
    const card = await (await billete(input, { width: 66, height: 84 })).png().toBuffer();
    expect(await sharp(card).metadata()).toMatchObject({ width: 66, height: 84 });
  });

  test("route images get the engraving and the colour photo for hover", () => {
    const attrs = billeteImg("/api/notion-image/0123456789abcdef0123456789abcdef?w=960&v=abc");
    expect(attrs.src).toBe("/api/notion-image/0123456789abcdef0123456789abcdef?w=960&v=abc&fx=billete");
    expect(attrs.srcset).toContain("?w=320&v=abc&fx=billete 320w");
    expect(attrs.style).toBe("--photo:url(\"/api/notion-image/0123456789abcdef0123456789abcdef?w=640&v=abc\")");
  });

  test("other images stay as they are", () => {
    expect(billeteImg("https://example.com/a.jpg")).toEqual({ src: "https://example.com/a.jpg", srcset: undefined });
  });
});
