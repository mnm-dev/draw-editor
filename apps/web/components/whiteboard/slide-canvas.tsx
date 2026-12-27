import type { CSSProperties } from "react";
import { useEditor, useValue } from "@mlsmart/editor";
import { PAGE_BOUNDS, resolveSlideBackground } from "./slide-utils";
import { SlideBackgroundPattern } from "./slide-backgrounds";

/** Watermark placement in page pixels; mirrored as percentages in the transition overlay. */
export const SLIDE_WATERMARK_STYLE: CSSProperties = {
  position: "absolute",
  right: `${(20 / PAGE_BOUNDS.w) * 100}%`,
  bottom: `${(16 / PAGE_BOUNDS.h) * 100}%`,
  height: `${(30 / PAGE_BOUNDS.h) * 100}%`,
  width: "auto",
  opacity: 0.3,
  pointerEvents: "none",
  userSelect: "none",
};

export function SlideOnTheCanvas() {
  const editor = useEditor();
  const isDarkMode = useValue(
    "slide-is-dark-mode",
    () => editor.user.getIsDarkMode(),
    [editor],
  );
  const currentPage = useValue(
    "slide-current-page",
    () => editor.getCurrentPage(),
    [editor],
  );
  const background = resolveSlideBackground(currentPage);

  return (
    <div
      style={{
        position: "absolute",
        left: PAGE_BOUNDS.x,
        top: PAGE_BOUNDS.y,
        width: PAGE_BOUNDS.w,
        height: PAGE_BOUNDS.h,
        overflow: "hidden",
        pointerEvents: "none",
        background: isDarkMode ? "#18181b" : "#ffffff",
      }}
    >
      <SlideBackgroundPattern
        style={background}
        isDarkMode={isDarkMode}
        unit={32}
      />
      <img
        src="/watermark.png"
        alt=""
        draggable={false}
        style={SLIDE_WATERMARK_STYLE}
      />
    </div>
  );
}
