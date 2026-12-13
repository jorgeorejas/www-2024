import type { HomeFormat } from "./notion/collections";
import type { TextRun } from "./notion/properties";

/** A section shown inside a mixed block */
export type HomePart = { path: string; link?: string; count: number };

/** One block of the home page, in the grid design */
export type HomeBlock = {
  path: string;
  /** Small caps label over the block ("Título en inicio") */
  title: string;
  /** Text of the link to the whole section ("Enlace en inicio") */
  link?: string;
  /** Big line over the block ("Frase en inicio") */
  phrase?: string;
  /** A few words about the section (its "Descripción"), for the formats with an intro */
  intro?: string;
  format: Exclude<HomeFormat, "none">;
  /** How many entries it shows ("Elementos en inicio") */
  count: number;
  /**
   * "Mezcla": the sections in a row with that format share one block, their
   * entries mixed by date. The block takes the first one's title and phrase.
   */
  parts?: HomePart[];
};

type SectionLike = {
  path: string;
  title?: string;
  name: string;
  onHome: boolean;
  homeTitle?: string;
  homeLink?: string;
  homeCount?: number;
  homeFormat?: HomeFormat;
  homePhrase?: string;
  description?: string;
};

// Each section's look when Notion's "Formato en inicio" is empty
const DEFAULT_FORMAT: Record<string, Exclude<HomeFormat, "none">> = {
  "/blog": "list",
  "/projects": "columns",
  "/work": "stair",
  "/cocina": "photos",
  "/games": "columns",
};

const DEFAULT_COUNT: Record<Exclude<HomeFormat, "none">, number> = {
  columns: 3,
  photos: 4,
  stair: 3,
  list: 3,
  mix: 3,
};

// Without Notion (first run, or Notion down) the home still has its blocks
const FALLBACK: SectionLike[] = [
  { path: "/blog", name: "Blog", onHome: true, homeTitle: "Blog", homeLink: "Todos los artículos" },
  { path: "/projects", name: "Proyectos", onHome: true, homeTitle: "Proyectos", homeLink: "Todos los proyectos" },
  { path: "/work", name: "Trayectoria", onHome: true, homeTitle: "Trayectoria", homeLink: "Toda la trayectoria" },
];

/**
 * The home page's blocks, from Notion's "Secciones": the ones marked "En
 * inicio", already in their "Orden", each with its format. "Ninguno" hides a
 * block without unticking it.
 */
export function homeBlocks(sections: SectionLike[]): HomeBlock[] {
  const onHome = sections.filter((s) => s.onHome);
  const blocks: HomeBlock[] = [];
  for (const s of onHome.length ? onHome : FALLBACK) {
    const format = s.homeFormat ?? DEFAULT_FORMAT[s.path] ?? "list";
    if (format === "none") continue;
    const block: HomeBlock = {
      path: s.path,
      title: s.homeTitle || s.title || s.name,
      link: s.homeLink || undefined,
      phrase: s.homePhrase || undefined,
      intro: s.description || undefined,
      format,
      count: s.homeCount ?? DEFAULT_COUNT[format],
    };
    const part = { path: block.path, link: block.link, count: block.count };
    const last = blocks.at(-1);
    if (format === "mix" && last?.format === "mix") {
      last.parts!.push(part);
      last.count += part.count;
    } else {
      blocks.push(format === "mix" ? { ...block, parts: [part] } : block);
    }
  }
  return blocks;
}

/** The first word on its own line, the rest below: "Jorge" / "Orejas Rojo" */
export function splitName(name: string): [string, string] {
  const [first = "", ...rest] = name.trim().split(/\s+/);
  return [first, rest.join(" ")];
}

const escape = (value: string) =>
  value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" })[c]!);

/** Notion text with its italics and bold, as safe HTML */
export function runsToHtml(runs: TextRun[]): string {
  return runs
    .map(({ text, italic, bold }) => {
      let html = escape(text);
      if (bold) html = `<strong>${html}</strong>`;
      if (italic) html = `<em>${html}</em>`;
      return html;
    })
    .join("");
}
