/**
 * The pen-drawn arrow for hand notes, as markup, so Astro components and the
 * Notion Markdown converter draw the same one. It points right in the margin
 * and curls down on phones (CSS in global.css, `.hn-arrow`).
 */
export const HAND_ARROW_SVG =
  "<svg class=\"hn-arrow\" viewBox=\"0 0 30 22\" aria-hidden=\"true\" focusable=\"false\">" +
  "<g class=\"hn-arrow-right\"><path d=\"M2.2 12.6c5.4-2.3 11.9-2.7 22.4-1.5\"></path>" +
  "<path d=\"M19.3 6.5c2.2 1.5 4.1 3 5.8 4.7-2 1.1-3.9 2.6-5.5 4.5\"></path></g>" +
  "<g class=\"hn-arrow-down\"><path d=\"M2.6 4.8c7.4-1.9 13.4.3 14.9 5.3.7 2.5.5 5.1.1 8.5\"></path>" +
  "<path d=\"M13.5 15.1c1.5 1.4 2.9 2.9 4.1 4.6 1.2-1.8 2.6-3.4 4.4-4.8\"></path></g></svg>";

/**
 * The arrow at the end of list cards (`.m-arrow`): the October one, filled,
 * that slides in from the left on hover (CSS in global.css, "Octubre")
 */
export const CARD_ARROW_SVG =
  "<svg class=\"m-arrow-svg\" viewBox=\"-2 -2 28 28\" aria-hidden=\"true\" focusable=\"false\">" +
  "<path d=\"m17.114 20.23-2.749-.62c.148-1.479.68-2.81 1.567-4.021.916-1.212 1.951-1.981 3.134-2.336H.5v-2.306h18.566c-1.183-.354-2.218-1.123-3.134-2.306-.887-1.212-1.42-2.542-1.567-4.05L17.115 4c.206 4.168 2.69 6.622 6.385 6.947v2.306c-3.695.325-6.179 2.809-6.386 6.977\"></path></svg>";

/**
 * The same arrow for links in running text: right, left (the right one
 * mirrored in CSS) and out (↗, a link that leaves the page, the arrow turned
 * up). Rendered by PenArrow.astro, viewBox -2 -2 28 28.
 */
export const PEN_ARROW_PATHS = {
  right: "<path d=\"m17.114 20.23-2.749-.62c.148-1.479.68-2.81 1.567-4.021.916-1.212 1.951-1.981 3.134-2.336H.5v-2.306h18.566c-1.183-.354-2.218-1.123-3.134-2.306-.887-1.212-1.42-2.542-1.567-4.05L17.115 4c.206 4.168 2.69 6.622 6.385 6.947v2.306c-3.695.325-6.179 2.809-6.386 6.977\"></path>",
  out: "<g transform=\"rotate(-45 12 12)\"><path d=\"m17.114 20.23-2.749-.62c.148-1.479.68-2.81 1.567-4.021.916-1.212 1.951-1.981 3.134-2.336H.5v-2.306h18.566c-1.183-.354-2.218-1.123-3.134-2.306-.887-1.212-1.42-2.542-1.567-4.05L17.115 4c.206 4.168 2.69 6.622 6.385 6.947v2.306c-3.695.325-6.179 2.809-6.386 6.977\"></path></g>",
} as const;

/**
 * The ↱ over the vertical section labels, by the same hand: a stroke that
 * climbs, bends and points right at the section title (viewBox 0 0 18 18)
 */
export const HOOK_ARROW_PATHS =
  "<path d=\"M4.6 16.9c-.4-3.3-.5-6.4.1-8.9.4-1.6 1.5-2.4 3.4-2.5 2.4-.2 4.7 0 7.1.5\"></path>" +
  "<path d=\"M12.1 2.3c1.4 1 2.7 2.1 3.8 3.4-1.4.9-2.7 2-3.8 3.4\"></path>";

/** A trailing "→" (or "->") typed in Notion */
export const TRAILING_ARROW = /\s*(?:→|->)\s*$/;
