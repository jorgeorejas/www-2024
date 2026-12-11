import caveat700 from "./fonts/Caveat-700.woff?inline";
import onest400 from "./fonts/Onest-400.woff?inline";
import onest500 from "./fonts/Onest-500.woff?inline";
import unbounded700 from "./fonts/Unbounded-700.woff?inline";

/*
 * The site's fonts for the share images, inlined into the server bundle
 * (satori reads WOFF, not WOFF2, and a function can't read /public):
 * Unbounded for titles, Onest for text, Caveat for the pen corrections.
 * They're the site's variable WOFF2s (Fontsource, Latin) pinned to one
 * weight each with fontTools' instancer.
 */

const bytes = (dataUrl: string) => Buffer.from(dataUrl.slice(dataUrl.indexOf(",") + 1), "base64");

export const OG_FONTS = [
  { name: "Unbounded", data: bytes(unbounded700), weight: 700 as const, style: "normal" as const },
  { name: "Onest", data: bytes(onest400), weight: 400 as const, style: "normal" as const },
  { name: "Onest", data: bytes(onest500), weight: 500 as const, style: "normal" as const },
  { name: "Caveat", data: bytes(caveat700), weight: 700 as const, style: "normal" as const },
];
