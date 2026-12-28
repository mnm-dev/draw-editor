import { useEffect, useState } from "react";
import {
  DefaultColorStyle,
  getColorValue,
  useEditor,
  useValue,
  type TLDefaultColorStyle,
  type TLThemeColors,
} from "@draw-editor/core";
import { TypeIcon } from "lucide-react";
import { Button } from "../../ui/button";
import { cn } from "cn";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "../../ui/dropdown-menu";
import { useDrawPalette } from "../palette";
import { useIsMobile } from "../../hooks/media-query";

interface Props {
  btnClassName?: string;
}

export function TextMenu({ btnClassName }: Props) {
  const editor = useEditor();
  const { draw: drawColors } = useDrawPalette();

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
  const [textColor, setTextColor] = useState<TLDefaultColorStyle>(
    initialColor as TLDefaultColorStyle,
  );

  // Keep the editor's next-shape style in sync with the active tool's
  // remembered color. Covers menu clicks and keyboard shortcuts (d / h).
  useEffect(() => {
    if (activeTool === "text") {
      editor.setStyleForNextShapes(DefaultColorStyle, textColor);
    }
  }, [activeTool, editor]);

  const textHex = getColorValue(themeColors, textColor, "solid");

  const selectTool = (tool: string) => {
    editor.setCurrentTool(tool);
  };

  const selectToolColor = (color: TLDefaultColorStyle) => {
    editor.setStyleForNextShapes(DefaultColorStyle, color);
    if (activeTool === "text") {
      setTextColor(color);
    }
  };

  const paletteColors = drawColors;
  const paletteVariant = "solid";
  const paletteSelected = textColor;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon-xl"
            className={cn(btnClassName, "relative")}
            data-active={activeTool === "text"}
            onClick={() => selectTool("text")}
          />
        }
      >
        <TypeIcon />
        {textHex && activeTool === "text" && (
          <span
            aria-hidden
            className="pointer-events-none absolute right-0.5 bottom-0.5 size-2.5 rounded-full ring-2 ring-white"
            style={{ backgroundColor: textHex }}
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
          <div
            className={cn(
              "grid justify-center items-center border-foreground/10 gap-3",
              {
                "grid-cols-2 py-4": !isMobile,
                "grid-cols-5 px-4 ": isMobile,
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
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
