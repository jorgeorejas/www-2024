import satori from "satori";
import sharp from "sharp";
import { billete } from "@lib/billete";
import { Card, OG_HEIGHT, OG_PHOTO, OG_WIDTH, type OgCard } from "./card";
import { OG_FONTS } from "./fonts";

/** The card as SVG (satori's output, before rasterizing) */
export async function cardSvg(card: OgCard): Promise<string> {
  return satori(Card(card), {
    width: OG_WIDTH,
    height: OG_HEIGHT,
    fonts: OG_FONTS,
  });
}

/**
 * The share image as a PNG. A 256-colour palette keeps it small (~35 KB, ~100
 * KB with a photo; WhatsApp skips previews over ~300 KB) and still looks the
 * same: the card is flat colours, and the photo only dithers a little.
 */
export async function renderCard(card: OgCard): Promise<Buffer> {
  return sharp(Buffer.from(await cardSvg(card)))
    .png({ palette: true, quality: 95, compressionLevel: 9 })
    .toBuffer();
}

/**
 * A page's photo, printed like a banknote (the same filter as the photos on
 * the site), as a JPEG data URI cropped for the card's print (satori can't
 * read WebP, which is what /api/notion-image serves). Undefined when it
 * fails: the card is still fine without it.
 */
export async function cardPhoto(
  src: string | undefined,
  origin: string,
): Promise<string | undefined> {
  if (!src) return undefined;
  try {
    const response = await fetch(new URL(src, origin), {
      signal: AbortSignal.timeout(6_000),
    });
    if (!response.ok) throw new Error(`${response.status}`);
    const engraved = await billete(Buffer.from(await response.arrayBuffer()), {
      width: OG_PHOTO.width * 2,
      height: OG_PHOTO.height * 2,
    });
    const jpeg = await engraved.jpeg({ quality: 88, mozjpeg: true }).toBuffer();
    return `data:image/jpeg;base64,${jpeg.toString("base64")}`;
  } catch (error) {
    console.warn(
      `[og] photo ${src} failed, drawing the card without it:`,
      error,
    );
    return undefined;
  }
}
