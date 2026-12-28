import { useEffect, useState } from "react";
import {
  DefaultColorStyle,
  DefaultDashStyle,
  getColorValue,
  useEditor,
  useValue,
  type TLDefaultColorStyle,
  type TLDefaultDashStyle,
  type TLThemeColors,
} from "@draw-editor/core";
import { EraserIcon, HighlighterIcon, PenIcon } from "lucide-react";
import { Button } from "../../ui/button";
import { cn } from "cn";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "../../ui/dropdown-menu";
import { useDrawPalette } from "../palette";
import { useIsMobile } from "../../hooks/media-query";
import {
  DashOptions,
  DrawColorOptions,
  HighlightColorOptions,
  ToolbarButtonClassName,
} from "./style-options";

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const normalized = hex.replace("#", "");
  const value = parseInt(
    normalized.length === 3
      ? normalized
          .split("")
          .map((c) => c + c)
          .join("")
      : normalized,
    16,
  );
  return {
    r: (value >> 16) & 0xff,
    g: (value >> 8) & 0xff,
    b: value & 0xff,
  };
}

function isLightColor(hex: string): boolean {
  const { r, g, b } = hexToRgb(hex);
  // Relative luminance, 0..255. Bright marker colors need dark ink; dark pen
  // colors need light ink.
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 150;
}

export function DrawMenu() {
  const editor = useEditor();
  const [drawColor, setDrawColor] = useState<TLDefaultColorStyle>(
    editor.getStyleForNextShape(DefaultColorStyle) ?? "black",
  );
  const [highlightColor, setHighlightColor] = useState<TLDefaultColorStyle>(
    editor.getStyleForNextShape(DefaultColorStyle) ?? "black",
  );
  const activeTool = useValue(
    "draw-menu-active-tool",
    () => editor.getCurrentToolId(),
    [editor],
  );
  const themeColors = useValue(
    "draw-menu-theme-colors",
    () => editor.getCurrentTheme().colors[editor.getColorMode()],
    [editor],
  ) as TLThemeColors;

  const isMobile = useIsMobile();

  const isDrawingTool = ["draw", "highlight", "eraser"].includes(activeTool);

  const drawHex = getColorValue(themeColors, drawColor, "solid");
  const highlightHex = getColorValue(
    themeColors,
    highlightColor,
    "highlightSrgb",
  );

  const cornerHex =
    activeTool === "draw"
      ? drawHex
      : activeTool === "highlight"
        ? highlightHex
        : null;

  const selectTool = (tool: string) => {
    editor.setCurrentTool(tool);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon-xl"
            className={cn(ToolbarButtonClassName, "relative")}
            data-active={isDrawingTool}
            onClick={() => selectTool("draw")}
          />
        }
      >
        {!isDrawingTool && <PenIcon />}
        {activeTool === "draw" && <PenIcon />}
        {activeTool === "highlight" && <HighlighterIcon />}
        {activeTool === "eraser" && <EraserIcon />}
        {cornerHex && (
          <span
            aria-hidden
            className="pointer-events-none absolute right-0.5 bottom-0.5 size-2.5 rounded-full ring-2 ring-white"
            style={{ backgroundColor: cornerHex }}
          />
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="center"
        side={isMobile ? "top" : "left"}
        className={cn("flex bg-background/40 backdrop-blur w-auto", {
          "flex-col min-w-40": !isMobile,
          "flex-row overflow-x-scroll max-w-80": isMobile,
        })}
        sideOffset={10}
      >
        <div
          className={cn("flex justify-between", {
            "flex-col px-2": isMobile,
            "py-2": !isMobile,
          })}
        >
          <Button
            className={cn(ToolbarButtonClassName, "rounded-full! ")}
            size="icon-lg"
            variant="ghost"
            data-active={activeTool === "draw"}
            onClick={() => selectTool("draw")}
            style={
              activeTool === "draw"
                ? {
                    backgroundColor: drawHex,
                    color: isLightColor(drawHex) ? "#000" : "#fff",
                  }
                : undefined
            }
          >
            <PenIcon />
          </Button>
          <Button
            className={cn(ToolbarButtonClassName, "rounded-full!")}
            size="icon-lg"
            variant="ghost"
            data-active={activeTool === "highlight"}
            onClick={() => selectTool("highlight")}
            style={
              activeTool === "highlight"
                ? {
                    backgroundColor: highlightHex,
                    color: isLightColor(highlightHex) ? "#000" : "#fff",
                  }
                : undefined
            }
          >
            <HighlighterIcon />
          </Button>
          <Button
            className={cn(ToolbarButtonClassName, "rounded-full!")}
            size="icon-lg"
            variant="ghost"
            data-active={activeTool === "eraser"}
            onClick={() => selectTool("eraser")}
          >
            <EraserIcon />
          </Button>
        </div>

        {activeTool !== "eraser" && (
          <div
            className={cn(
              "grid justify-center items-center border-foreground/10 gap-1",
              {
                "grid-cols-4 py-2 border-t": !isMobile,
                "border-l grid-cols-3 px-2": isMobile,
              },
            )}
          >
            {activeTool === "draw" && (
              <DrawColorOptions
                onColorChange={(color) => setDrawColor(color)}
              />
            )}
            {activeTool === "highlight" && (
              <HighlightColorOptions
                onColorChange={(color) => setHighlightColor(color)}
              />
            )}
          </div>
        )}
        {activeTool === "draw" && (
          <div
            className={cn(
              "grid items-cemter justify-center gap-1 border-foreground/10",
              {
                "border-t grid-cols-4 py-2": !isMobile,
                "border-l grid-cols-1 px-2": isMobile,
              },
            )}
          >
            <DashOptions />
          </div>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
