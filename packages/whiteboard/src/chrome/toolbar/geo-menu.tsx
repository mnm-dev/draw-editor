import {
  GeoShapeGeoStyle,
  TldrawUiButtonIcon,
  useEditor,
  useTools,
  useValue,
  type TLGeoShapeGeoStyle,
} from "@draw-editor/core";
import { ShapesIcon } from "lucide-react";
import { Button } from "../../ui/button";
import { cn } from "cn";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "../../ui/dropdown-menu";
import { useIsMobile } from "../../hooks/media-query";
import {
  applyStyle,
  DashOptions,
  DrawColorOptions,
  FillOptions,
  ToolbarButtonClassName,
} from "./style-options";

export function GeoMenu() {
  const editor = useEditor();
  const isMobile = useIsMobile();
  const tools = useTools();

  const activeTool = useValue(
    "geo-menu-active-tool",
    () => editor.getCurrentToolId(),
    [editor],
  );
  const geoStyle = useValue(
    "geo-menu-geo-style",
    () => editor.getStyleForNextShape(GeoShapeGeoStyle),
    [editor],
  );

  const selectShape = (value: TLGeoShapeGeoStyle) => {
    applyStyle(editor, GeoShapeGeoStyle, value);
    editor.setCurrentTool("geo");
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon-xl"
            className={cn(ToolbarButtonClassName)}
            data-active={activeTool === "geo"}
            onClick={() => editor.setCurrentTool("geo")}
          />
        }
      >
        <ShapesIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="center"
        side={isMobile ? "top" : "left"}
        className={cn("flex bg-background/40 backdrop-blur w-auto", {
          "flex-col min-w-40": !isMobile,
          "flex-row overflow-x-scroll max-w-sm": isMobile,
        })}
        sideOffset={10}
      >
        <div
          className={cn(
            "grid justify-center items-center border-foreground/10 gap-1",
            {
              "grid-cols-4 py-2": !isMobile,
              "grid-cols-3 px-2": isMobile,
            },
          )}
        >
          <DrawColorOptions />
        </div>
        <div
          className={cn(
            "grid items-center justify-center border-foreground/10 gap-1",
            {
              "grid-cols-4 py-2 border-t": !isMobile,
              "grid-cols-6 px-2 border-l": isMobile,
            },
          )}
        >
          {GeoShapeGeoStyle.values.map((shape) => (
            <Button
              key={shape}
              type="button"
              variant="ghost"
              size="icon-lg"
              title={shape}
              className={cn(ToolbarButtonClassName, "rounded-full!")}
              data-active={geoStyle === shape}
              onClick={() => selectShape(shape)}
            >
              <TldrawUiButtonIcon icon={tools[shape].icon} />
            </Button>
          ))}
        </div>

        <div
          className={cn(
            "grid justify-center items-center gap-1 border-foreground/10",
            {
              "border-t grid-cols-4 py-2": !isMobile,
              "grig-cols-1 border-l px-2": isMobile,
            },
          )}
        >
          <FillOptions />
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
          <DashOptions />
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
