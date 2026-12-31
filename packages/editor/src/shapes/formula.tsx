import {
  BaseBoxShapeUtil,
  DefaultColorStyle,
  HTMLContainer,
  RecordProps,
  T,
  TLBaseShape,
  TLDefaultColorStyle,
} from "@draw-editor/core";
import katex from "katex";

declare module "@draw-editor/core" {
  export interface TLGlobalShapePropsMap {
    formula: {
      w: number;
      h: number;
      latex: string;
      color?: TLDefaultColorStyle;
    };
  }
}

export type FormulaShape = TLBaseShape<
  "formula",
  {
    w: number;
    h: number;
    latex: string;
    color?: TLDefaultColorStyle;
  }
>;

export class FormulaShapeUtil extends BaseBoxShapeUtil<FormulaShape> {
  static override type = "formula" as const;

  static override props: RecordProps<FormulaShape> = {
    w: T.number,
    h: T.number,
    latex: T.string,
    color: DefaultColorStyle,
  };

  override getIndicatorPath(shape: FormulaShape): Path2D {
    const path = new Path2D();
    path.rect(0, 0, shape.props.w, shape.props.h);
    return path;
  }
  override canEdit() {
    return true;
  }

  override getDefaultProps(): FormulaShape["props"] {
    return {
      w: 550,
      h: 200,
      latex: String.raw`E = mc^2 \quad \int_a^b f(x)\,dx`,
      color: "black",
    };
  }

  override component(shape: FormulaShape) {
    const isEditing = this.editor.getEditingShapeId() === shape.id;

    const html = katex.renderToString(
      shape.props.latex || "\\text{Empty formula}",
      {
        throwOnError: false,
        displayMode: true,
      },
    );

    return (
      <HTMLContainer
        id={shape.id}
        style={{
          width: shape.props.w,
          height: shape.props.h,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",

          pointerEvents: isEditing ? "all" : "none",
          padding: 8,
        }}
      >
        {isEditing ? (
          <textarea
            autoFocus
            value={shape.props.latex}
            onPointerDown={(e) => e.stopPropagation()}
            onChange={(e) =>
              this.editor.updateShape({
                id: shape.id,
                type: "formula" as any,
                props: { latex: e.target.value },
              })
            }
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === "Escape") {
                this.editor.setEditingShape(null);
              }
            }}
            style={{
              width: "100%",
              padding: "6px 10px",
              fontSize: 16,
              fontFamily: "monospace",
              borderRadius: 6,
              height: "100%",
              border: "1px solid var(--tl-color-selected)",
              background: "var(--tl-color-panel)",
              color: "var(--tl-color-text)",
            }}
          />
        ) : (
          <div
            style={{
              fontSize: Math.max(16, Math.min(shape.props.h * 0.45, 48)),
            }}
            dangerouslySetInnerHTML={{ __html: html }}
          />
        )}
      </HTMLContainer>
    );
  }
}
