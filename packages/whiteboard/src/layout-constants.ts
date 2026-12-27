/**
 * Chrome geometry used to size and position the slide (the tldraw app surface)
 * inside the whiteboard shell.
 *
 * The layout follows Padlet's slide editor disposition, driven by the shell's
 * own aspect ratio (not the viewport), so the whiteboard stays consistent when
 * embedded in a smaller host container:
 * - `side` (landscape: width > height): vertical slide rail on the left,
 *   vertical tool rail on the right, slide centered between them.
 * - `bottom` (portrait/square: width <= height): horizontal slide strip at the
 *   bottom, horizontal tool pill just above it, slide centered in the remaining
 *   space.
 *
 * Keep these numbers in sync with the responsive classes in the chrome
 * components.
 */
export type SlideLayoutMode = "side" | "bottom";

export interface SlideLayout {
  /** Horizontal inset reserved on each side for the chrome. */
  insetX: number;
  /** Height reserved at the top (header). */
  top: number;
  /** Height reserved at the bottom (bottom chrome in `bottom` mode). */
  bottom: number;
}

export interface SlideStageRect {
  left: number;
  top: number;
  width: number;
  height: number;
  /** Camera zoom that fits the 1920×1080 page exactly into the stage. */
  zoom: number;
  /** Which chrome disposition was used to compute this rectangle. */
  layout: SlideLayoutMode;
}

export const SLIDE_ASPECT = 1920 / 1080;

/** Matches Padlet: symmetric 92px side insets clear the 92px rail and right pill. */
export const SIDE_LAYOUT: SlideLayout = {
  insetX: 92,
  top: 68,
  bottom: 16,
};

/**
 * Matches our bottom chrome stack: 64px slide strip + 8px gap + 48px tool pill
 * = 120px reserved at the bottom; 48px header + 8px gap = 56px at the top.
 */
export const BOTTOM_LAYOUT: SlideLayout = {
  insetX: 16,
  top: 56,
  bottom: 120,
};

/** Bottom layout without the tool pill (readonly): 64px strip + 8px gap. */
export const BOTTOM_READONLY_LAYOUT: SlideLayout = {
  insetX: 16,
  top: 56,
  bottom: 72,
};

export function getSlideLayoutMode(
  width: number,
  height: number,
): SlideLayoutMode {
  return width > height ? "side" : "bottom";
}

export function getSlideLayout(
  mode: SlideLayoutMode,
  hasToolRail = true,
): SlideLayout {
  if (mode === "side") return SIDE_LAYOUT;
  // Without the tool pill (readonly), only the 64px slide strip + 8px gap
  // remains at the bottom.
  return hasToolRail ? BOTTOM_LAYOUT : BOTTOM_READONLY_LAYOUT;
}

/**
 * Computes the slide stage rectangle (relative to the shell) that fits the
 * 16:9 slide into the free area between the chrome, centered on both axes.
 * Returns `null` until the shell has a measurable size.
 */
export function getSlideStageRect(
  width: number,
  height: number,
  hasToolRail = true,
): SlideStageRect | null {
  if (width <= 0 || height <= 0) return null;

  const layoutMode = getSlideLayoutMode(width, height);
  const layout = getSlideLayout(layoutMode, hasToolRail);
  const areaLeft = layout.insetX;
  const areaRight = width - layout.insetX;
  const areaTop = layout.top;
  const areaBottom = height - layout.bottom;

  const availableW = Math.max(1, areaRight - areaLeft);
  const availableH = Math.max(1, areaBottom - areaTop);

  const stageWidth = Math.min(availableW, availableH * SLIDE_ASPECT);
  const stageHeight = stageWidth / SLIDE_ASPECT;

  const centerX = areaLeft + (areaRight - areaLeft) / 2;
  const centerY = areaTop + (areaBottom - areaTop) / 2;

  return {
    left: centerX - stageWidth / 2,
    top: centerY - stageHeight / 2,
    width: stageWidth,
    height: stageHeight,
    zoom: stageWidth / 1920,
    layout: layoutMode,
  };
}
