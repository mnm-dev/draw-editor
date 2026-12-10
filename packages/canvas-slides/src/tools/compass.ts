import { BaseBoxShapeTool, createShapeId, Editor } from "@draw-editor/core";
import { triggerToggleInstrument } from "../components/instruments/provider";
declare module "@draw-editor/core" {
  export interface TLGlobalShapePropsMap {
    compass: {
      w: number;
      h: number;
      radius: number; // Distance between needle and pencil in px (100px = 1cm)
      armAngle: number; // Current angle of the pencil leg in degrees [0, 360)
    };
  }
}
export class CompassTool extends BaseBoxShapeTool {
  static override id = "compass";
  static override initial = "idle";
  override shapeType = "compass" as const;
}

export function register(editor: Editor) {
  return {
    id: "compass",
    icon: "compass",
    label: "Compass",
    kbd: "c",
    readonlyOk: true,
    onSelect: () => {
      triggerToggleInstrument("compass");
      editor.setCurrentTool(
        editor.getInstanceState().isReadonly ? "hand" : "select",
      );
    },
  };
}
