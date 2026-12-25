import Editor from "./editor";

export type { EditorProps } from "./editor";
export type { CanvasSildesProps } from "./canvas-slides";
export type { ConfigContextType, SlideBackgroundStyle } from "./config";
export {
  SLIDE_BACKGROUND_STYLES,
  type SlideBackgroundStyle as SlideBackgroundType,
} from "./utilities/slide-background";
export {
  ACTIVITY_LINK_DEFINITIONS,
  ACTIVITY_LINK_ENTRIES,
  CURATED_EMBED_TYPES,
} from "./utilities/activity-links";
export type {
  ActivityCardTheme,
  ActivityInfo,
  ActivityLinkEditConfig,
  ActivityLinkEntry,
} from "./utilities/activity-links";
export type {
  TLAsset,
  TLAssetStore,
  TLStoreSnapshot,
  TLEditorSnapshot,
  Editor,
  HistoryEntry,
  TLPageId,
  TLRecord,
} from "@draw-editor/core";

export default Editor;
