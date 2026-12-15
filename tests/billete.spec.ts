import { expect, test } from "@playwright/test";
import sharp from "sharp";
import { billete } from "../src/lib/billete";
import { billeteImg } from "../src/lib/notion/images";

/*
 * The banknote print (src/lib/billete.ts): the picture's light survives, a
 * guilloché net runs over everything, and only route images get it.
 */

const flat = (color: string) =>
  sharp({ create: { width: 200, height: 120, channels: 3, background: color } })
    .png()
    .toBuffer();

// Half dark, half light, so the contrast stretch has something to work with
const halves = () =>
  sharp({ create: { width: 200, height: 120, channels: 3, background: "#ffffff" } })
    .composite([{ input: { create: { width: 100, height: 120, channels: 3, background: "#202020" } }, left: 0, top: 0 }])
    .png()
    .toBuffer();

/** Mean and spread of the light (0–1) in a column range */
async function light(input: Buffer, from: number, to: number) {
  const { data, info } = await (await billete(input, { width: 200 }))
    .toColourspace("b-w")
    .raw()
    .toBuffer({ resolveWithObject: true });
  const values: number[] = [];
  for (let y = 0; y < info.height; y++) {
    for (let x = from; x < to; x++) values.push(data[y * info.width + x] / 255);
  }
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const spread = Math.sqrt(values.reduce((a, b) => a + (b - mean) ** 2, 0) / values.length);
  return { mean, spread };
}

test.describe("billete", () => {
  test("the picture's light survives", async () => {
    const input = await halves();
    const dark = await light(input, 0, 90);
    const bright = await light(input, 110, 200);
    expect(bright.mean - dark.mean).toBeGreaterThan(0.4);
  });

  test("a flat photo gets the net over it", async () => {
    const { spread } = await light(await flat("#a0a0a0"), 0, 200);
    expect(spread).toBeGreaterThan(0.04);
  });

  test("keeps the size asked for, and the photo's proportions otherwise", async () => {
    const input = await flat("#808080");
    const free = await (await billete(input, { width: 100 })).png().toBuffer();
    expect(await sharp(free).metadata()).toMatchObject({ width: 100, height: 60 });
    const card = await (await billete(input, { width: 66, height: 84 })).png().toBuffer();
    expect(await sharp(card).metadata()).toMatchObject({ width: 66, height: 84 });
  });

  test("route images get the print, at every width", () => {
    const attrs = billeteImg("/api/notion-image/0123456789abcdef0123456789abcdef?w=960&v=abc");
    expect(attrs.src).toBe("/api/notion-image/0123456789abcdef0123456789abcdef?w=960&v=abc&fx=billete");
    expect(attrs.srcset).toContain("?w=320&v=abc&fx=billete 320w");
  });

  test("other images stay as they are", () => {
    expect(billeteImg("https://example.com/a.jpg")).toEqual({ src: "https://example.com/a.jpg", srcset: undefined });
  });
});
