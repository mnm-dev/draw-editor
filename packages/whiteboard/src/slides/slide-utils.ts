import {
  PageRecordType,
  type Editor,
  type TLPage,
  type TLPageId,
} from "@draw-editor/core";

export const PAGE_BOUNDS = { x: 0, y: 0, w: 1920, h: 1080 };
export const CANVAS_BACKGROUND = "#f2f0eb";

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
  fallback: SlideBackgroundStyle | undefined = DEFAULT_SLIDE_BACKGROUND,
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

export function createSlide(editor: Editor) {
  const pages = editor.getPages();
  const current = editor.getCurrentPage();
  const background = resolveSlideBackground(current);
  const id = PageRecordType.createId();
  editor.createPage({
    id,
    name: `Page ${pages.length + 1}`,
    meta: { [SLIDE_BACKGROUND_META_KEY]: background },
  });
  editor.setCurrentPage(id);
  editor.selectNone();
}

export function duplicateSlide(editor: Editor, pageId: TLPageId) {
  editor.duplicatePage(pageId);
  editor.selectNone();
}

export function deleteSlide(editor: Editor, pageId: TLPageId) {
  editor.deletePage(pageId);
  editor.selectNone();
}

export function renameSlide(editor: Editor, pageId: TLPageId, name: string) {
  const trimmed = name.trim();
  if (!trimmed) return;
  editor.updatePage({ id: pageId, name: trimmed });
}

export function reorderSlides(editor: Editor, fromIdx: number, toIdx: number) {
  if (fromIdx === toIdx) return;
  const pages = [...editor.getPages()];
  if (fromIdx < 0 || fromIdx >= pages.length) return;
  if (toIdx < 0 || toIdx >= pages.length) return;

  const slotIndexes = pages.map((page) => page.index);
  const [moved] = pages.splice(fromIdx, 1);
  pages.splice(toIdx, 0, moved);

  editor.run(() => {
    pages.forEach((page, index) => {
      editor.updatePage({ id: page.id, index: slotIndexes[index] });
    });
  });
}
