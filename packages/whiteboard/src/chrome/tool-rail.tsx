"use client";

import { useRef } from "react";
import {
  GeoShapeGeoStyle,
  useEditor,
  useValue,
  type TLGeoShapeGeoStyle,
} from "@draw-editor/core";
import {
  ArrowUpRight,
  Circle,
  Diamond,
  Eraser,
  ImagePlus,
  MousePointer2,
  Pencil,
  Shapes,
  Square,
  Star,
  StickyNote,
  Triangle,
  Type,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import type { SlideLayoutMode } from "../layout-constants";
import { PAGE_BOUNDS } from "../slides/slide-utils";

const BUTTON_IDLE =
  "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900";
const BUTTON_ACTIVE = "bg-neutral-900 text-white shadow-sm";

const GEO_SHAPES: {
  value: TLGeoShapeGeoStyle;
  label: string;
  Icon: typeof Square;
}[] = [
  { value: "rectangle", label: "Rectangle", Icon: Square },
  { value: "ellipse", label: "Ellipse", Icon: Circle },
  { value: "triangle", label: "Triangle", Icon: Triangle },
  { value: "diamond", label: "Diamond", Icon: Diamond },
  { value: "star", label: "Star", Icon: Star },
];

export function ToolRail({
  portalContainer,
  layout,
  dense = false,
}: {
  portalContainer?: HTMLElement | null;
  layout: SlideLayoutMode;
  /** Short landscape viewports: shrink buttons so the tall pill fits. */
  dense?: boolean;
}) {
  const editor = useEditor();
  const activeTool = useValue(
    "tool-rail-active-tool",
    () => editor.getCurrentToolId(),
    [editor],
  );
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isSide = layout === "side";
  const BUTTON_BASE = [
    "flex shrink-0 items-center justify-center rounded-full transition-colors outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 disabled:pointer-events-none disabled:opacity-40",
    isSide ? (dense ? "size-8" : "size-9 @min-[1024px]:size-10") : "size-9",
  ].join(" ");
  const ICON = isSide
    ? dense
      ? "size-4"
      : "size-[18px] @min-[1024px]:size-5"
    : "size-[18px]";

  const selectTool = (tool: string) => {
    editor.setCurrentTool(tool);
  };

  const selectGeoShape = (shape: TLGeoShapeGeoStyle) => {
    editor.setStyleForNextShapes(GeoShapeGeoStyle, shape);
    editor.setCurrentTool("geo");
  };

  const insertImage = async (files: FileList | null) => {
    if (!files?.length) return;
    await editor.putExternalContent({
      type: "files",
      files: Array.from(files),
      point: {
        x: PAGE_BOUNDS.x + PAGE_BOUNDS.w / 2,
        y: PAGE_BOUNDS.y + PAGE_BOUNDS.h / 2,
      },
    });
    editor.setCurrentTool("select");
  };

  return (
    <div
      className={
        isSide
          ? "pointer-events-none absolute bottom-0 right-2 top-12 z-10 flex items-center py-2 @min-[1024px]:right-2.5 @min-[1024px]:top-14 @min-[1024px]:py-3"
          : "pointer-events-none absolute bottom-[72px] left-0 right-0 z-10 flex justify-center px-2"
      }
    >
      <div
        className={
          isSide
            ? "pointer-events-auto flex max-h-full flex-col items-center gap-0.5 overflow-y-auto rounded-full border border-black/5 bg-white/95 p-1 shadow-[0_10px_35px_rgba(15,23,42,0.16)] backdrop-blur [scrollbar-width:none] @min-[1024px]:p-1.5 [&::-webkit-scrollbar]:hidden"
            : "pointer-events-auto flex max-w-full flex-row items-center gap-0.5 overflow-x-auto rounded-full border border-black/5 bg-white/95 p-1.5 shadow-[0_10px_35px_rgba(15,23,42,0.16)] backdrop-blur [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        }
      >
        <button
          type="button"
          title="Select"
          aria-label="Select"
          aria-pressed={activeTool === "select"}
          onClick={() => selectTool("select")}
          className={`${BUTTON_BASE} ${activeTool === "select" ? BUTTON_ACTIVE : BUTTON_IDLE}`}
        >
          <MousePointer2 className={ICON} strokeWidth={1.9} />
        </button>

        <button
          type="button"
          title="Sticky note"
          aria-label="Sticky note"
          aria-pressed={activeTool === "note"}
          onClick={() => selectTool("note")}
          className={`${BUTTON_BASE} ${activeTool === "note" ? BUTTON_ACTIVE : BUTTON_IDLE}`}
        >
          <StickyNote className={ICON} strokeWidth={1.9} />
        </button>

        <button
          type="button"
          title="Text"
          aria-label="Text"
          aria-pressed={activeTool === "text"}
          onClick={() => selectTool("text")}
          className={`${BUTTON_BASE} ${activeTool === "text" ? BUTTON_ACTIVE : BUTTON_IDLE}`}
        >
          <Type className={ICON} strokeWidth={1.9} />
        </button>

        <DropdownMenu>
          <DropdownMenuTrigger
            title="Shapes"
            aria-label="Shapes"
            aria-pressed={activeTool === "geo"}
            className={`${BUTTON_BASE} ${activeTool === "geo" ? BUTTON_ACTIVE : BUTTON_IDLE}`}
          >
            <Shapes className={ICON} strokeWidth={1.9} />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            container={portalContainer}
            side={isSide ? "left" : "top"}
            align="center"
            sideOffset={10}
            className="min-w-40 rounded-xl p-1.5"
          >
            {GEO_SHAPES.map(({ value, label, Icon }) => (
              <DropdownMenuItem
                key={value}
                onClick={() => selectGeoShape(value)}
                className="gap-2 rounded-lg px-2 py-1.5"
              >
                <Icon className="size-4" strokeWidth={1.9} />
                {label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <button
          type="button"
          title="Arrow"
          aria-label="Arrow"
          aria-pressed={activeTool === "arrow"}
          onClick={() => selectTool("arrow")}
          className={`${BUTTON_BASE} ${activeTool === "arrow" ? BUTTON_ACTIVE : BUTTON_IDLE}`}
        >
          <ArrowUpRight className={ICON} strokeWidth={1.9} />
        </button>

        <button
          type="button"
          title="Draw"
          aria-label="Draw"
          aria-pressed={activeTool === "draw"}
          onClick={() => selectTool("draw")}
          className={`${BUTTON_BASE} ${activeTool === "draw" ? BUTTON_ACTIVE : BUTTON_IDLE}`}
        >
          <Pencil className={ICON} strokeWidth={1.9} />
        </button>

        <button
          type="button"
          title="Eraser"
          aria-label="Eraser"
          aria-pressed={activeTool === "eraser"}
          onClick={() => selectTool("eraser")}
          className={`${BUTTON_BASE} ${activeTool === "eraser" ? BUTTON_ACTIVE : BUTTON_IDLE}`}
        >
          <Eraser className={ICON} strokeWidth={1.9} />
        </button>

        <div
          className={
            isSide
              ? "my-0.5 h-px w-5 shrink-0 bg-neutral-200 @min-[1024px]:my-1 @min-[1024px]:w-6"
              : "mx-0.5 h-5 w-px shrink-0 bg-neutral-200"
          }
        />

        <button
          type="button"
          title="Add image"
          aria-label="Add image"
          onClick={() => fileInputRef.current?.click()}
          className={`${BUTTON_BASE} ${BUTTON_IDLE}`}
        >
          <ImagePlus className={ICON} strokeWidth={1.9} />
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={(e) => {
            void insertImage(e.target.files);
            e.target.value = "";
          }}
        />
      </div>
    </div>
  );
}
