import { Mafs, Coordinates, Plot, Theme, Point, Text } from "mafs";
import { compile } from "mathjs";
import {
  BaseBoxShapeUtil,
  HTMLContainer,
  RecordProps,
  T,
  TLShape,
  useValue,
} from "@draw-editor/core";

export type PlotCurve = {
  id: string;
  expr: string;
  color: string;
};
export type PlotPoint = {
  id: string;
  label: string;
  x: number;
  y: number;
  color: string;
};

declare module "@draw-editor/core" {
  export interface TLGlobalShapePropsMap {
    // ...keep your existing formula, ruler, protractor, set-square, compass, compass-arc entries
    "function-plot": {
      w: number;
      h: number;
      xMin: number;
      xMax: number;
      yMin: number;
      yMax: number;
      showGrid: boolean;
      curves: PlotCurve[];
      points: PlotPoint[];
    };
  }
}

export type FunctionPlotShape = TLShape<"function-plot">;

function compileMathExpression(expr: string): ((x: number) => number) | null {
  const trimmed = expr.trim();
  if (!trimmed) return null;
  try {
    const compiled = compile(trimmed);
    // Smoke-test evaluation at x = 1 to catch invalid identifiers early
    compiled.evaluate({ x: 1 });
    return (x: number) => {
      try {
        const res = compiled.evaluate({ x });
        return typeof res === "number" && Number.isFinite(res) ? res : NaN;
      } catch {
        return NaN;
      }
    };
  } catch {
    return null;
  }
}
const CURVE_COLORS = ["#2563eb", "#dc2626", "#16a34a", "#9333ea", "#ea580c"];

export class FunctionPlotShapeUtil extends BaseBoxShapeUtil<FunctionPlotShape> {
  static override type = "function-plot" as const;

  static override props: RecordProps<FunctionPlotShape> = {
    w: T.number,
    h: T.number,
    xMin: T.number,
    xMax: T.number,
    yMin: T.number,
    yMax: T.number,
    showGrid: T.boolean,
    curves: T.arrayOf(
      T.object({
        id: T.string,
        expr: T.string,
        color: T.string,
      }),
    ),
    points: T.arrayOf(
      T.object({
        id: T.string,
        label: T.string,
        x: T.number,
        y: T.number,
        color: T.string,
      }),
    ),
  };

  override getDefaultProps(): FunctionPlotShape["props"] {
    return {
      w: 1200,
      h: 880,
      xMin: -6,
      xMax: 6,
      yMin: -4,
      yMax: 4,
      showGrid: true,
      curves: [],
      points: [],
    };
  }

  override canEdit() {
    return true;
  }
  override canResize() {
    return true;
  }

  override hideResizeHandles() {
    return false;
  }
  override hideRotateHandle() {
    return true;
  }
  override getIndicatorPath(shape: FunctionPlotShape): Path2D {
    const path = new Path2D();
    path.rect(0, 0, shape.props.w, shape.props.h);
    return path;
  }

