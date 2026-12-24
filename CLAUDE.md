# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a personal website built with Astro 7, deployed on Vercel. The site features a blog, projects showcase, work experience timeline, dynamic OG image generation, and Spotify integration showing currently playing music.

**Stack**: Astro 7 (SSR mode), TypeScript, React, Tailwind CSS 4, MDX

## Language and voice

The site is in **Spanish (Spain)**: `html lang="es"`, `og:locale` `es_ES`, `inLanguage: "es"` in JSON-LD, dates with `es-ES` (`formatMonthYear` → "oct 2026", `formatDuration` → "1 año y 3 meses", `PRESENT_LABEL` → "actualidad" in `src/lib/utils.ts`). The `lang` prop on `PageLayout`/`MarginPage` (and Notion "Idioma" on Secciones) still exists, but defaults to `"es"`; English is only the opt-in branch.

Every string in code (labels, buttons, empty states, aria-labels, fallbacks in `src/consts.ts`) should sound like Jorge talking, not like a translation:
- First person, direct, warm, short sentences. Casual but public: no swearing, no "jajaja".
- Almost **no compound tenses** (Asturian Spanish): use the pretérito indefinido even for the recent past ("monté", "aprendí", "escribí"), never "he hecho" / "ha cambiado".
- Anglicisms he really uses are fine (startup, side project, build, deploy, feature, growth, IA). No calques ("hace sentido", "aplicar a"), no AI filler, no Title Case: Spanish titles use sentence case. Correct accents and ¿? / ¡!.
- Margin notes stay short, lowercase and playful; the `~~typo~~(fix)` correction joke keeps its parentheses.

Where the rules come from: `~/.claude/jorge-writing-style.md` and `~/.claude/skills/slack-reporter/references/voice.md` (his everyday voice and vocabulary). Developer-facing text (console logs, thrown errors, code comments, the `/calendar` JSON API) stays in English.

## Development Commands

```bash
# Start development server
pnpm dev

# Start dev server accessible on network (useful for testing on mobile)
pnpm dev:network

# Type-check and build for production
pnpm build

# Preview production build
pnpm preview

# Preview on network
pnpm preview:network

# Lint code
pnpm lint

# Auto-fix linting issues
pnpm lint:fix

# Logic tests (Notion → page, recipes, image sizes, share cards); no browser, ~1 s
pnpm test
```

There are no browser or visual tests on purpose: it's a personal site. Check changes in the browser instead.

**Important**: This project uses **pnpm**, not npm. Always use `pnpm` for package management.

## Architecture & Key Concepts

### Rendering Mode
- The site uses **SSR (Server-Side Rendering)** with `output: "server"` in `astro.config.mjs`
- Deployed using `@astrojs/vercel` adapter
- This enables dynamic API routes and server-side features like the Spotify integration

### Content: Notion live collections
All content lives in Notion, under the hub page **jorgeorejas.com** (tabs: Inicio, Escribir, Trayectoria, Cocina, Wishlist, Web, Guía). There is no `src/content/` folder anymore.

- Collections are defined in `src/live.config.ts` as Astro **live collections**: read from Notion on each request, addressed by slug (`getLiveEntry("blog", { id: slug })`).
- One fetcher per database in `src/lib/notion/collections.ts`; property names are the Spanish Notion column names (Título, Slug, Descripción, Fecha, Publicado…). Rename a column in Notion → rename it there.
- Database ids: `src/lib/notion/databases.ts` (not secret). Collections: blog, projects, work (Empresas + Puestos), education, blocks, recipes, recipeTags, sections, settings, wishlist.
- Page bodies: Notion blocks → Markdown (`src/lib/notion/markdown.ts`) → the same remark pipeline as `astro.config.mjs` (`src/lib/notion/render.ts`), so the correction syntax still works.
- Drafts: "Publicado" unchecked → visible in `pnpm dev`, and in production with `?preview=true` on any URL (`src/lib/preview.ts`: the middleware marks the request, sends `no-store` + `noindex`, and internal links keep the param while browsing; set `PREVIEW_SECRET` to require a secret instead of `true`). Every Notion database has a "Web" formula column that links to the page: the plain URL when published, the preview URL when not.
- "Ajustes" (name, email, socials) and "Secciones" (page titles/descriptions, home blocks and order) are applied by `src/middleware.ts` over the defaults in `src/consts.ts`.
- Images hosted by Notion expire, so they go through `/api/notion-image/[...path]` (resized WebP via sharp, no EXIF).

