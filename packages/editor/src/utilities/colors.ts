import { TLDefaultColorStyle } from "@draw-editor/core";

const STROKE_COLORS: Record<
  TLDefaultColorStyle,
  { light: string; dark: string }
> = {
  black: { light: "#1d1d1d", dark: "#f4f4f5" },
  grey: { light: "#71717a", dark: "#a1a1aa" },
  "light-violet": { light: "#c084fc", dark: "#d8b4fe" },
  violet: { light: "#7c3aed", dark: "#a78bfa" },
  blue: { light: "#2563eb", dark: "#60a5fa" },
  "light-blue": { light: "#0284c7", dark: "#38bdf8" },
  yellow: { light: "#ca8a04", dark: "#facc15" },
  orange: { light: "#ea580c", dark: "#fb923c" },
  green: { light: "#16a34a", dark: "#4ade80" },
  "light-green": { light: "#65a30d", dark: "#a3e635" },
  "light-red": { light: "#f43f5e", dark: "#fb7185" },
  red: { light: "#dc2626", dark: "#f87171" },
  white: { light: "#ffffff", dark: "#ffffff" },
};

export function getShapeStrokeColor(
  color: TLDefaultColorStyle,
  isDarkMode: boolean,
): string {
  const entry = STROKE_COLORS[color] ?? STROKE_COLORS.black;
  return isDarkMode ? entry.dark : entry.light;
}