  override component(shape: FunctionPlotShape) {
    const isEditing = this.editor.getEditingShapeId() === shape.id;
    const isDarkMode = useValue(
      "isDarkMode",
      () => this.editor.user.getIsDarkMode(),
      [this.editor],
    );
    const { w, h, xMin, xMax, yMin, yMax, showGrid, curves, points } =
      shape.props;
    const panelWidth = Math.max(480, Math.min(w * 0.52, 640));

    const inputStyle: React.CSSProperties = {
      width: "100%",
      height: 46,
      padding: "8px 12px",
      borderRadius: 8,
      border: "1.5px solid var(--tl-color-divider)",
      background: "var(--tl-color-muted-2)",
      color: "inherit",
      fontSize: 18,
    };

    const validXMin = xMin < xMax ? xMin : -5;
    const validXMax = xMin < xMax ? xMax : 5;
    const validYMin = yMin < yMax ? yMin : -5;
    const validYMax = yMin < yMax ? yMax : 5;

    const updateCurve = (id: string, patch: Partial<PlotCurve>) => {
      this.editor.updateShape<FunctionPlotShape>({
        id: shape.id,
        type: "function-plot",
        props: {
          curves: curves.map((c) => (c.id === id ? { ...c, ...patch } : c)),
        },
      });
    };

    const addCurve = () => {
      const nextColor = CURVE_COLORS[curves.length % CURVE_COLORS.length];
      this.editor.updateShape<FunctionPlotShape>({
        id: shape.id,
        type: "function-plot",
        props: {
          curves: [
            ...curves,
            { id: `c-${Date.now()}`, expr: "x", color: nextColor },
          ],
        },
      });
    };

    const removeCurve = (id: string) => {
      if (curves.length <= 1) return;
      this.editor.updateShape<FunctionPlotShape>({
        id: shape.id,
        type: "function-plot",
        props: {
          curves: curves.filter((c) => c.id !== id),
        },
      });
    };

    const addPoint = () => {
      const nextLetter = String.fromCharCode(65 + (points.length % 26)); // A, B, C...
      const nextColor =
        CURVE_COLORS[(curves.length + points.length) % CURVE_COLORS.length];
      this.editor.updateShape<FunctionPlotShape>({
        id: shape.id,
        type: "function-plot",
        props: {
          points: [
            ...points,
            {
              id: `pt-${Date.now()}`,
              label: nextLetter,
              x: 1,
              y: 1,
              color: nextColor,
            },
          ],
        },
      });
    };

    const updatePoint = (id: string, patch: Partial<PlotPoint>) => {
      this.editor.updateShape<FunctionPlotShape>({
        id: shape.id,
        type: "function-plot",
        props: {
          points: points.map((p) => (p.id === id ? { ...p, ...patch } : p)),
        },
      });
    };

    const removePoint = (id: string) => {
      this.editor.updateShape<FunctionPlotShape>({
        id: shape.id,
        type: "function-plot",
        props: {
          points: points.filter((p) => p.id !== id),
        },
      });
    };

    return (
      <HTMLContainer
        style={{
          width: w,
          height: h,
          pointerEvents: isEditing ? "all" : "none",
          borderRadius: 10,
          overflow: isEditing ? "visible" : "hidden",
          border: `1.5px solid ${isDarkMode ? "rgba(255,255,255,0.2)" : "rgba(0,0,0,0.15)"}`,
          backgroundColor: isDarkMode ? "#141416" : "#ffffff",
          boxShadow: "0 4px 16px rgba(0, 0, 0, 0.08)",
          // Sync Mafs CSS variables with tldraw light/dark mode
          ["--mafs-bg" as any]: isDarkMode ? "#141416" : "#ffffff",
          ["--mafs-fg" as any]: isDarkMode ? "#e4e4e7" : "#18181b",
          ["--grid-line-subdivision-color" as any]: isDarkMode
            ? "rgba(255,255,255,0.06)"
            : "rgba(0,0,0,0.06)",
        }}
      >
        <div style={{ position: "relative", width: w, height: h }}>
          <Mafs
            width={w}
            height={h}
            pan={false}
            zoom={false}
            viewBox={{
              x: [validXMin, validXMax],
              y: [validYMin, validYMax],
              padding: 0,
            }}
          >
            <Coordinates.Cartesian subdivisions={showGrid ? 2 : false} />

            {curves.map((curve) => {
              const fn = compileMathExpression(curve.expr);
              if (!fn) return null;
              return (
                <Plot.OfX
                  key={curve.id}
                  y={fn}
                  color={curve.color || Theme.blue}
                  weight={2.75}
                />
              );
            })}
            {points.map((pt) => {
              if (!Number.isFinite(pt.x) || !Number.isFinite(pt.y)) return null;
              const displayLabel = pt.label.trim()
                ? `${pt.label.trim()}(${pt.x}, ${pt.y})`
                : `(${pt.x}, ${pt.y})`;

              return (
                <g
                  key={pt.id}
                  fontSize={20}
                  style={{
                    padding: "12px 16px",
                  }}
                >
                  <Point x={pt.x} y={pt.y} color={pt.color || Theme.red} />
                  <Text
                    x={pt.x}
                    y={pt.y}
                    attach="n"
                    attachDistance={14}
                    size={24}
                    color={pt.color || (isDarkMode ? "#f4f4f5" : "#18181b")}
                  >
                    {displayLabel}
                  </Text>
                </g>
              );
            })}
          </Mafs>

          {/* Top-left equation legend overlay */}
          <div
            style={{
              position: "absolute",
              top: 10,
              left: 10,
              display: "flex",
              flexDirection: "column",
              gap: 4,
              padding: "6px 10px",
              borderRadius: 6,
              backgroundColor: isDarkMode
                ? "rgba(24, 24, 27, 0.85)"
                : "rgba(255, 255, 255, 0.88)",
              border: `1px solid ${isDarkMode ? "rgba(255,255,255,0.14)" : "rgba(0,0,0,0.1)"}`,
              fontSize: 12,
              fontFamily: "monospace",
              color: isDarkMode ? "#f4f4f5" : "#18181b",
            }}
          >
            {curves.map((c, idx) => (
              <div
                key={c.id}
                style={{ display: "flex", alignItems: "center", gap: 6 }}
              >
                <span
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: "50%",
                    backgroundColor: c.color,
                    display: "inline-block",
                  }}
                />
                <span>
                  f{curves.length > 1 ? idx + 1 : ""}(x) = {c.expr || "..."}
                </span>
              </div>
            ))}
          </div>

