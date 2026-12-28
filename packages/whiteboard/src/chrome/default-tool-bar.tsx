import { useEditor, useValue } from "@draw-editor/core";
import { ButtonGroup } from "../ui/button-group";
import {
  EraserIcon,
  HighlighterIcon,
  LaserIcon,
  MousePointerIcon,
  PenIcon,
  PointerIcon,
  WandIcon,
} from "lucide-react";
import { Button } from "../ui/button";
import { useIsMobile } from "../hooks/media-query";
import { cn } from "cn";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";

const BTN_CLASS = cn(
  "hover:bg-primary/30 rounded-lg! hover:text-secondary",
  "data-[active=true]:bg-primary data-[active=true]:text-secondary",
);

function DrawMenu() {
  const editor = useEditor();
  const activeTool = useValue(
    "tool-rail-active-tool",
    () => editor.getCurrentToolId(),
    [editor],
  );
  const isDrawingTool = ["draw", "highlight", "eraser"].includes(activeTool);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className=""
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon-xl"
            className={BTN_CLASS}
            data-active={isDrawingTool}
          />
        }
      >
        {!isDrawingTool && <PenIcon />}
        {activeTool === "draw" && <PenIcon />}
        {activeTool === "highlight" && <HighlighterIcon />}
        {activeTool === "eraser" && <EraserIcon />}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        side="left"
        className="bg-background/40 backdrop-blur"
        sideOffset={10}
      >
        <div className="flex flex-col">
          <Button
            className={cn(BTN_CLASS, "rounded-full! mx-auto")}
            size="icon-lg"
            variant="ghost"
            data-active={activeTool === "draw"}
            onClick={() => {
              editor.setCurrentTool("draw");
            }}
          >
            <PenIcon />
          </Button>
          <div className="flex mx-auto">
            <Button
              className={cn(BTN_CLASS, "rounded-full!")}
              size="icon-lg"
              variant="ghost"
              data-active={activeTool === "highlight"}
              onClick={() => {
                editor.setCurrentTool("highlight");
              }}
            >
              <HighlighterIcon />
            </Button>
            <Button
              className={cn(BTN_CLASS, "rounded-full!")}
              size="icon-lg"
              variant="ghost"
              data-active={activeTool === "eraser"}
              onClick={() => {
                editor.setCurrentTool("eraser");
              }}
            >
              <EraserIcon />
            </Button>
          </div>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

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
        <DrawMenu />
      </ButtonGroup>
    </div>
  );
}
