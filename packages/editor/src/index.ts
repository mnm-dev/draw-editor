/**
 * @mlsmart/editor
 *
 * A tldraw-based infinite-canvas editor with formula and function-plot shapes,
 * geometry instruments (ruler, protractor, set square, compass), and their
 * tools, persisted instrument records, icons, and styles.
 */

export * from "@draw-editor/core";

export { CanvasEditor, type CanvasEditorProps } from "./editor";

export { customAssetUrls, icons, svgs } from "./assets";

export * from "./shapes";
export * from "./tools";
export * from "./instruments";
export * from "./constants";
export { getShapeStrokeColor } from "./utilities/colors";
export { startPageDrag } from "./utilities/start-drag";
