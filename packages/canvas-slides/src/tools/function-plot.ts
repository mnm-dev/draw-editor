import {
  BaseBoxShapeTool,
  Editor,
  TLUiToolItem,
  createShapeId,
} from "@draw-editor/core";

export class FunctionPlotTool extends BaseBoxShapeTool {
  static override id = "function-plot";
  static override initial = "idle";
  override shapeType = "function-plot" as const;
}

export function register(editor: Editor) {
  return {
    id: "function-plot",
    icon: "function-plot",
    label: "Function Plot",
    kbd: "fp",
    onSelect: () => {
      const existing = editor
        .getCurrentPageShapes()
        .find((s) => s.type === "function-plot");

      if (existing) {
        editor.setCurrentTool("select");
        editor.select(existing.id);
        editor.setEditingShape(existing.id);
        return;
      }
      const id = createShapeId();
      editor.createShape({
        id,
        type: "function-plot",
        x: 0,
        y: 0,
        props: {
          w: 1920,
          h: 1080,
          xMin: -8,
          xMax: 8,
          yMin: -4.5,
          yMax: 4.5,
          showGrid: true,
          curves: [],
          points: [],
        },
      });

      editor.sendToBack([id]);
      editor.setCurrentTool("select");
      editor.select(id);
      editor.setEditingShape(id);
    },
  };
}
