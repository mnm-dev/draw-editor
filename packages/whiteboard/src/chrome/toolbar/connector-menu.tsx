import { useState } from "react";
import {
  DefaultColorStyle,
  getColorValue,
  useEditor,
  useValue,
  type TLDefaultColorStyle,
  type TLThemeColors,
} from "@draw-editor/core";
import { ArrowUpRightIcon, TypeIcon } from "lucide-react";
import { Button } from "../../ui/button";
import { cn } from "cn";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "../../ui/dropdown-menu";
import { useIsMobile } from "../../hooks/media-query";
import {
  ArrowKindOptions,
  DrawColorOptions,
  ToolbarButtonClassName,
} from "./style-options";

export function ConnectorMenu() {
  const editor = useEditor();
  const activeTool = useValue(
    "connector-menu-active-tool",
    () => editor.getCurrentToolId(),
    [editor],
  );
  const themeColors = useValue(
    "connector-menu-theme-colors",
    () => editor.getCurrentTheme().colors[editor.getColorMode()],
    [editor],
  ) as TLThemeColors;

  const isMobile = useIsMobile();

  const [connectorColor, setConnectorColor] = useState<TLDefaultColorStyle>(
    editor.getStyleForNextShape(DefaultColorStyle) ?? "black",
  );

  const connectorHex = getColorValue(themeColors, connectorColor, "solid");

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
            data-active={activeTool === "line"}
            onClick={() => selectTool("line")}
          />
        }
      >
        <ArrowUpRightIcon />
        {connectorHex && activeTool === "" && (
          <span
            aria-hidden
            className="pointer-events-none absolute right-0.5 bottom-0.5 size-2.5 rounded-full ring-2 ring-white"
            style={{ backgroundColor: connectorHex }}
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
        <div
          className={cn(
            "grid justify-center items-center border-foreground/10 gap-1",
            {
              "grid-cols-4 py-2": !isMobile,
              "grid-cols-5 px-2 ": isMobile,
            },
          )}
        >
          <DrawColorOptions
            onColorChange={(color) => setConnectorColor(color)}
          />
        </div>
        <div
          className={cn(
            "grid items-cemter justify-center gap-1 border-foreground/10",
            {
              "border-t grid-cols-4 py-2": !isMobile,
              "border-l grid-cols-1 px-2": isMobile,
            },
          )}
        >
          <ArrowKindOptions />
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
