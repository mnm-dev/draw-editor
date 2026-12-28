import { useEffect, useState } from "react";
import {
  DefaultColorStyle,
  getColorValue,
  useEditor,
  useValue,
  type TLDefaultColorStyle,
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

interface Props {
  btnClassName?: string;
}

export function DrawMenu({ btnClassName }: Props) {
  const editor = useEditor();
  const { draw: drawColors, highlight: highlightColors } = useDrawPalette();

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

  // Per-tool remembered colors. Both start from the editor's current
  // next-shape color (`black` by default: dark pen / yellow marker).
  const initialColor =
    editor.getStyleForNextShape(DefaultColorStyle) ?? "black";
  const [drawColor, setDrawColor] = useState<TLDefaultColorStyle>(
    initialColor as TLDefaultColorStyle,
  );
  const [highlightColor, setHighlightColor] = useState<TLDefaultColorStyle>(
    initialColor as TLDefaultColorStyle,
  );

  // Keep the editor's next-shape style in sync with the active tool's
  // remembered color. Covers menu clicks and keyboard shortcuts (d / h).
  useEffect(() => {
    if (activeTool === "draw") {
      editor.setStyleForNextShapes(DefaultColorStyle, drawColor);
    } else if (activeTool === "highlight") {
      editor.setStyleForNextShapes(DefaultColorStyle, highlightColor);
    }
  }, [activeTool, drawColor, highlightColor, editor]);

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

  const selectToolColor = (color: TLDefaultColorStyle) => {
    editor.setStyleForNextShapes(DefaultColorStyle, color);
    if (activeTool === "draw") {
      setDrawColor(color);
    } else if (activeTool === "highlight") {
      setHighlightColor(color);
    }
  };

  const paletteColors =
    activeTool === "draw"
      ? drawColors
      : activeTool === "highlight"
        ? highlightColors
        : null;
  const paletteVariant = activeTool === "draw" ? "solid" : "highlightSrgb";
  const paletteSelected = activeTool === "draw" ? drawColor : highlightColor;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon-xl"
            className={cn(btnClassName, "relative")}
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
        className="bg-background/40 backdrop-blur"
        style={{ width: "auto" }}
        sideOffset={10}
      >
        <div
          className={cn("flex", {
            "flex-col": !isMobile,
            "flex-row": isMobile,
          })}
        >
          <Button
            className={cn(btnClassName, "rounded-full! ", {
              "mx-auto": !isMobile,
              "my-auto": isMobile,
            })}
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
          <div
            className={cn("flex ", {
              "mx-auto": !isMobile,
              "my-auto flex-col": isMobile,
            })}
          >
            <Button
              className={cn(btnClassName, "rounded-full!")}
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
              className={cn(btnClassName, "rounded-full!")}
              size="icon-lg"
              variant="ghost"
              data-active={activeTool === "eraser"}
              onClick={() => selectTool("eraser")}
            >
              <EraserIcon />
            </Button>
          </div>
          {paletteColors && (
            <div
              className={cn(
                "grid justify-center items-center border-foreground/10 gap-3",
                {
                  "grid-cols-2 py-4 mt-2 border-t": !isMobile,
                  "border-l grid-cols-5 px-4 ": isMobile,
                },
              )}
            >
              {paletteColors.map((color) => {
                const hex = getColorValue(themeColors, color, paletteVariant);
                const isSelected = color === paletteSelected;
                return (
                  <button
                    key={color}
                    type="button"
                    title={color}
                    aria-label={`${color} color`}
                    aria-pressed={isSelected}
                    onClick={() => selectToolColor(color)}
                    className={cn(
                      "size-5 mx-auto shrink-0 cursor-pointer rounded-full border transition-transform hover:scale-110",
                      isSelected
                        ? "border-foreground/50 ring-2 ring-foreground/25 ring-offset-1 ring-offset-background"
                        : "border-black/10",
                    )}
                    style={{ backgroundColor: hex }}
                  />
                );
              })}
            </div>
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
