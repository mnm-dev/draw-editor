import {
  Circle2d,
  DefaultColorStyle,
  DefaultDashStyle,
  RecordProps,
  SVGContainer,
  ShapeUtil,
  T,
  TLDefaultColorStyle,
  TLDefaultDashStyle,
  TLShape,
  useValue,
} from "@draw-editor/core";
import { getShapeStrokeColor } from "../utilities/colors";

declare module "@draw-editor/core" {
  export interface TLGlobalShapePropsMap {
    "compass-arc": {
      cx: number;
      cy: number;
      r: number;
      startAngle: number;
      sweepAngle: number;
      color: TLDefaultColorStyle;
      dash: TLDefaultDashStyle;
    };
  }
}

export type CompassArcShape = TLShape<"compass-arc">;

export class CompassArcShapeUtil extends ShapeUtil<CompassArcShape> {
  static override type = "compass-arc" as const;

  static override props: RecordProps<CompassArcShape> = {
    cx: T.number,
    cy: T.number,
    r: T.number,
    startAngle: T.number,
    sweepAngle: T.number,
    color: DefaultColorStyle,
    dash: DefaultDashStyle,
  };

  override canResize() {
    return false;
  }

  override getDefaultProps(): CompassArcShape["props"] {
    return {
      cx: 960,
      cy: 540,
      r: 150,
      startAngle: 0,
      sweepAngle: 90,
      color: "black",
      dash: "draw",
    };
  }

  override getGeometry(shape: CompassArcShape) {
    const { cx, cy, r } = shape.props;
    return new Circle2d({
      x: cx - r,
      y: cy - r,
      radius: Math.max(1, r),
      isFilled: false,
    });
  }

  override getIndicatorPath(shape: CompassArcShape): Path2D {
    const { cx, cy, r, startAngle, sweepAngle } = shape.props;
    const path = new Path2D();
    if (Math.abs(sweepAngle) >= 358) {
      path.arc(cx, cy, r, 0, Math.PI * 2);
    } else {
      const sRad = (startAngle * Math.PI) / 180;
      const eRad = ((startAngle + sweepAngle) * Math.PI) / 180;
      path.arc(cx, cy, r, sRad, eRad, sweepAngle < 0);
    }
    return path;
  }

  override component(shape: CompassArcShape) {
    const isDarkMode = useValue(
      "isDarkMode",
      () => this.editor.user.getIsDarkMode(),
      [this.editor],
    );
    const strokeColor = getShapeStrokeColor(shape.props.color, isDarkMode);
    const { cx, cy, r, startAngle, sweepAngle, dash } = shape.props;
    const strokeDasharray =
      dash === "dashed" ? "10 8" : dash === "dotted" ? "2 6" : undefined;

    const absSweep = Math.abs(sweepAngle);
    if (absSweep < 0.5) return null;

    const d =
      absSweep >= 358
        ? `M ${cx - r} ${cy} A ${r} ${r} 0 1 0 ${cx + r} ${cy} A ${r} ${r} 0 1 0 ${cx - r} ${cy}`
        : (() => {
            const sRad = (startAngle * Math.PI) / 180;
            const eRad = ((startAngle + sweepAngle) * Math.PI) / 180;
            const sx = cx + r * Math.cos(sRad);
            const sy = cy + r * Math.sin(sRad);
            const ex = cx + r * Math.cos(eRad);
            const ey = cy + r * Math.sin(eRad);
            return `M ${sx} ${sy} A ${r} ${r} 0 ${absSweep > 180 ? 1 : 0} ${sweepAngle >= 0 ? 1 : 0} ${ex} ${ey}`;
          })();

    return (
      <SVGContainer>
        <path
          d={d}
          fill="none"
          stroke={strokeColor}
          strokeWidth={3}
          strokeLinecap="round"
          strokeDasharray={strokeDasharray}
        />
      </SVGContainer>
    );
  }
}