### Caching and instant updates
Pages call `cachePage(Astro.response, tags, error)` from `src/lib/cache-headers.ts`: CDN keeps HTML 1 h, serves stale while revalidating, and up to a week if Notion fails. Responses carry `Vercel-Cache-Tag`. Notion webhooks reach `/api/notion/webhook` (via Vercel Connect, OIDC-verified) and call `invalidateByTag`.

### Cocina (recipes)
`/cocina`, `/cocina/[slug]`, `/cocina/etiqueta/[slug]`. Recipe bodies are split into intro / ingredients / steps / extra / gallery (`src/lib/notion/recipe.ts`); quantities are tagged for the servings scaler. Old `cocina.jorgeorejas.com` URLs are redirected by the middleware.

### Custom Markdown Correction Syntax
The site implements a unique inline correction feature for showing typos and corrections:

**Syntax**: `~~original text~~(correction text)`

**Example**: `I love ~~programing~~(programming).`

This is processed by a custom remark plugin (`src/lib/remark-correction.mjs`) that transforms the markdown into styled HTML. The strikethrough appears in blue with the correction in a handwritten font next to it.

Titles get the same joke from the Notion column "Corrección del título": the title is struck through and the correction is written above it in pen (`.m-corr` / `.m-corr-new`, used by `ListRow` and the page titles).

See `docs/markdown-correction-spec.md` for full specification.

### Path Aliases
The project uses `@*` path aliases that map to `src/*`:

```typescript
import { SITE } from "@consts";
import BaseLayout from "@layouts/BaseLayout.astro";
```

### Spotify Integration
The site displays currently playing Spotify tracks in the footer via:

1. **API Route**: `src/pages/api/spotify/now-playing.ts` - Server-side endpoint that fetches current playback with a token from Vercel Connect (connector `spotify/www`, `src/lib/spotify.ts`); `/api/spotify/connect?key=<SPOTIFY_CONNECT_KEY>` re-authorizes Jorge's account
2. **Component**: `src/components/SpotifyNowPlaying.astro` - Client-side component that polls the API every 30 seconds
3. **Legacy auth page**: `src/pages/spotify-auth.astro` - dev-only page that mints an env refresh token (the fallback when Connect isn't available, e.g. locally)

**Environment Variables** (see `.env.example`; Notion reads `NOTION_TOKEN`, and Vercel Connect connector `notion/notion-www` delivers the webhooks):
- `SPOTIFY_CONNECT_KEY` (opens `/api/spotify/connect`; without it the route is a 404)
- Optional fallback for local development: `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`, `SPOTIFY_REFRESH_TOKEN`, `SPOTIFY_REDIRECT_URI`

Setup instructions are in `SPOTIFY_SETUP.md`.

### Dynamic OG Images
Every page shares a 1200×630 card drawn like the page: the numbered nav with the current section in orange, the name as letterhead, the title in Unbounded and the description in Onest and the rest in Ioskeley Mono on Flexoki paper. A title with "Corrección del título" is struck with the pen correction above it, recipes and projects with a photo show it on the right, and section cards list their latest 3 entries as list cards.

- `src/pages/og/[...path].png.ts` draws them on request from Notion: `/og/home.png`, `/og/blog.png` (a section), `/og/blog/<slug>.png` (an entry; also projects, work, cocina, cocina/etiqueta, games). It's cached and purged by the same tags as the pages, and the old `/og/<post>.png` still works.
- `PageLayout` points each page at its card (`ogImageFor()` in `src/lib/og/paths.ts`). Pages without one (/cv, /404) share the home card.
- `src/lib/og/card.tsx` is the layout (satori: flexbox, inline styles), and `src/lib/og/render.ts` rasterizes it with sharp as a 256-colour PNG (~35 KB, ~100 KB with a photo).
- Satori gotcha: fixed-width boxes positioned with `right` land off the canvas, so place everything from the left.
- Fonts: WOFF copies of the site's fonts in `src/lib/og/fonts/` (Unbounded 700, Onest 400, Ioskeley Mono 400/500, Caveat 700; Unbounded pinned from its variable WOFF2 with fontTools), inlined with `?inline` (satori can't read WOFF2).
- In `pnpm dev`, add `?svg` to a card URL to get satori's SVG.

### Constants & Configuration
Site-wide configuration lives in `src/consts.ts`:
- Site metadata (name, email, position)
- Number of items shown on homepage
- Social links

This is the single source of truth for site configuration.

