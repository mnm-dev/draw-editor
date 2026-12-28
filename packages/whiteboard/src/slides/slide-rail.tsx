"use client";

import { useEffect, useRef, useState } from "react";
import { Box, useEditor, useValue } from "@draw-editor/core";
import type { TLPage, TLPageId } from "@draw-editor/core";
import { Plus, X } from "lucide-react";
import { SlideBackgroundPattern } from "./slide-backgrounds";
import type { SlideLayoutMode } from "../layout-constants";
import { useSlideNavigation } from "./slide-navigation";
import {
  PAGE_BOUNDS,
  createSlide,
  reorderSlides,
  resolveSlideBackground,
} from "./slide-utils";

function useSlidePreview(pageId: TLPageId) {
  const editor = useEditor();
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    let timeout: ReturnType<typeof setTimeout> | undefined;

    const generate = async () => {
      try {
        const ids = Array.from(editor.getPageShapeIds(pageId));
        if (ids.length === 0) {
          if (!cancelled) setPreview(null);
          return;
        }

        const result = await editor.getSvgString(ids, {
          bounds: new Box(
            PAGE_BOUNDS.x,
            PAGE_BOUNDS.y,
            PAGE_BOUNDS.w,
            PAGE_BOUNDS.h,
          ),
          padding: 0,
          background: false,
        });

        if (!cancelled && result) {
          setPreview(
            `data:image/svg+xml;charset=utf-8,${encodeURIComponent(result.svg)}`,
          );
        }
      } catch {
        // Keep the previous preview if export fails for any reason.
      }
    };

    void generate();

    const unsubscribe = editor.store.listen(
      () => {
        if (timeout) clearTimeout(timeout);
        timeout = setTimeout(() => void generate(), 280);
      },
      { scope: "document" },
    );

    return () => {
      cancelled = true;
      if (timeout) clearTimeout(timeout);
      unsubscribe();
    };
  }, [editor, pageId]);

  return preview;
}

function SlideThumbnail({
  page,
  index,
  isCurrent,
  canDelete,
  readOnly,
  layout,
  onDragStartItem,
  onDragOverItem,
  onDropItem,
}: {
  page: TLPage;
  index: number;
  isCurrent: boolean;
  canDelete: boolean;
  readOnly: boolean;
  layout: SlideLayoutMode;
  onDragStartItem: (index: number) => void;
  onDragOverItem: (index: number) => void;
  onDropItem: (index: number) => void;
}) {
  const editor = useEditor();
  const navigate = useSlideNavigation();
  const preview = useSlidePreview(page.id);
  const background = resolveSlideBackground(page);
  const [dragOver, setDragOver] = useState(false);

  return (
    <div
      className={[
        "group relative",
        layout === "side" ? "w-full" : "w-[84px] shrink-0",
      ].join(" ")}
      onDragOver={(e) => {
        if (readOnly) return;
        e.preventDefault();
        setDragOver(true);
        onDragOverItem(index);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        if (readOnly) return;
        e.preventDefault();
        setDragOver(false);
        onDropItem(index);
      }}
    >
      <button
        type="button"
        draggable={!readOnly}
        title={`Slide ${index + 1}`}
        aria-label={`Go to slide ${index + 1}`}
        aria-current={isCurrent ? "page" : undefined}
        onClick={() => {
          if (navigate) {
            navigate.goToPage(page.id);
          } else {
            editor.setCurrentPage(page.id);
            editor.selectNone();
          }
        }}
        onDragStart={(e) => {
          if (readOnly) return;
          e.dataTransfer.effectAllowed = "move";
          e.dataTransfer.setData("text/plain", String(index));
          onDragStartItem(index);
        }}
        className={[
          "relative block aspect-video w-full cursor-pointer overflow-hidden rounded-[10px] border-2 bg-white text-left shadow-sm transition-all duration-150",
          isCurrent
            ? "border-neutral-900 opacity-100 shadow-md"
            : "border-white opacity-75 hover:opacity-100 hover:shadow-md",
          dragOver ? "ring-2 ring-neutral-400 ring-offset-2" : "",
        ].join(" ")}
      >
        <div className="absolute inset-0">
          <SlideBackgroundPattern
            style={background}
            isDarkMode={false}
            unit={10}
          />
        </div>
        {preview ? (
          <img
            src={preview}
            alt=""
            draggable={false}
            className="absolute inset-0 h-full w-full object-contain"
          />
        ) : null}
        <span className="absolute left-1.5 top-1.5 z-10 flex h-4 min-w-4 items-center justify-center rounded-full bg-black/55 px-1 text-[10px] font-semibold leading-none text-white">
          {index + 1}
        </span>
      </button>

      {canDelete && !readOnly ? (
        <button
          type="button"
          title="Delete slide"
          aria-label={`Delete slide ${index + 1}`}
          onClick={(e) => {
            e.stopPropagation();
            editor.deletePage(page.id);
          }}
          className="absolute right-1 top-1 z-20 flex h-5 w-5 items-center justify-center rounded-full bg-white/95 text-neutral-600 shadow transition hover:bg-red-50 hover:text-red-600"
        >
          <X className="size-3" strokeWidth={2.5} />
        </button>
      ) : null}
    </div>
  );
}

