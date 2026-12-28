import Editor from "./editor";

export type { EditorProps } from "./editor";
export { Whiteboard } from "./whiteboard";
export type { WhiteboardProps } from "./whiteboard";
export { BrandProvider, useBrand } from "./brand";
export type { BrandContextType } from "./brand";
export { useSlideNavigation } from "./slides/slide-navigation";
export {
  PAGE_BOUNDS,
  SLIDE_BACKGROUND_STYLES,
  DEFAULT_SLIDE_BACKGROUND,
  SLIDE_BACKGROUND_UNIT,
} from "./slides/slide-utils";
export type { SlideBackgroundStyle } from "./slides/slide-utils";

// Chrome component overrides (mirrors @draw-editor/core TLUiComponents).
export {
  WhiteboardComponentsProvider,
  useWhiteboardComponents,
} from "./chrome/components";
export type {
  WhiteboardComponents,
  WhiteboardComponentsProviderProps,
  UserMenuProps,
} from "./chrome/components";
export {
  DrawPaletteProvider,
  useDrawPalette,
  DEFAULT_DRAW_COLORS,
  DEFAULT_HIGHLIGHT_COLORS,
  DEFAULT_NOTE_COLORS,
} from "./chrome/palette";
export type { DrawPalette } from "./chrome/palette";
export { DefaultUserMenu } from "./chrome/default-user-menu";
export { DefaultMenuGroups } from "./chrome/default-menu-groups";
export { DefaultUndoRedo } from "./chrome/default-undo-redo";

// Minimal @draw-editor/core surface needed to build custom components and
// hooks against the whiteboard from the host app.
export { useEditor, useValue } from "@draw-editor/core";
export type { Editor, TLPage, TLPageId } from "@draw-editor/core";

export default Editor;