### Styling
- **Tailwind CSS 4** with `@tailwindcss/typography` for prose content
- Fonts: Unbounded (`font-display`, and `font-serif` points at it; Fontsource variable) for titles, bold and tight, Onest (`font-body`, Fontsource variable, declared in `global.css` with `size-adjust: 108%`; no italic) for text to read (posts, ledes, descriptions, bio, recipes; see `Letra de lectura` at the end of `global.css`), Ioskeley Mono (`font-mono`, self-hosted in `public/fonts/IoskeleyMono`, `src/styles/ioskeley-mono.css`) for dates, nav, values, labels and code (and /cv), Caveat for the pen corrections, notes and ticks
- Global styles in `src/styles/global.css`
- Light only (dark mode code is kept but disabled)

### Design: Margin structure, October look
Since 2026-12-12 the site looks like it did in October 2026 (before the Margin redesign), on top of the structure Margin brought: the numbered nav on the left and one content column. Unbounded titles (the face picked for Náutico; Jorge dropped Instrument Serif), Onest body (since 2026-12-24; Ioskeley Mono before), Flexoki paper and ink, signal orange for "current"/NUEVO/◆, pen blue for corrections, the signature and hover underlines. Jorge picked what stays and goes in https://claude.ai/artifact/6tFZ1856GKBxANtBPbKge3. Gone for good: the ruler, the dot grid, margin notes, vertical section labels, signal flags (Náutico, see `docs/brand/`, kept as history), pen-drawn arrows and the `TITLE ···· value` rows. Below 760px it collapses to one column and the nav becomes a scrolling row.
- Components: `src/components/margin/` (the folder keeps its old name): `MarginPage` (page shell, wraps `PageLayout` with `variant="margin"`), `Row` (nav slot + content), `SideNav`, `SectionHead`, `ListRow` (the October card: rule on the left, title – value, description below, the → that slides in on hover), `Markers` (◆ pick / NEW), `Legend`, `Crumbs`, `NowPlayingMini`, `MarginFooter`, `PenArrow` (the same October arrow inline in links). Filters (/wishlist, /cocina tags) are dropdowns, one per grid column (`src/components/grid/FilterSelect.astro`, `.g-dd*` in `global.css`): "categoría · Todo ▾", the menu opens over the content (never pushes it), options are `.g-opt` with `aria-pressed`, and the label follows whatever is pressed. Jorge picked this so no word ever crosses a column rule; /wishlist has "filtrar" in column 1 and its three groups in 2–4.
- CSS: the `Margin` block in `global.css` (`.m-*` classes, `.m-prose` for reading views incl. footnotes and corrections) and the `Octubre` block at its end, which restyles the list cards and arrows and puts annotations under their paragraph. Tokens: paper `#fbfaf6`, `signal` orange `#cb6120`, `signal-ink` `#bc5215`, `pen` blue `#205ea6`, `rule`, `mute` (the lightest grey allowed for text, passes AA), all Flexoki.
- Classic element rules (`header`, `main`, `article` prose…) skip Margin pages (`body.margin-ui`), so /cv (the only page on the classic layout) keeps working with `Container` + `Footer`.
- No margin notes: Notion's "Nota al margen" isn't shown. Picks are content from Notion ("Destacado"/"Destacada"), never copy in code.
- Annotations: in a Notion body, give words the yellow background colour and leave a comment on them. The site marks the words and shows the comment in the free column 4, level with the first highlighted line (on phones, above its block; `src/lib/notion/annotations.ts` reads the comments, `src/lib/annotate.ts` draws). Only Jorge's open comments show: resolving a comment hides it, and a highlight without a comment is just the marker. The site's Notion token is read-only, and it only asks for comments on blocks that have a highlight.
- The blue pen signature (`AnimatedSignature`) closes the home bio, posts, projects and recipes.
- **Home: the grid (Retícula, after anuchome.com, picked 2026-12-13).** `/` uses `GridPage` (`variant="grid"`, `body.grid-ui`). Four columns ruled top to bottom (the rules are backgrounds of `.g-main`/`.g-foot`), a top bar with the name in a grey cell and the numbered sections, the name huge and fitted to the rules by a script, my illustration (`public/img/jorge-ilustracion.png`, made with Codex from a photo, flat colours, printed by the name's own `#letra-impresa` filter) standing in columns 3–4 behind "Orejas Rojo" (the same drawing is the favicon; sources in `docs/brand/ilustracion-2026/`, not on the site), the facts from Ajustes (`position_es`, `location`, `focus`) one per column, then the bio from Inicio's blocks, justified (Ajustes → `tagline` only shows when the bio is empty). Each section on the home takes Notion's "Formato en inicio": Columnas (01/02/03), Fotos (strip of 4, photos first), Escalera (grey band: intro from "Descripción" in column 1, steps over 2–4) Lista (phrase on the left, entries in the last column with "Temas" chips) or Mezcla (sections in a row with it share one block: the first one's title and phrase on the left, every entry as a row over columns 2–4, newest first); "Ninguno" hides it. "Frase en inicio" is the big line. Components in `src/components/grid/`, logic in `src/lib/home.ts`, CSS in the `Retícula` block at the end of `global.css`. Restart `pnpm dev` if Ajustes stop showing after edits: HMR can leave two copies of `consts.ts`.
- **The rest of the site on the grid.** `MarginPage` renders the same shell (`GridBar`, ruled `main.g-pages`, `GridFooter`): each `Row` puts its margin slot in column 1 (crumbs, years, a post's date) and its content over columns 2–4. `ListRow` cards become index rows (value | title | description); `/work` and `/work/[slug]` list roles with `GridRoles`. The overrides live in the `Retícula, the rest of the site` block of `global.css`. /cv keeps its classic print layout.
- **Grabado a color**: the photos on the home grid (Columnas, Fotos, Mezcla), recipe cards, the featured recipe and the recipe/project heroes carry `class="grabado"` and go through the `#grabado` SVG filter in `PageLayout` (CSS block `Grabado a color` in `global.css`): a colour line engraving drawn by the browser, lines every 4 screen px that swell in the shadows and cross-hatch in the darkest parts, each line in a deep version of the photo's colour and the paper between in a pale one, with the eaten edge and pores of `letra-impresa`. Hovering a link shows the photo on paper again. The image route serves the same WebP as always. Jorge wants it in colour, never ink-only. Picked in https://claude.ai/artifact/251KtjwDNtMJXTvQxMrChr.
- Spacing: templates use `--g` multiples (`mt-(--g)`) for vertical rhythm. Notion images carry `width`/`height` read from their file headers (`src/lib/notion/image-size.ts`), so they never push text when they load.

### Code Style
- ESLint configured for Astro and TypeScript
- Double quotes required (enforced by ESLint)
- Semicolons required
- TypeScript strict mode enabled

## Common Patterns

### Adding a Blog Post, Project or Recipe
Create a row in the matching Notion database, fill Slug/Descripción/Fecha, write the body, tick **Publicado**. No code or deploy needed.

### Reading content
```typescript
import { getLiveCollection, getLiveEntry } from "astro:content";
const { entries: posts = [], error } = await getLiveCollection("blog");
cachePage(Astro.response, ["blog"], error);
```
Render bodies with `<Fragment set:html={entry.rendered?.html} />`.

### Adding a collection
Create the database inside the Notion hub page, add its id to `src/lib/notion/databases.ts`, add a fetcher in `collections.ts`, define it in `live.config.ts`.

### Adding API Routes
API routes go in `src/pages/api/` and must return a `Response` object. The site is in SSR mode, so all routes are dynamic by default.

## Important Notes

- **Node Version**: Requires Node >= 22.22.0 (Astro 7 requirement, specified in `package.json` engines)
- **Custom Remark Plugin**: The `remarkCorrection` plugin is registered in `markdown.processor` in `astro.config.mjs` and again in `src/lib/notion/render.ts` for Notion bodies. Astro 7 defaults Markdown to the native Sätteri pipeline, so the config opts back into the remark/rehype processor via `unified()` from `@astrojs/markdown-remark` to keep the correction plugin working.
- **Vercel Configuration**: The site uses Vercel Web Analytics, enabled in the adapter config. A push that only changes docs, screenshots, tests or tool settings doesn't deploy: `vercel.json` runs `scripts/vercel-ignore-build.sh` as the Ignored Build Step (each deployment is ~60 MB of storage). Add a path to its `SITE_FREE` list only if it never reaches the site
- **ngrok Configuration**: Vite server is configured to allow ngrok domains for local testing with Spotify OAuth callbacks
- **Obsidian theme**: `obsidian-theme/` ports the site's look to Obsidian (tokens copied from `global.css`, fonts inlined at build; dots, ruler and grain are opt-in Style Settings). Rebuild and install with `node obsidian-theme/build.mjs --install <vault>`; keep it in sync when Margin tokens change. Never reaches the site (listed in `SITE_FREE`)
- **Git Worktrees**: The project uses git worktrees (see `worktree/` directory) - avoid touching these
