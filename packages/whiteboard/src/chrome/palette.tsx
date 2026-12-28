"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import type { TLDefaultColorStyle } from "@draw-editor/core";
/**
 * Default pen colors shown in the draw-tool menu. Ordered for a familiar
 * "common colors" swatch row.
 */
export const DEFAULT_DRAW_COLORS: readonly TLDefaultColorStyle[] = [
  "black",
  "grey",
  "light-violet",
  "violet",
  "blue",
  "light-blue",
  "yellow",
  "orange",
  "green",
  "light-green",
  "light-red",
  "red",
  "white",
];

/**
 * Default highlighter colors. Names map to the theme's `highlightSrgb`
 * variant, so e.g. `black` renders as the classic yellow marker.
 */
export const DEFAULT_HIGHLIGHT_COLORS: readonly TLDefaultColorStyle[] = [
  "black",
  "grey",
  "light-violet",
  "violet",
  "blue",
  "light-blue",
  "yellow",
  "orange",
  "green",
  "light-green",
  "light-red",
  "red",
  "white",
];

/**
 * Default sticky-note colors. Names map to the theme's `noteFill` variant, so
 * `black` renders as the classic yellow note, etc.
 */
export const DEFAULT_NOTE_COLORS: readonly TLDefaultColorStyle[] = [
  "black",
  "orange",
  "green",
  "blue",
  "light-red",
  "light-violet",
];

export interface DrawPalette {
  draw: readonly TLDefaultColorStyle[];
  highlight: readonly TLDefaultColorStyle[];
  note: readonly TLDefaultColorStyle[];
}

const DrawPaletteContext = createContext<DrawPalette>({
  draw: DEFAULT_DRAW_COLORS,
  highlight: DEFAULT_HIGHLIGHT_COLORS,
  note: DEFAULT_NOTE_COLORS,
});

export function DrawPaletteProvider({
  draw = DEFAULT_DRAW_COLORS,
  highlight = DEFAULT_HIGHLIGHT_COLORS,
  note = DEFAULT_NOTE_COLORS,
  children,
}: {
  draw?: readonly TLDefaultColorStyle[];
  highlight?: readonly TLDefaultColorStyle[];
  note?: readonly TLDefaultColorStyle[];
  children: ReactNode;
}) {
  const value = useMemo(
    () => ({ draw, highlight, note }),
    [draw, highlight, note],
  );
  return (
    <DrawPaletteContext.Provider value={value}>
      {children}
    </DrawPaletteContext.Provider>
  );
}

export function useDrawPalette(): DrawPalette {
  return useContext(DrawPaletteContext);
}
