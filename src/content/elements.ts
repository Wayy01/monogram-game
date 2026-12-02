import type { ElementId } from "./types";

export interface ElementStyle {
  label: string;
  /** Coloured-ink accent, used sparingly (badges, node rims, glows). */
  accent: string;
  /** A paler wash of the accent for backgrounds. */
  wash: string;
  /** Small glyph shown on badges. */
  glyph: string;
}

export const ELEMENTS: Record<ElementId, ElementStyle> = {
  verdant: { label: "Verdant", accent: "#3d7a4f", wash: "#dfe9d8", glyph: "❦" },
  bloom: { label: "Bloom", accent: "#c03a5a", wash: "#f2dde0", glyph: "✿" },
  ember: { label: "Ember", accent: "#d2452b", wash: "#f4ddd3", glyph: "✹" },
  lunar: { label: "Lunar", accent: "#3b4d8f", wash: "#dde1ee", glyph: "☾" },
  astral: { label: "Astral", accent: "#5c3d8f", wash: "#e4dcee", glyph: "✦" },
  tide: { label: "Tide", accent: "#1f6a86", wash: "#d9e8ec", glyph: "≈" },
  frost: { label: "Frost", accent: "#4f86a3", wash: "#e0ecf1", glyph: "❄" },
  shadow: { label: "Shadow", accent: "#2b2a2e", wash: "#e3e0da", glyph: "◐" },
  storm: { label: "Storm", accent: "#46566e", wash: "#e0e3e8", glyph: "ϟ" },
  earth: { label: "Earth", accent: "#8a5a2b", wash: "#efe3d3", glyph: "◆" },
  pearl: { label: "Pearl", accent: "#7a6c8f", wash: "#ebe7ef", glyph: "❍" },
};
