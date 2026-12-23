import type { CSSProperties } from "react";
import {
  SLIDE_BACKGROUND_UNIT,
  type SlideBackgroundStyle,
} from "../../utilities/slide-background";

export interface SlideBackgroundOption {
  id: SlideBackgroundStyle;
  label: string;
  description: string;
}

export const SLIDE_BACKGROUND_OPTIONS: SlideBackgroundOption[] = [
  {
    id: "plain",
    label: "Blank",
    description: "Plain slide",
  },
  {
    id: "ruled",
    label: "Ruled",
    description: "Horizontal lines",
  },
  {
    id: "grid",
    label: "Grid",
    description: "Square grid",
  },
  {
    id: "columns",
    label: "Columns",
    description: "Vertical lines",
  },
  {
    id: "dots",
    label: "Dot grid",
    description: "Spaced dots",
  },
];

export function getSlideBackgroundColors(isDarkMode: boolean) {
  return {
    line: isDarkMode ? "rgba(255, 255, 255, 0.14)" : "rgba(0, 0, 0, 0.10)",
    dot: isDarkMode ? "rgba(255, 255, 255, 0.24)" : "rgba(0, 0, 0, 0.18)",
  };
}

export function getSlideBackgroundStyle(
  style: SlideBackgroundStyle,
  isDarkMode: boolean,
  unit = SLIDE_BACKGROUND_UNIT,
): CSSProperties {
  const { line, dot } = getSlideBackgroundColors(isDarkMode);
  const verticalLine = `linear-gradient(to right, ${line} 1px, transparent 1px)`;
  const horizontalLine = `linear-gradient(to bottom, ${line} 1px, transparent 1px)`;

  switch (style) {
    case "ruled":
      return {
        backgroundImage: horizontalLine,
        backgroundSize: `100% ${unit}px`,
      };
    case "grid":
      return {
        backgroundImage: `${verticalLine}, ${horizontalLine}`,
        backgroundSize: `${unit}px ${unit}px`,
      };
    case "columns":
      return {
        backgroundImage: verticalLine,
        backgroundSize: `${unit}px 100%`,
      };
    case "dots": {
      const dotRadius = Math.max(0.8, unit * 0.03);
      return {
        backgroundImage: `radial-gradient(circle, ${dot} ${dotRadius}px, transparent ${dotRadius}px)`,
        backgroundSize: `${unit}px ${unit}px`,
      };
    }
    default:
      return {};
  }
}

export function SlideBackgroundPattern({
  style,
  isDarkMode,
  unit,
}: {
  style: SlideBackgroundStyle;
  isDarkMode: boolean;
  unit?: number;
}) {
  if (style === "plain") return null;

  return (
    <div
      aria-hidden
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        ...getSlideBackgroundStyle(style, isDarkMode, unit ?? SLIDE_BACKGROUND_UNIT),
      }}
    />
  );
}
