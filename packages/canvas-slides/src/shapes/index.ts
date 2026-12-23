import type { TLAnyShapeUtilConstructor } from "@draw-editor/core";
import { SlidesEmbedShapeUtil } from "./embed";
import { FormulaShapeUtil } from "./formula";
import { FunctionPlotShapeUtil } from "./function-plot";
import { CompassArcShapeUtil } from "./compass";

export const shapeUtils: TLAnyShapeUtilConstructor[] = [
  SlidesEmbedShapeUtil,
  FormulaShapeUtil,
  FunctionPlotShapeUtil,
  CompassArcShapeUtil,
];
