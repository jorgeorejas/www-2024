import { expect, test } from "@playwright/test";
import { homeBlocks, runsToHtml, splitName } from "../src/lib/home";

/*
 * What the home page shows, from Notion's "Secciones" and "Ajustes".
 */

const section = (path: string, extra: Record<string, unknown> = {}) => ({
  path,
  name: path.slice(1),
  onHome: true,
  ...extra,
});

test.describe("home blocks", () => {
  test("follow Notion's format, title, phrase and count", () => {
    const [block] = homeBlocks([
      section("/cocina", { homeFormat: "photos", homeTitle: "Desde mi cocina", homePhrase: "Recetas de casa.", homeCount: 4 }),
    ]);
    expect(block).toEqual({
      path: "/cocina",
      title: "Desde mi cocina",
      link: undefined,
      phrase: "Recetas de casa.",
      intro: undefined,
      format: "photos",
      count: 4,
    });
  });

  test("an empty format falls back to the section's usual look", () => {
    const blocks = homeBlocks([section("/blog"), section("/projects"), section("/work"), section("/nuevo")]);
    expect(blocks.map((b) => b.format)).toEqual(["list", "columns", "stair", "list"]);
  });

  test("Ninguno hides the block, and unticked sections never show", () => {
    const blocks = homeBlocks([
      section("/blog", { homeFormat: "none" }),
      section("/projects"),
      { ...section("/work"), onHome: false },
    ]);
    expect(blocks.map((b) => b.path)).toEqual(["/projects"]);
  });

  test("sections in a row with Mezcla share one block", () => {
    const blocks = homeBlocks([
      section("/blog", { homeFormat: "mix", homeTitle: "Lo último", homeLink: "Todos los artículos" }),
      section("/projects", { homeFormat: "mix", homeCount: 2, homeLink: "Todos los proyectos" }),
      section("/work"),
    ]);
    expect(blocks.map((b) => b.path)).toEqual(["/blog", "/work"]);
    expect(blocks[0]).toMatchObject({
      title: "Lo último",
      format: "mix",
      count: 5,
      parts: [
        { path: "/blog", link: "Todos los artículos", count: 3 },
        { path: "/projects", link: "Todos los proyectos", count: 2 },
      ],
    });
  });

  test("without Notion the home keeps blog, projects and work", () => {
    expect(homeBlocks([]).map((b) => b.path)).toEqual(["/blog", "/projects", "/work"]);
  });
});

test("the name splits after the first word", () => {
  expect(splitName("Jorge Orejas Rojo")).toEqual(["Jorge", "Orejas Rojo"]);
  expect(splitName("Jorge")).toEqual(["Jorge", ""]);
});

test("the home phrase keeps Notion's italics and escapes the rest", () => {
  const html = runsToHtml([
    { text: "Me flipa <probar> cosas y ", italic: false, bold: false },
    { text: "sin perder la parte creativa.", italic: true, bold: false },
  ]);
  expect(html).toBe("Me flipa &lt;probar&gt; cosas y <em>sin perder la parte creativa.</em>");
});
