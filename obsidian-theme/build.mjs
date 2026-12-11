// Builds the Náutico Obsidian theme: inlines the site's fonts into theme.css
// and writes dist/Nautico/{theme.css,manifest.json}.
//
//   node obsidian-theme/build.mjs                    build only
//   node obsidian-theme/build.mjs --install <vault>  build and copy into
//                                                    <vault>/.obsidian/themes/Náutico
//
// Fonts come from the site's @fontsource packages (Latin): Unbounded and
// Onest variable, and Caveat for the pen. Code uses the system monospace.

import { cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const out = join(here, "dist", "Nautico");

const manifest = {
  name: "Náutico",
  version: "2.0.0",
  minAppVersion: "1.9.0",
  author: "Jorge Orejas",
  authorUrl: "https://jorgeorejas.com",
};

const fontsource = (pkg, file) => `node_modules/@fontsource-variable/${pkg}/files/${file}`;

const faces = [
  { family: "Onest", weight: "100 900", file: fontsource("onest", "onest-latin-wght-normal.woff2"), locals: [] },
  {
    family: "Unbounded",
    weight: "200 900",
    file: fontsource("unbounded", "unbounded-latin-wght-normal.woff2"),
    locals: [],
  },
  { family: "Caveat", weight: "400 700", file: fontsource("caveat", "caveat-latin-wght-normal.woff2"), locals: [] },
];

function fontFace({ family, weight, style = "normal", file, locals }) {
  const src = locals.map((name) => `local("${name}")`);
  if (file) {
    const data = readFileSync(join(root, file)).toString("base64");
    src.push(`url(data:font/woff2;base64,${data}) format("woff2")`);
  }
  return [
    "@font-face {",
    `  font-family: "${family}";`,
    `  font-style: ${style};`,
    `  font-weight: ${weight};`,
    "  font-display: swap;",
    `  src: ${src.join(", ")};`,
    "}",
  ].join("\n");
}

const source = readFileSync(join(here, "theme.css"), "utf8");
if (!source.includes("/* @fonts */")) throw new Error("theme.css lost its /* @fonts */ marker");
const css = source.replace("/* @fonts */", faces.map(fontFace).join("\n"));

mkdirSync(out, { recursive: true });
writeFileSync(join(out, "theme.css"), css);
writeFileSync(join(out, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
console.log(`Built ${join(out, "theme.css")} (${Math.round(css.length / 1024)} KB)`);

const i = process.argv.indexOf("--install");
if (i !== -1) {
  const vault = process.argv[i + 1];
  if (!vault) throw new Error("--install needs the vault folder");
  const target = join(resolve(vault), ".obsidian", "themes", "Náutico");
  mkdirSync(target, { recursive: true });
  cpSync(out, target, { recursive: true });
  console.log(`Installed in ${target}`);
}
