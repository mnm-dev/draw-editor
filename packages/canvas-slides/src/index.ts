import Editor, { useEditor } from "./editor";

export type { EditorProps } from "./editor";
export type { CanvasSildesProps } from "./canvas-slides";
export type {
  TLAsset,
  TLStoreSnapshot,
  TLEditorSnapshot,
  Editor,
  HistoryEntry,
  TLPageId,
  TLRecord,
} from "@draw-editor/core";

export { useEditor };
export default Editor;
