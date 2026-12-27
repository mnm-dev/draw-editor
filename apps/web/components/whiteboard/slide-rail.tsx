"use client";

import { useEffect, useState } from "react";
import { Box, useEditor, useValue } from "@mlsmart/editor";
import type { TLPage, TLPageId } from "@mlsmart/editor";
import { Plus, X } from "lucide-react";
import { SlideBackgroundPattern } from "./slide-backgrounds";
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
  onDragStartItem,
  onDragOverItem,
  onDropItem,
}: {
  page: TLPage;
  index: number;
  isCurrent: boolean;
  canDelete: boolean;
  readOnly: boolean;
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
      className="group relative w-[84px] shrink-0 @min-[640px]:w-[92px] @min-[1024px]:w-full"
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
          className="absolute right-1 top-1 z-20 flex h-5 w-5 items-center justify-center rounded-full bg-white/95 text-neutral-600 opacity-100 shadow transition hover:bg-red-50 hover:text-red-600 @min-[1024px]:opacity-0 @min-[1024px]:group-hover:opacity-100 @min-[1024px]:focus-visible:opacity-100"
        >
          <X className="size-3" strokeWidth={2.5} />
        </button>
      ) : null}
    </div>
  );
}

export function SlideRail({ readOnly = false }: { readOnly?: boolean }) {
  const editor = useEditor();
  const pages = useValue("slide-rail-pages", () => editor.getPages(), [editor]);
  const currentPageId = useValue(
    "slide-rail-current-page",
    () => editor.getCurrentPageId(),
    [editor],
  );
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  return (
    <aside
      aria-label="Slides"
      className="pointer-events-auto absolute left-3 right-[62px] top-[56px] z-10 flex flex-col overflow-x-auto overflow-y-hidden [scrollbar-width:none] @min-[1024px]:bottom-2 @min-[1024px]:left-4 @min-[1024px]:right-auto @min-[1024px]:top-16 @min-[1024px]:w-[124px] @min-[1024px]:items-center @min-[1024px]:overflow-x-hidden @min-[1024px]:overflow-y-auto @min-[1024px]:py-1 [&::-webkit-scrollbar]:hidden"
    >
      <div className="my-auto flex w-max flex-row gap-2 px-0.5 py-0.5 @min-[1024px]:w-full @min-[1024px]:flex-col @min-[1024px]:items-center @min-[1024px]:px-0 @min-[1024px]:py-0">
        {pages.map((page, idx) => (
          <SlideThumbnail
            key={page.id}
            page={page}
            index={idx}
            isCurrent={page.id === currentPageId}
            canDelete={pages.length > 1}
            readOnly={readOnly}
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
            className="pointer-events-auto flex aspect-video w-[84px] shrink-0 items-center justify-center rounded-[10px] border-2 border-dashed border-neutral-400/60 bg-white/40 text-neutral-600 transition hover:border-neutral-600 hover:bg-white @min-[640px]:w-[92px] @min-[1024px]:w-full"
          >
            <Plus className="size-5" strokeWidth={2} />
          </button>
        ) : null}
      </div>
    </aside>
  );
}
