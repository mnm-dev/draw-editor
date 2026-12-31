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
      const viewport = editor.getViewportPageBounds();

      editor.createShape({
        id,
        type: "formula",
        x: viewport.center.x - w / 2,
        y: viewport.center.y - h / 2,
      });

      editor.select(id);
      editor.setCurrentTool("select");
    },
  };
}
