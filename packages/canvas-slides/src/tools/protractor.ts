import { BaseBoxShapeTool, createShapeId, Editor } from "@draw-editor/core";
import { triggerToggleInstrument } from "../components/instruments/provider";
declare module "@draw-editor/core" {
  export interface TLGlobalShapePropsMap {
    protractor: {
      w: number;
      h: number;

      armAngle: number; // 0° to 180° measured from the right baseline
    };
  }
}
export class ProtractorTool extends BaseBoxShapeTool {
  static override id = "protractor";
  static override initial = "idle";
  override shapeType = "protractor" as const;
}

export function register(editor: Editor) {
  return {
    id: "protractor",
    icon: "protractor", // Or custom Lucide SVG via assetUrls.icons
    label: "Protractor",
    kbd: "p",
    readonlyOk: true,
    onSelect: () => {
      triggerToggleInstrument("protractor");
      editor.setCurrentTool(
        editor.getInstanceState().isReadonly ? "hand" : "select",
      );
    },
  };
}