          {isEditing && (
            <div
              onPointerDown={(e) => e.stopPropagation()}
              style={{
                position: "absolute",
                top: 20,
                right: 20,
                width: panelWidth,
                maxHeight: h - 40,
                overflowY: "auto",
                display: "flex",
                flexDirection: "column",
                gap: 16,
                padding: 22,
                borderRadius: 14,
                backgroundColor: "var(--tl-color-panel)",
                border: "2px solid var(--tl-color-selected)",
                boxShadow: "0 14px 36px rgba(0, 0, 0, 0.28)",
                color: "var(--tl-color-text)",
                fontSize: 18,
                zIndex: 20,
              }}
            >
              {/* Header */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  fontWeight: 700,
                  fontSize: 21,
                }}
              >
                <span>Functions f(x)</span>
                <button
                  type="button"
                  onClick={addCurve}
                  style={{
                    padding: "8px 16px",
                    fontSize: 17,
                    fontWeight: 600,
                    borderRadius: 8,
                    border: "1.5px solid var(--tl-color-divider)",
                    background: "var(--tl-color-low)",
                    color: "inherit",
                    cursor: "pointer",
                  }}
                >
                  + Add f(x)
                </button>
              </div>

              {/* Curve rows */}
              {curves.length === 0 ? (
                <div
                  style={{
                    padding: "20px",
                    borderRadius: 10,
                    background: "var(--tl-color-muted-2)",
                    textAlign: "center",
                    fontSize: 17,
                    color: "var(--tl-color-text-3)",
                  }}
                >
                  Empty coordinate plane. Click <strong>+ Add f(x)</strong> to
                  plot a curve.
                </div>
              ) : (
                curves.map((curve, idx) => {
                  const isValid = compileMathExpression(curve.expr) !== null;
                  return (
                    <div
                      key={curve.id}
                      style={{ display: "flex", alignItems: "center", gap: 10 }}
                    >
                      <input
                        type="color"
                        value={curve.color}
                        onChange={(e) =>
                          updateCurve(curve.id, { color: e.target.value })
                        }
                        style={{
                          width: 40,
                          height: 40,
                          border: "none",
                          padding: 0,
                          background: "none",
                          cursor: "pointer",
                        }}
                      />
                      <input
                        autoFocus={idx === 0}
                        value={curve.expr}
                        placeholder="e.g. sin(x), x^2 - 2"
                        onChange={(e) =>
                          updateCurve(curve.id, { expr: e.target.value })
                        }
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === "Escape") {
                            this.editor.setEditingShape(null);
                          }
                        }}
                        style={{
                          flex: 1,
                          height: 48,
                          padding: "8px 14px",
                          fontFamily: "monospace",
                          fontSize: 19,
                          borderRadius: 8,
                          border: `2px solid ${isValid ? "var(--tl-color-divider)" : "#ef4444"}`,
                          background: "var(--tl-color-muted-2)",
                          color: "inherit",
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => removeCurve(curve.id)}
                        title="Remove curve"
                        style={{
                          padding: "6px 12px",
                          fontSize: 22,
                          border: "none",
                          background: "transparent",
                          color: "#ef4444",
                          cursor: "pointer",
                          fontWeight: 700,
                        }}
                      >
                        ×
                      </button>
                    </div>
                  );
                })
              )}

              {/* Plottable Points Section */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  fontWeight: 700,
                  fontSize: 20,
                  marginTop: 4,
                }}
              >
                <span>Points A(x, y)</span>
                <button
                  type="button"
                  onClick={addPoint}
                  style={{
                    padding: "6px 14px",
                    fontSize: 16,
                    fontWeight: 600,
                    borderRadius: 8,
                    border: "1.5px solid var(--tl-color-divider)",
                    background: "var(--tl-color-low)",
                    color: "inherit",
                    cursor: "pointer",
                  }}
                >
                  + Add Point
                </button>
              </div>

              {points.map((pt) => (
                <div
                  key={pt.id}
                  style={{ display: "flex", alignItems: "center", gap: 8 }}
                >
                  <input
                    type="color"
                    value={pt.color}
                    onChange={(e) =>
                      updatePoint(pt.id, { color: e.target.value })
                    }
                    style={{
                      width: 36,
                      height: 36,
                      border: "none",
                      padding: 0,
                      background: "none",
                      cursor: "pointer",
                    }}
                  />
                  <input
                    value={pt.label}
                    placeholder="A"
                    maxLength={6}
                    onChange={(e) =>
                      updatePoint(pt.id, { label: e.target.value })
                    }
                    style={{
                      ...inputStyle,
                      width: 64,
                      textAlign: "center",
                      fontWeight: 700,
                    }}
                  />
                  <input
                    type="number"
                    step="any"
                    value={pt.x}
                    placeholder="x"
                    onChange={(e) =>
                      updatePoint(pt.id, { x: Number(e.target.value) })
                    }
                    style={inputStyle}
                  />
                  <input
                    type="number"
                    step="any"
                    value={pt.y}
                    placeholder="y"
                    onChange={(e) =>
                      updatePoint(pt.id, { y: Number(e.target.value) })
                    }
                    style={inputStyle}
                  />
                  <button
                    type="button"
                    onClick={() => removePoint(pt.id)}
                    title="Remove point"
                    style={{
                      padding: "6px 10px",
                      fontSize: 22,
                      border: "none",
                      background: "transparent",
                      color: "#ef4444",
                      cursor: "pointer",
                      fontWeight: 700,
                    }}
                  >
                    ×
                  </button>
                </div>
              ))}

              {/* Domain & Range Bounds */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 14,
                }}
              >
                <div
                  style={{ display: "flex", flexDirection: "column", gap: 6 }}
                >
                  <span style={{ fontSize: 16, fontWeight: 600 }}>
                    X Min / Max
                  </span>
                  <div style={{ display: "flex", gap: 8 }}>
                    <input
                      type="number"
                      value={xMin}
                      onChange={(e) =>
                        this.editor.updateShape<FunctionPlotShape>({
                          id: shape.id,
                          type: "function-plot",
                          props: { xMin: Number(e.target.value) },
                        })
                      }
                      style={inputStyle}
                    />
                    <input
                      type="number"
                      value={xMax}
                      onChange={(e) =>
                        this.editor.updateShape<FunctionPlotShape>({
                          id: shape.id,
                          type: "function-plot",
                          props: { xMax: Number(e.target.value) },
                        })
                      }
                      style={inputStyle}
                    />
                  </div>
                </div>

                <div
                  style={{ display: "flex", flexDirection: "column", gap: 6 }}
                >
                  <span style={{ fontSize: 16, fontWeight: 600 }}>
                    Y Min / Max
                  </span>
                  <div style={{ display: "flex", gap: 8 }}>
                    <input
                      type="number"
                      value={yMin}
                      onChange={(e) =>
                        this.editor.updateShape<FunctionPlotShape>({
                          id: shape.id,
                          type: "function-plot",
                          props: { yMin: Number(e.target.value) },
                        })
                      }
                      style={inputStyle}
                    />
                    <input
                      type="number"
                      value={yMax}
                      onChange={(e) =>
                        this.editor.updateShape<FunctionPlotShape>({
                          id: shape.id,
                          type: "function-plot",
                          props: { yMax: Number(e.target.value) },
                        })
                      }
                      style={inputStyle}
                    />
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginTop: 6,
                }}
              >
                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    cursor: "pointer",
                    fontSize: 17,
                  }}
                >
                  <input
                    type="checkbox"
                    checked={showGrid}
                    onChange={(e) =>
                      this.editor.updateShape<FunctionPlotShape>({
                        id: shape.id,
                        type: "function-plot",
                        props: { showGrid: e.target.checked },
                      })
                    }
                    style={{ width: 20, height: 20 }}
                  />
                  <span>Show Grid</span>
                </label>

                <button
                  type="button"
                  onClick={() => this.editor.setEditingShape(null)}
                  style={{
                    padding: "10px 22px",
                    fontSize: 18,
                    borderRadius: 8,
                    border: "none",
                    background: "var(--tl-color-selected)",
                    color: "#ffffff",
                    cursor: "pointer",
                    fontWeight: 600,
                  }}
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>
      </HTMLContainer>
    );
  }
}
