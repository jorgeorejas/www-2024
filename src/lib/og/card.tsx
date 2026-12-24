import type { NavItem, NavKey } from "@components/margin/nav";

/*
 * The share image (1200×630) of every page, drawn like the page itself: the
 * numbered nav on the left with the current section in orange, the name as
 * letterhead, the title in Unbounded, the description in Onest and Ioskeley
 * Mono for everything else, on Flexoki paper. A title with "Corrección del título" is struck in
 * pen blue with the fix written above it.
 *
 * Satori lays it out (flexbox, inline styles) and sharp rasterizes it
 * (src/lib/og/render.ts). Satori misplaces fixed-width boxes positioned with
 * `right`, so every box is placed from the left.
 */

export type OgCard = {
  /** "home": the name is the title; "page": a section or an entry */
  kind: "home" | "page";
  nav: NavItem[];
  current: NavKey | null;
  name: string;
  role: string;
  /** Host shown top right, e.g. jorgeorejas.com */
  host: string;
  title: string;
  /** "Corrección del título": the title is struck and this goes above it in pen */
  correction?: string;
  /** Small line under the title: date, reading time, period… */
  meta?: string;
  description?: string;
  /** Photo as a data URI (recipes, projects), shown on the right */
  photo?: string;
  /** A section's latest entries, as the site's list cards: title – value */
  rows?: { title: string; value?: string }[];
};

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;
export const OG_PHOTO = { width: 330, height: 420 };

// Flexoki, as on the site
const C = {
  paper: "#fbfaf6",
  ink: "#100f0f",
  inkSoft: "#403e3c",
  mute: "#6f6e69",
  signal: "#cb6120",
  pen: "#205ea6",
  rule: "#cecdc3",
};

const DISPLAY = "Unbounded";
const BODY = "Onest"; // reading text, 8% bigger than the mono was, as on the site
const MARGIN_RIGHT = 250; // right edge of the nav column
const CONTENT_X = 310;
const CONTENT_RIGHT = 1140;

/** Title size that fits ~2 lines in the width (Unbounded bold is ~0.68em per char) */
function titleSize(title: string, width: number, max: number) {
  const fit = Math.floor((width * 2) / (Math.max(title.length, 1) * 0.68));
  return Math.max(40, Math.min(max, fit));
}

// No ↗ on outward items here: the mono subset has no arrows
function Nav({ items, current }: { items: NavItem[]; current: NavKey | null }) {
  return (
    <div
      style={{
        position: "absolute",
        top: 56,
        left: 0,
        width: MARGIN_RIGHT,
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-end",
      }}
    >
      {items.map((item) => {
        const on = item.key === current;
        return (
          <div style={{ display: "flex", height: 30, alignItems: "center", fontSize: 18 }}>
            <span style={{ color: on ? C.ink : C.inkSoft, fontWeight: on ? 500 : 400 }}>{item.label}</span>
            <span style={{ color: on ? C.signal : C.mute, marginLeft: 12, width: 24 }}>{item.n}</span>
          </div>
        );
      })}
    </div>
  );
}

function Host({ host }: { host: string }) {
  return (
    <div
      style={{
        position: "absolute",
        top: 56,
        left: CONTENT_X,
        width: CONTENT_RIGHT - CONTENT_X,
        height: 40,
        display: "flex",
        justifyContent: "flex-end",
        alignItems: "center",
        fontSize: 18,
        color: C.mute,
      }}
    >
      {host}
    </div>
  );
}

function Letterhead({ name, role }: { name: string; role: string }) {
  return (
    <div style={{ position: "absolute", top: 50, left: CONTENT_X, display: "flex", flexDirection: "column" }}>
      <div style={{ fontFamily: DISPLAY, fontSize: 30, lineHeight: "40px", color: C.ink, letterSpacing: "-0.02em" }}>{name}</div>
      <div style={{ fontSize: 18, lineHeight: "26px", color: C.inkSoft }}>{role}</div>
    </div>
  );
}

