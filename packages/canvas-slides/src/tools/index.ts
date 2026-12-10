import {
  Editor,
  TLStateNodeConstructor,
  TLUiToolItem,
} from "@draw-editor/core";
import { FormulaTool, register as registerFormula } from "./formula";
import {
  FunctionPlotTool,
  register as registerFunctionPlot,
} from "./function-plot";
import { CompassTool, register as registerCompass } from "./compass";
import { ProtractorTool, register as registerProtractor } from "./protractor";
import { RulerTool, register as registerRuler } from "./ruler";
import { SetSquareTool, register as registerSetSquare } from "./set-square";

export const tools: TLStateNodeConstructor[] = [
  FormulaTool,
  RulerTool,
  FunctionPlotTool,
  CompassTool,
  ProtractorTool,
  SetSquareTool,
];

export const overrides = [
  registerFormula,
  registerFunctionPlot,
  registerCompass,
  registerProtractor,
  registerRuler,
  registerSetSquare,
];
