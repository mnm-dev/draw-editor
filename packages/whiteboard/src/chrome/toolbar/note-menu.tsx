import { useEffect, useState } from "react";
import {
  DefaultColorStyle,
  getColorValue,
  useEditor,
  useValue,
  type TLDefaultColorStyle,
  type TLThemeColors,
} from "@draw-editor/core";
import { StickyNoteIcon } from "lucide-react";
import { Button } from "../../ui/button";
import { cn } from "cn";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "../../ui/dropdown-menu";
import { useDrawPalette } from "../palette";
import { useIsMobile } from "../../hooks/media-query";
import { NoteColorOptions, ToolbarButtonClassName } from "./style-options";

export function NoteMenu() {
  const editor = useEditor();

  const activeTool = useValue(
    "note-menu-active-tool",
    () => editor.getCurrentToolId(),
    [editor],
  );
  const themeColors = useValue(
    "note-menu-theme-colors",
    () => editor.getCurrentTheme().colors[editor.getColorMode()],
    [editor],
  ) as TLThemeColors;

  const isMobile = useIsMobile();

  const [noteColor, setNoteColor] = useState<TLDefaultColorStyle>(
    editor.getStyleForNextShape(DefaultColorStyle) ?? "black",
  );

  const noteHex = getColorValue(themeColors, noteColor, "noteFill");

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon-xl"
            className={cn(ToolbarButtonClassName, "relative")}
            data-active={activeTool === "note"}
            onClick={() => editor.setCurrentTool("note")}
          />
        }
      >
        <StickyNoteIcon />
        {activeTool === "note" && (
          <span
            aria-hidden
            className="pointer-events-none absolute right-0.5 bottom-0.5 size-2.5 rounded-full ring-2 ring-white"
            style={{ backgroundColor: noteHex }}
          />
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="center"
        side={isMobile ? "top" : "left"}
        className={cn("flex bg-background/40 backdrop-blur", {
          "flex-col min-w-40": !isMobile,
          "flex-row overflow-x-scroll max-w-80": isMobile,
        })}
        style={{ width: "auto" }}
        sideOffset={10}
      >
        <div className="flex flex-col">
          <div
            className={cn(
              "grid justify-center items-center border-foreground/10 gap-1",
              {
                "grid-cols-4 py-2": !isMobile,
                "grid-cols-5 px-2 ": isMobile,
              },
            )}
          >
            <NoteColorOptions onColorChange={(color) => setNoteColor(color)} />
          </div>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
