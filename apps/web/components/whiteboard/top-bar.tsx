"use client";

import { useState } from "react";
import { useEditor, useValue } from "@mlsmart/editor";
import {
  Copy,
  LoaderCircle,
  Menu,
  Palette,
  Pencil,
  Save,
  Trash2,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SLIDE_BACKGROUND_OPTIONS } from "./slide-backgrounds";
import {
  deleteSlide,
  duplicateSlide,
  renameSlide,
  resolveSlideBackground,
  setAllPagesSlideBackground,
  setPageSlideBackground,
  type SlideBackgroundStyle,
} from "./slide-utils";

export function BrandHeader() {
  return (
    <div className="pointer-events-auto absolute left-3 top-3 z-10 @min-[1024px]:left-4 @min-[1024px]:top-4">
      <div className="flex h-9 items-center gap-2 @min-[1024px]:h-10">
        <img
          src="/logo.png"
          alt="Draw Editor"
          draggable={false}
          className="h-5 w-auto object-contain @min-[1024px]:h-6"
        />
      </div>
    </div>
  );
}

export function TopRightMenu({
  portalContainer,
  readOnly = false,
}: {
  portalContainer?: HTMLElement | null;
  readOnly?: boolean;
}) {
  const editor = useEditor();
  const pages = useValue("top-menu-pages", () => editor.getPages(), [editor]);
  const currentPageId = useValue(
    "top-menu-current-page",
    () => editor.getCurrentPageId(),
    [editor],
  );
  const currentPage = useValue(
    "top-menu-current-page-record",
    () => editor.getCurrentPage(),
    [editor],
  );
  const currentBackground = resolveSlideBackground(currentPage);

  const [isSaving, setIsSaving] = useState(false);
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const [renameOpen, setRenameOpen] = useState(false);
  const [draftName, setDraftName] = useState("");

  const handleSave = async () => {
    if (isSaving) return;
    setIsSaving(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 450));
      setSavedAt(new Date());
    } finally {
      setIsSaving(false);
    }
  };

  const startRename = () => {
    setDraftName(currentPage.name);
    setRenameOpen(true);
  };

  const commitRename = () => {
    renameSlide(editor, currentPageId, draftName);
    setRenameOpen(false);
  };

  const chooseBackground = (style: SlideBackgroundStyle) => {
    setPageSlideBackground(editor, currentPageId, style);
  };

  return (
    <>
      <div className="pointer-events-auto absolute right-3 top-3 z-10 @min-[1024px]:right-4 @min-[1024px]:top-4">
        <DropdownMenu>
          <DropdownMenuTrigger
            title="Menu"
            aria-label="Open menu"
            className="flex size-9 items-center justify-center rounded-full bg-white/90 text-neutral-700 shadow-sm ring-1 ring-black/5 backdrop-blur transition-colors outline-none hover:bg-white hover:text-neutral-900 focus-visible:ring-2 focus-visible:ring-neutral-400 data-popup-open:bg-white data-popup-open:text-neutral-900 @min-[1024px]:size-10"
          >
            <Menu className="size-[18px] @min-[1024px]:size-5" strokeWidth={2} />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            container={portalContainer}
            align="end"
            side="bottom"
            sideOffset={10}
            className="w-60 rounded-2xl p-1.5 shadow-xl ring-black/10 @min-[640px]:w-64"
          >
            <div className="flex items-center gap-2.5 px-1.5 py-2">
              <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-neutral-100 ring-1 ring-black/5">
                <img
                  src="/icon.png"
                  alt=""
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold leading-tight text-neutral-900">
                  Mohamed Naceur Mabrouk
                </p>
                <p className="mt-0.5 truncate text-[11px] leading-tight text-neutral-500">
                  {isSaving
                    ? "Saving…"
                    : readOnly
                      ? "View only"
                      : savedAt
                        ? `Saved ${savedAt.toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}`
                        : "All changes saved locally"}
                </p>
              </div>
            </div>

            {!readOnly ? (
              <>
                <DropdownMenuSeparator />

                <DropdownMenuItem
                  disabled={isSaving}
                  onClick={() => void handleSave()}
                  className="gap-2 rounded-lg px-2 py-1.5"
                >
                  {isSaving ? (
                    <LoaderCircle className="size-4 animate-spin" />
                  ) : (
                    <Save className="size-4" />
                  )}
                  {isSaving ? "Saving…" : "Save"}
                </DropdownMenuItem>

                <DropdownMenuSeparator />

                <DropdownMenuItem
                  onClick={startRename}
                  className="gap-2 rounded-lg px-2 py-1.5"
                >
                  <Pencil className="size-4" />
                  Rename slide
                </DropdownMenuItem>

                <DropdownMenuItem
                  onClick={() => duplicateSlide(editor, currentPageId)}
                  className="gap-2 rounded-lg px-2 py-1.5"
                >
                  <Copy className="size-4" />
                  Duplicate slide
                </DropdownMenuItem>

                <DropdownMenuSub>
                  <DropdownMenuSubTrigger className="gap-2 rounded-lg px-2 py-1.5">
                    <Palette className="size-4" />
                    Slide background
                  </DropdownMenuSubTrigger>
                  <DropdownMenuSubContent
                    container={portalContainer}
                    className="w-48 rounded-xl p-1.5 shadow-xl ring-black/10"
                  >
                    {SLIDE_BACKGROUND_OPTIONS.map((option) => (
                      <DropdownMenuItem
                        key={option.id}
                        onClick={() => chooseBackground(option.id)}
                        className="gap-2 rounded-lg px-2 py-1.5"
                      >
                        <span
                          aria-hidden
                          className={`size-2 rounded-full ${
                            option.id === currentBackground
                              ? "bg-neutral-900"
                              : "bg-neutral-300"
                          }`}
                        />
                        {option.label}
                      </DropdownMenuItem>
                    ))}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() =>
                        setAllPagesSlideBackground(editor, currentBackground)
                      }
                      className="rounded-lg px-2 py-1.5 text-xs text-neutral-500"
                    >
                      Apply to all slides
                    </DropdownMenuItem>
                  </DropdownMenuSubContent>
                </DropdownMenuSub>

                <DropdownMenuSeparator />

                <DropdownMenuItem
                  variant="destructive"
                  disabled={pages.length <= 1}
                  onClick={() => deleteSlide(editor, currentPageId)}
                  className="gap-2 rounded-lg px-2 py-1.5"
                >
                  <Trash2 className="size-4" />
                  Delete slide
                </DropdownMenuItem>
              </>
            ) : null}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {renameOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Rename slide"
          className="pointer-events-auto absolute inset-0 z-50 flex items-center justify-center bg-black/25 p-4 backdrop-blur-[2px]"
          onPointerDown={(e) => {
            if (e.target === e.currentTarget) setRenameOpen(false);
          }}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              commitRename();
            }}
            className="w-[min(360px,100%)] rounded-2xl bg-white p-4 shadow-2xl ring-1 ring-black/10"
          >
            <label
              htmlFor="slide-rename-input"
              className="text-sm font-semibold text-neutral-900"
            >
              Slide name
            </label>
            <input
              id="slide-rename-input"
              autoFocus
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") setRenameOpen(false);
              }}
              className="mt-2 h-10 w-full rounded-xl border border-neutral-200 bg-white px-3 text-sm text-neutral-900 outline-none transition-colors focus:border-neutral-400"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRenameOpen(false)}
                className="h-9 rounded-full px-4 text-sm font-medium text-neutral-600 transition-colors hover:bg-neutral-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!draftName.trim()}
                className="h-9 rounded-full bg-neutral-900 px-4 text-sm font-medium text-white transition-colors hover:bg-neutral-800 disabled:opacity-40"
              >
                Save
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </>
  );
}
