/**
 * Chrome geometry used to size and position the slide (the tldraw app surface)
 * inside the whiteboard shell.
 *
 * Keep these numbers in sync with the responsive classes in the chrome
 * components. Responsiveness is driven by the shell's own width (a CSS
 * container query `@min-[1024px]`), not the viewport, so the whiteboard stays
 * consistent when embedded in a smaller host container:
 * - `compact` applies below 1024px of shell width, where the slide rail becomes
 *   a horizontal strip under the header.
 * - `desktop` applies at 1024px and above, where the slide rail sits on the left.
 */
export interface SlideLayout {
  /** Width occupied by the left rail (compact: outer margin). */
  leftRail: number;
  /** Width occupied by the right tool rail (including its outer margin). */
  rightRail: number;
  /** Height occupied by the header (and compact slide strip). */
  top: number;
  /** Outer margin at the bottom. */
  bottom: number;
  /** Extra breathing room between the chrome and the slide. */
  gap: number;
}

export interface SlideStageRect {
  left: number;
  top: number;
  width: number;
  height: number;
  /** Camera zoom that fits the 1920×1080 page exactly into the stage. */
  zoom: number;
}

export const COMPACT_BREAKPOINT = 1024;
export const SLIDE_ASPECT = 1920 / 1080;

export const DESKTOP_LAYOUT: SlideLayout = {
  leftRail: 142,
  rightRail: 68,
  top: 72,
  bottom: 24,
  gap: 10,
};

export const COMPACT_LAYOUT: SlideLayout = {
  leftRail: 12,
  rightRail: 56,
  top: 120,
  bottom: 10,
  gap: 8,
};

export function getSlideLayout(width: number): SlideLayout {
  return width < COMPACT_BREAKPOINT ? COMPACT_LAYOUT : DESKTOP_LAYOUT;
}

/**
 * Computes the slide stage rectangle (relative to the shell) that fits the
 * 16:9 slide into the free area between the chrome, centered on both axes.
 * Returns `null` until the shell has a measurable size.
 */
export function getSlideStageRect(
  width: number,
  height: number,
): SlideStageRect | null {
  if (width <= 0 || height <= 0) return null;

  const layout = getSlideLayout(width);
  const areaLeft = layout.leftRail;
  const areaRight = width - layout.rightRail;
  const areaTop = layout.top;
  const areaBottom = height - layout.bottom;

  const availableW = Math.max(120, areaRight - areaLeft - layout.gap * 2);
  const availableH = Math.max(67.5, areaBottom - areaTop - layout.gap * 2);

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
  };
}