export function SlideRail({
  readOnly = false,
  layout,
}: {
  readOnly?: boolean;
  layout: SlideLayoutMode;
}) {
  const editor = useEditor();
  const pages = useValue("slide-rail-pages", () => editor.getPages(), [editor]);
  const currentPageId = useValue(
    "slide-rail-current-page",
    () => editor.getCurrentPageId(),
    [editor],
  );
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const railRef = useRef<HTMLElement>(null);
  const isReadonly = useValue("isReadonly", () => editor.getIsReadonly(), [
    editor,
  ]);

  // Keep the active slide visible when navigating or adding slides in a
  // scrollable rail/strip, without letting scrollIntoView move ancestors.
  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    const active = rail.querySelector<HTMLElement>('[aria-current="page"]');
    if (!active) return;
    const railRect = rail.getBoundingClientRect();
    const activeRect = active.getBoundingClientRect();
    if (layout === "side") {
      if (activeRect.top < railRect.top) {
        rail.scrollTop -= railRect.top - activeRect.top + 8;
      } else if (activeRect.bottom > railRect.bottom) {
        rail.scrollTop += activeRect.bottom - railRect.bottom + 8;
      }
    } else if (activeRect.left < railRect.left) {
      rail.scrollLeft -= railRect.left - activeRect.left + 8;
    } else if (activeRect.right > railRect.right) {
      rail.scrollLeft += activeRect.right - railRect.right + 8;
    }
  }, [currentPageId, layout, pages.length]);

  if (isReadonly) return null;
  return (
    <aside
      ref={railRef}
      aria-label="Slides"
      className={[
        "pointer-events-auto absolute z-10 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        layout === "side"
          ? "bottom-0 left-0 top-12 flex w-[92px] flex-col items-center overflow-x-hidden overflow-y-auto px-2 py-2 @min-[1024px]:top-14"
          : "bottom-0 left-0 right-0 flex h-16 items-center overflow-x-auto overflow-y-hidden",
      ].join(" ")}
    >
      <div
        className={
          layout === "side"
            ? "my-auto flex w-full flex-col items-center gap-2"
            : "mx-auto flex w-max flex-row items-center gap-2 px-2"
        }
      >
        {pages.map((page, idx) => (
          <SlideThumbnail
            key={page.id}
            page={page}
            index={idx}
            isCurrent={page.id === currentPageId}
            canDelete={pages.length > 1}
            readOnly={readOnly}
            layout={layout}
            onDragStartItem={setDraggedIndex}
            onDragOverItem={() => {}}
            onDropItem={(dropIndex) => {
              if (draggedIndex === null) return;
              reorderSlides(editor, draggedIndex, dropIndex);
              setDraggedIndex(null);
            }}
          />
        ))}

        {!readOnly ? (
          <button
            type="button"
            title="Add slide"
            aria-label="Add slide"
            onClick={() => createSlide(editor)}
            className={[
              "pointer-events-auto flex aspect-video shrink-0 items-center justify-center rounded-[10px] border-2 border-dashed border-neutral-400/60 bg-white/40 text-neutral-600 transition hover:border-neutral-600 hover:bg-white",
              layout === "side" ? "w-full" : "w-[84px]",
            ].join(" ")}
          >
            <Plus className="size-5" strokeWidth={2} />
          </button>
        ) : null}
      </div>
    </aside>
  );
}
