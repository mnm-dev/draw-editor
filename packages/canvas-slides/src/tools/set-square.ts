import { BaseBoxShapeTool, createShapeId, Editor } from "@draw-editor/core";
import { triggerToggleInstrument } from "../components/instruments/provider";

declare module "@draw-editor/core" {
  export interface TLGlobalShapePropsMap {
    "set-square": {
      w: number;
      h: number;
      variant: "45-45-90" | "30-60-90";
    };
  }
}

export class SetSquareTool extends BaseBoxShapeTool {
  static override id = "set-square";
  static override initial = "idle";
  override shapeType = "set-square" as const;
}

export function register(editor: Editor) {
  return {
    id: "set-square",
    icon: "set-square",
    label: "Set Square",
    kbd: "t",
    readonlyOk: true,
    onSelect: () => {
      triggerToggleInstrument("set-square");
      editor.setCurrentTool(
        editor.getInstanceState().isReadonly ? "hand" : "select",
      );
    },
  };
}
