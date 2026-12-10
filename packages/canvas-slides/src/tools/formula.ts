import {
  BaseBoxShapeTool,
  createShapeId,
  Editor,
  TLUiToolItem,
} from "@draw-editor/core";

export class FormulaTool extends BaseBoxShapeTool {
  static override id = "formula";
  static override initial = "idle";
  override shapeType = "formula" as const;
}

export function register(editor: Editor): TLUiToolItem<string, string> {
  return {
    id: "formula",
    icon: "formula",
    label: "Formula",
    kbd: "f",
    onSelect: () => {
      const { w, h } = { w: 550, h: 200 };
      const id = createShapeId();

      editor.createShape({
        id,
        type: "formula",
        x: (1920 - w) / 2,
        y: (1080 - h) / 2,
      });

      editor.select(id);
      editor.setCurrentTool("select");
    },
  };
}
