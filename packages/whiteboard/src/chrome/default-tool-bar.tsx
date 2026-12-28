import { useEditor, useValue } from "@draw-editor/core";
import { ButtonGroup } from "../ui/button-group";
import { LaserIcon, MousePointerIcon, PointerIcon } from "lucide-react";
import { Button } from "../ui/button";
import { useIsMobile } from "../hooks/media-query";
import { cn } from "cn";

import { DrawMenu } from "./toolbar/draw-menu";
import { TextMenu } from "./toolbar/text-menu";

const BTN_CLASS = cn(
  "hover:bg-primary/30 rounded-lg! hover:text-secondary",
  "data-[active=true]:bg-primary data-[active=true]:text-secondary",
);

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
          className={BTN_CLASS}
          onClick={() => editor.setCurrentTool("hand")}
          data-active={activeTool === "hand"}
        >
          <PointerIcon />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-xl"
          className={BTN_CLASS}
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
          className={BTN_CLASS}
          onClick={() => editor.setCurrentTool("select")}
          data-active={activeTool === "select"}
        >
          <MousePointerIcon />
        </Button>
        <DrawMenu btnClassName={BTN_CLASS} />
        <TextMenu btnClassName={BTN_CLASS} />
      </ButtonGroup>
    </div>
  );
}
