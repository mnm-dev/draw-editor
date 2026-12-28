import { useEditor, useValue } from "@draw-editor/core";
import { ButtonGroup } from "../ui/button-group";
import { LaserIcon, MousePointerIcon, PointerIcon } from "lucide-react";
import { Button } from "../ui/button";
import { useIsMobile } from "../hooks/media-query";
import { cn } from "cn";

import { DrawMenu } from "./toolbar/draw-menu";
import { TextMenu } from "./toolbar/text-menu";
import { NoteMenu } from "./toolbar/note-menu";
import { GeoMenu } from "./toolbar/geo-menu";
import { ToolbarButtonClassName } from "./toolbar/style-options";
import { ConnectorMenu } from "./toolbar/connector-menu";

export function DefaultToolbar() {
  const editor = useEditor();
  const isMobile = useIsMobile();

  const groupClass = cn(
    "bg-background/40 rounded-l-lg p-1 gap-1",
    isMobile && "rounded-lg!",
  );

  const activeTool = useValue(
    "tool-rail-active-tool",
    () => editor.getCurrentToolId(),
    [editor],
  );
  return (
    <div
      className={cn(
        "pointer-events-auto flex flex-col gap-2",
        isMobile && "flex-row",
      )}
    >
      <ButtonGroup
        className={groupClass}
        orientation={isMobile ? "horizontal" : "vertical"}
      >
        <Button
          type="button"
          variant="ghost"
          size="icon-xl"
          className={ToolbarButtonClassName}
          onClick={() => editor.setCurrentTool("hand")}
          data-active={activeTool === "hand"}
        >
          <PointerIcon />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-xl"
          className={ToolbarButtonClassName}
          onClick={() => editor.setCurrentTool("laser")}
          data-active={activeTool === "laser"}
        >
          <LaserIcon className="rotate-45" />
        </Button>
      </ButtonGroup>
      <ButtonGroup
        className={groupClass}
        orientation={isMobile ? "horizontal" : "vertical"}
      >
        <Button
          type="button"
          variant="ghost"
          size="icon-xl"
          className={ToolbarButtonClassName}
          onClick={() => editor.setCurrentTool("select")}
          data-active={activeTool === "select"}
        >
          <MousePointerIcon />
        </Button>
        <DrawMenu />
        <TextMenu />
        <NoteMenu />
        <GeoMenu />
        <ConnectorMenu />
      </ButtonGroup>
    </div>
  );
}