function Title({ text, correction, size }: { text: string; correction?: string; size: number }) {
  return (
    <div style={{ display: "flex", position: "relative", marginTop: correction ? Math.round(size * 0.55) : 0 }}>
      <div
        style={{
          fontFamily: DISPLAY,
          fontSize: size,
          lineHeight: 1.08,
          color: C.ink,
          letterSpacing: "-0.025em",
          lineClamp: 3,
          textDecoration: correction ? "line-through" : "none",
          textDecorationColor: C.pen,
        }}
      >
        {text}
      </div>
      {correction && (
        <div
          style={{
            position: "absolute",
            left: Math.round(size * 0.45),
            top: -Math.round(size * 0.7),
            fontFamily: "Caveat",
            fontWeight: 700,
            fontSize: Math.round(size * 0.8),
            color: C.pen,
            whiteSpace: "nowrap",
            transform: "rotate(-4deg)",
          }}
        >
          {correction}
        </div>
      )}
    </div>
  );
}

/** The site's list cards (ListRow): a rule on the left, title in serif – value */
function Rows({ rows }: { rows: NonNullable<OgCard["rows"]> }) {
  return (
    <div style={{ marginTop: 28, display: "flex", flexDirection: "column", gap: 10 }}>
      {rows.map((r) => (
        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            height: 42,
            paddingLeft: 16,
            borderLeft: `1px solid ${C.rule}`,
          }}
        >
          <div
            style={{
              maxWidth: 620,
              overflow: "hidden",
              whiteSpace: "nowrap",
              textOverflow: "ellipsis",
              fontFamily: DISPLAY,
              fontSize: 20,
              letterSpacing: "-0.01em",
              color: C.ink,
            }}
          >
            {r.title}
          </div>
          {r.value && <div style={{ marginLeft: 12, fontSize: 16, color: C.mute }}>{`– ${r.value}`}</div>}
        </div>
      ))}
    </div>
  );
}

function Home(card: OgCard) {
  return (
    <div
      style={{
        position: "absolute",
        top: 190,
        left: CONTENT_X,
        width: CONTENT_RIGHT - CONTENT_X,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div
        style={{
          fontFamily: DISPLAY,
          // one line: "Jorge Orejas Rojo" fits at 76px
          fontSize: card.name.length > 13 ? 76 : 104,
          lineHeight: 1,
          color: C.ink,
          letterSpacing: "-0.03em",
        }}
      >
        {card.name}
      </div>
      <div style={{ marginTop: 18, fontSize: 24, color: C.inkSoft }}>{card.role}</div>
      {card.description && (
        <div style={{ marginTop: 22, width: 780, fontFamily: BODY, fontSize: 22, lineHeight: 1.5, color: C.inkSoft, lineClamp: 3 }}>
          {card.description}
        </div>
      )}
    </div>
  );
}

function Page(card: OgCard) {
  const photo = Boolean(card.photo);
  const width = (photo ? CONTENT_RIGHT - OG_PHOTO.width - 56 : CONTENT_RIGHT) - CONTENT_X;
  const shown = card.correction ?? card.title;
  const size = titleSize(shown, width, card.rows?.length ? 56 : photo ? 60 : 76);
  // A section with its list starts higher, to fit it
  const top = card.rows?.length ? 168 : 210;
  return [
    <Letterhead name={card.name} role={card.role} />,
    <div
      style={{
        position: "absolute",
        top,
        left: CONTENT_X,
        width,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div style={{ display: "flex" }}>
        <Title text={card.title} correction={card.correction} size={size} />
      </div>
      {card.meta && <div style={{ marginTop: 12, fontSize: 18, color: C.mute }}>{card.meta}</div>}
      {card.description && (
        <div
          style={{
            marginTop: 14,
            fontFamily: BODY,
            fontSize: 22,
            lineHeight: 1.5,
            color: C.inkSoft,
            lineClamp: photo ? 4 : 2,
          }}
        >
          {card.description}
        </div>
      )}
      {card.rows?.length ? <Rows rows={card.rows} /> : null}
    </div>,
    card.photo && (
      <img
        src={card.photo}
        width={OG_PHOTO.width}
        height={OG_PHOTO.height}
        style={{
          position: "absolute",
          top: 150,
          left: CONTENT_RIGHT - OG_PHOTO.width,
          objectFit: "cover",
          boxShadow: "0 0 0 1px rgba(16, 15, 15, 0.12)",
        }}
      />
    ),
  ];
}

export function Card(card: OgCard) {
  return (
    <div
      style={{
        width: OG_WIDTH,
        height: OG_HEIGHT,
        display: "flex",
        position: "relative",
        backgroundColor: C.paper,
        fontFamily: "Ioskeley Mono",
        color: C.ink,
      }}
    >
      <Nav items={card.nav} current={card.current} />
      <Host host={card.host} />
      {card.kind === "home" ? Home(card) : Page(card)}
    </div>
  );
}
