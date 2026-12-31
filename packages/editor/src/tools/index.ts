import type {
  Editor,
  TLStateNodeConstructor,
  TLUiOverrides,
  TLUiToolsContextType,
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

export { FormulaTool, registerFormula };
export { FunctionPlotTool, registerFunctionPlot };
export { CompassTool, registerCompass };
export { ProtractorTool, registerProtractor };
export { RulerTool, registerRuler };
export { SetSquareTool, registerSetSquare };

export const CUSTOM_TOOL_IDS = [
  "formula",
  "function-plot",
  "ruler",
  "protractor",
  "set-square",
  "compass",
] as const;

export type CustomToolId = (typeof CUSTOM_TOOL_IDS)[number];

export const tools: TLStateNodeConstructor[] = [
  FormulaTool,
  RulerTool,
  FunctionPlotTool,
  CompassTool,
  ProtractorTool,
  SetSquareTool,
];

export const toolRegistrations = [
  registerFormula,
  registerFunctionPlot,
  registerCompass,
  registerProtractor,
  registerRuler,
  registerSetSquare,
];

/**
 * Registers the package's custom tool UI items into a TLUi tools map.
 * Useful when composing `<Tldraw>` manually instead of using `<CanvasEditor>`.
 */
export function applyCustomToolOverrides(
  editor: Editor,
  uiTools: TLUiToolsContextType,
) {
  for (const register of toolRegistrations) {
    const override = register(editor);
    uiTools[override.id] = override;
  }
  return uiTools;
}

export const toolOverrides: TLUiOverrides = {
  tools(editor, uiTools) {
    return applyCustomToolOverrides(editor, uiTools);
  },
};
