"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import {
  Copy,
  CopyPlus,
  Scissors,
  ClipboardPaste,
  SquareDashedMousePointer,
  Trash2,
  type LucideIcon,
} from "lucide-react";
import {
  useEditor,
  useMenuClipboardEvents,
  useValue,
  type TLUiEventSource,
} from "@draw-editor/core";

interface ContextMenuState {
  /** Position relative to the whiteboard shell. */
  x: number;
  y: number;
  pagePoint: { x: number; y: number };
}

const MENU_WIDTH = 212;
const MENU_HEIGHT = 248;
const EDGE_PADDING = 8;

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), Math.max(min, max));
}

function MenuItem({
  icon: Icon,
  label,
  shortcut,
  danger,
  disabled,
  onSelect,
}: {
  icon: LucideIcon;
  label: string;
  shortcut?: string;
  danger?: boolean;
  disabled?: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      role="menuitem"
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onSelect}
      className={[
        "flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm outline-none transition-colors",
        danger
          ? "text-red-600 hover:bg-red-50 focus-visible:bg-red-50"
          : "text-neutral-700 hover:bg-neutral-100 hover:text-neutral-900 focus-visible:bg-neutral-100",
        "disabled:pointer-events-none disabled:opacity-40",
      ].join(" ")}
    >
      <Icon className="size-4 shrink-0" strokeWidth={1.9} />
      <span className="flex-1">{label}</span>
      {shortcut ? (
        <span className="text-[11px] tracking-wide text-neutral-400">
          {shortcut}
        </span>
      ) : null}
    </button>
  );
}

function MenuSeparator() {
  return <div role="separator" className="my-1 h-px bg-neutral-200/80" />;
}

export function WhiteboardContextMenu({
  portalContainer,
}: {
  portalContainer?: HTMLElement | null;
}) {
  const editor = useEditor();
  const { copy, cut, paste } = useMenuClipboardEvents();
  const [menu, setMenu] = useState<ContextMenuState | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const selectedCount = useValue(
    "context-menu-selected-count",
    () => editor.getSelectedShapeIds().length,
    [editor],
  );
  const isReadonly = useValue(
    "context-menu-readonly",
    () => editor.getIsReadonly(),
    [editor],
  );

  const close = useCallback(() => setMenu(null), []);

  useEffect(() => {
    const container = editor.getContainer();

    const handleContextMenu = (event: MouseEvent) => {
      const target = event.target;
      if (
        !(target instanceof Element) ||
        !target.closest(".tl-canvas, .tl-canvas__in-front")
      ) {
        return;
      }
      if (
        target.closest(
          'input, textarea, [contenteditable="true"], [contenteditable=""], .tl-text-input',
        )
      ) {
        return;
      }

      event.preventDefault();
      event.stopPropagation();

      const boundsEl = portalContainer ?? container;
      const rect = boundsEl.getBoundingClientRect();
      const x = clamp(
        event.clientX - rect.left,
        EDGE_PADDING,
        rect.width - MENU_WIDTH - EDGE_PADDING,
      );
      const y = clamp(
        event.clientY - rect.top,
        EDGE_PADDING,
        rect.height - MENU_HEIGHT - EDGE_PADDING,
      );

      setMenu({
        x,
        y,
        pagePoint: editor.screenToPage({
          x: event.clientX,
          y: event.clientY,
        }),
      });
    };

    container.addEventListener("contextmenu", handleContextMenu, true);
    return () =>
      container.removeEventListener("contextmenu", handleContextMenu, true);
  }, [editor, portalContainer]);

  useEffect(() => {
    if (!menu) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (menuRef.current?.contains(event.target as Node)) return;
      close();
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        close();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown, true);
    document.addEventListener("keydown", handleKeyDown, true);
    window.addEventListener("resize", close);
    window.addEventListener("blur", close);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown, true);
      document.removeEventListener("keydown", handleKeyDown, true);
      window.removeEventListener("resize", close);
      window.removeEventListener("blur", close);
    };
  }, [menu, close]);

  // Measure the real menu size once rendered and nudge it back inside the shell.
  useLayoutEffect(() => {
    if (!menu || !menuRef.current) return;
    const boundsEl = portalContainer ?? editor.getContainer();
    const boundsRect = boundsEl.getBoundingClientRect();
    const menuRect = menuRef.current.getBoundingClientRect();
    const maxX = boundsRect.width - menuRect.width - EDGE_PADDING;
    const maxY = boundsRect.height - menuRect.height - EDGE_PADDING;
    const clampedX = clamp(menu.x, EDGE_PADDING, maxX);
    const clampedY = clamp(menu.y, EDGE_PADDING, maxY);
    if (clampedX !== menu.x || clampedY !== menu.y) {
      setMenu((current) =>
        current ? { ...current, x: clampedX, y: clampedY } : current,
      );
    }
  }, [editor, menu, portalContainer]);

  if (!menu) return null;

  const hasSelection = selectedCount > 0;
  const run = (fn: () => void | Promise<void>) => () => {
    close();
    void fn();
  };

  const source: TLUiEventSource = "context-menu";

  const content = (
    <div
      ref={menuRef}
      role="menu"
      aria-label="Canvas actions"
      style={{ left: menu.x, top: menu.y, width: MENU_WIDTH }}
      onContextMenu={(e) => e.preventDefault()}
      className="pointer-events-auto absolute z-50 rounded-xl border border-black/5 bg-white/95 p-1.5 text-neutral-900 shadow-[0_16px_45px_rgba(15,23,42,0.2)] backdrop-blur"
    >
      <MenuItem
        icon={Copy}
        label="Copy"
        shortcut="⌘C"
        disabled={!hasSelection}
        onSelect={run(() => copy(source))}
      />
      <MenuItem
        icon={Scissors}
        label="Cut"
        shortcut="⌘X"
        disabled={!hasSelection || isReadonly}
        onSelect={run(() => cut(source))}
      />
      <MenuItem
        icon={ClipboardPaste}
        label="Paste"
        shortcut="⌘V"
        disabled={isReadonly}
        onSelect={run(async () => {
          try {
            const items = await navigator.clipboard.read();
            await paste(items, source, menu.pagePoint);
          } catch {
            try {
              const text = await navigator.clipboard.readText();
              if (text) {
                editor.putExternalContent({
                  type: "text",
                  text,
                  point: menu.pagePoint,
                });
              }
            } catch {
              // Clipboard access was denied.
            }
          }
        })}
      />

      <MenuSeparator />

      <MenuItem
        icon={CopyPlus}
        label="Duplicate"
        shortcut="⌘D"
        disabled={!hasSelection || isReadonly}
        onSelect={run(() => {
          editor.markHistoryStoppingPoint("duplicate");
          editor.duplicateShapes(editor.getSelectedShapeIds(), {
            x: 24,
            y: 24,
          });
        })}
      />
      <MenuItem
        icon={SquareDashedMousePointer}
        label="Select all"
        shortcut="⌘A"
        onSelect={run(() => {
          editor.selectAll();
        })}
      />

      <MenuSeparator />

      <MenuItem
        icon={Trash2}
        label="Delete"
        shortcut="⌫"
        danger
        disabled={!hasSelection || isReadonly}
        onSelect={run(() => {
          editor.markHistoryStoppingPoint("delete");
          editor.deleteShapes(editor.getSelectedShapeIds());
        })}
      />
    </div>
  );

  return portalContainer ? createPortal(content, portalContainer) : content;
}
