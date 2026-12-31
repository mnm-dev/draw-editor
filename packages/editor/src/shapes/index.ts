import type { TLAnyShapeUtilConstructor } from "@draw-editor/core";
import { FormulaShapeUtil, type FormulaShape } from "./formula";
import {
  FunctionPlotShapeUtil,
  type FunctionPlotShape,
  type PlotCurve,
  type PlotPoint,
} from "./function-plot";
import { CompassArcShapeUtil, type CompassArcShape } from "./compass";

export { FormulaShapeUtil, type FormulaShape };
export {
  FunctionPlotShapeUtil,
  type FunctionPlotShape,
  type PlotCurve,
  type PlotPoint,
};
export { CompassArcShapeUtil, type CompassArcShape };

export const shapeUtils: TLAnyShapeUtilConstructor[] = [
  FormulaShapeUtil,
  FunctionPlotShapeUtil,
  CompassArcShapeUtil,
];
