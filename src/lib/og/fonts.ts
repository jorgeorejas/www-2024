import caveat700 from "./fonts/Caveat-700.woff?inline";
import onest400 from "./fonts/Onest-400.woff?inline";
import unbounded700 from "./fonts/Unbounded-700.woff?inline";
import monoMedium from "./fonts/IoskeleyMono-Medium.woff?inline";
import monoRegular from "./fonts/IoskeleyMono-Regular.woff?inline";

/*
 * The site's fonts for the share images, inlined into the server bundle
 * (satori reads WOFF, not WOFF2, and a function can't read /public):
 * Unbounded for titles, Onest for descriptions, Ioskeley Mono for the nav and
 * small data, Caveat for the pen corrections. The WOFFs were converted from the
 * site's WOFF2s with fontTools; Caveat is its variable font pinned at 700, and
 * Onest its variable font (google/fonts) pinned at 400 and subset to Latin.
 */

const bytes = (dataUrl: string) => Buffer.from(dataUrl.slice(dataUrl.indexOf(",") + 1), "base64");

export const OG_FONTS = [
  { name: "Unbounded", data: bytes(unbounded700), weight: 700 as const, style: "normal" as const },
  { name: "Onest", data: bytes(onest400), weight: 400 as const, style: "normal" as const },
  { name: "Ioskeley Mono", data: bytes(monoRegular), weight: 400 as const, style: "normal" as const },
  { name: "Ioskeley Mono", data: bytes(monoMedium), weight: 500 as const, style: "normal" as const },
  { name: "Caveat", data: bytes(caveat700), weight: 700 as const, style: "normal" as const },
];
