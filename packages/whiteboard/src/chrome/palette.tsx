"use client";

import {
  createContext,
  useContext,
  useMemo,
  type ReactNode,
} from "react";
import type { TLDefaultColorStyle } from "@draw-editor/core";

/**
 * Default pen colors shown in the draw-tool menu. Ordered for a familiar
 * "common colors" swatch row.
 */
export const DEFAULT_DRAW_COLORS: readonly TLDefaultColorStyle[] = [
  "black",
  "grey",
  "red",
  "orange",
  "yellow",
  "green",
  "blue",
  "violet",
];

/**
 * Default highlighter colors. Names map to the theme's `highlightSrgb`
 * variant, so e.g. `black` renders as the classic yellow marker.
 */
export const DEFAULT_HIGHLIGHT_COLORS: readonly TLDefaultColorStyle[] = [
  "black",
  "orange",
  "red",
  "light-green",
  "light-blue",
  "violet",
];

export interface DrawPalette {
  draw: readonly TLDefaultColorStyle[];
  highlight: readonly TLDefaultColorStyle[];
}

const DrawPaletteContext = createContext<DrawPalette>({
  draw: DEFAULT_DRAW_COLORS,
  highlight: DEFAULT_HIGHLIGHT_COLORS,
});

export function DrawPaletteProvider({
  draw = DEFAULT_DRAW_COLORS,
  highlight = DEFAULT_HIGHLIGHT_COLORS,
  children,
}: {
  draw?: readonly TLDefaultColorStyle[];
  highlight?: readonly TLDefaultColorStyle[];
  children: ReactNode;
}) {
  const value = useMemo(() => ({ draw, highlight }), [draw, highlight]);
  return (
    <DrawPaletteContext.Provider value={value}>
      {children}
    </DrawPaletteContext.Provider>
  );
}

export function useDrawPalette(): DrawPalette {
  return useContext(DrawPaletteContext);
}
