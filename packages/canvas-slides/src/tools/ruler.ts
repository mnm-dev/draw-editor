import { BaseBoxShapeTool, createShapeId, Editor } from "@draw-editor/core";
import { triggerToggleInstrument } from "../components/instruments/provider";
declare module "@draw-editor/core" {
  export interface TLGlobalShapePropsMap {
    ruler: {
      w: number;
      h: number;
    };
  }
}
export class RulerTool extends BaseBoxShapeTool {
  static override id = "ruler";
  static override initial = "idle";
  override shapeType = "ruler" as const;
}

export function register(editor: Editor) {
  return {
    id: "ruler",
    icon: "ruler",
    label: "Ruler",
    kbd: "r",
    readonlyOk: true,
    onSelect: () => {
      triggerToggleInstrument("ruler");
      editor.setCurrentTool(
        editor.getInstanceState().isReadonly ? "hand" : "select",
      );
    },
  };
}
