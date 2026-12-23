import type { Editor, TLPage, TLPageId } from "@draw-editor/core";

export const SLIDE_BACKGROUND_STYLES = [
  "plain",
  "ruled",
  "grid",
  "columns",
  "dots",
] as const;

export type SlideBackgroundStyle = (typeof SLIDE_BACKGROUND_STYLES)[number];

export const DEFAULT_SLIDE_BACKGROUND: SlideBackgroundStyle = "plain";
export const SLIDE_BACKGROUND_META_KEY = "slideBackground";
export const SLIDE_BACKGROUND_UNIT = 40;

export function isSlideBackgroundStyle(
  value: unknown,
): value is SlideBackgroundStyle {
  return (
    typeof value === "string" &&
    (SLIDE_BACKGROUND_STYLES as readonly string[]).includes(value)
  );
}

export function getPageSlideBackground(
  page: TLPage | undefined,
): SlideBackgroundStyle | undefined {
  const value = page?.meta?.[SLIDE_BACKGROUND_META_KEY];
  return isSlideBackgroundStyle(value) ? value : undefined;
}

export function resolveSlideBackground(
  page: TLPage | undefined,
  fallback: SlideBackgroundStyle | undefined,
): SlideBackgroundStyle {
  return (
    getPageSlideBackground(page) ??
    (isSlideBackgroundStyle(fallback) ? fallback : DEFAULT_SLIDE_BACKGROUND)
  );
}

export function setPageSlideBackground(
  editor: Editor,
  pageId: TLPageId,
  style: SlideBackgroundStyle,
) {
  const page = editor.getPage(pageId);
  if (!page) return;
  editor.updatePage({
    id: pageId,
    meta: { ...page.meta, [SLIDE_BACKGROUND_META_KEY]: style },
  });
}

export function setAllPagesSlideBackground(
  editor: Editor,
  style: SlideBackgroundStyle,
) {
  editor.run(() => {
    for (const page of editor.getPages()) {
      editor.updatePage({
        id: page.id,
        meta: { ...page.meta, [SLIDE_BACKGROUND_META_KEY]: style },
      });
    }
  });
}
