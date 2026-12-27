"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import { Box, useEditor, type TLPageId } from "@draw-editor/core";
import { SlideBackgroundPattern } from "./slide-backgrounds";
import { SLIDE_WATERMARK_STYLE } from "./slide-canvas";
import { useBrand } from "../brand";
import {
  PAGE_BOUNDS,
  resolveSlideBackground,
  type SlideBackgroundStyle,
} from "./slide-utils";

interface SlideTransition {
  direction: 1 | -1;
  snapshot: string | null;
  background: SlideBackgroundStyle;
  isDarkMode: boolean;
}

interface SlideNavigationApi {
  goToPage: (pageId: TLPageId) => void;
  navigate: (direction: 1 | -1) => void;
}

const SlideNavigationContext = createContext<SlideNavigationApi | null>(null);

export function useSlideNavigation() {
  return useContext(SlideNavigationContext);
}

const TRANSITION_MS = 320;
const TRANSITION_EASING = "cubic-bezier(0.22, 0.61, 0.36, 1)";
const WHEEL_THRESHOLD = 50;
const WHEEL_GESTURE_GAP_MS = 160;
const WHEEL_LINE_HEIGHT = 16;

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function normalizeWheelDelta(
  delta: number,
  mode: number,
  shell: HTMLElement,
): number {
  if (mode === 1) return delta * WHEEL_LINE_HEIGHT;
  if (mode === 2) return delta * (shell.clientHeight || 1);
  return delta;
}

function hasScrollableAncestor(
  target: Element,
  boundary: HTMLElement,
  deltaX: number,
  deltaY: number,
) {
  const horizontal = Math.abs(deltaX) > Math.abs(deltaY);
  let el: Element | null = target;

  while (el && el !== boundary) {
    if (el instanceof HTMLElement) {
      const style = getComputedStyle(el);
      if (horizontal) {
        if (
          /(auto|scroll)/.test(style.overflowX) &&
          el.scrollWidth > el.clientWidth + 1
        ) {
          const canScrollRight =
            deltaX > 0 && el.scrollLeft + el.clientWidth < el.scrollWidth - 1;
          const canScrollLeft = deltaX < 0 && el.scrollLeft > 0;
          if (canScrollRight || canScrollLeft) return true;
        }
      } else if (
        /(auto|scroll)/.test(style.overflowY) &&
        el.scrollHeight > el.clientHeight + 1
      ) {
        const canScrollDown =
          deltaY > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1;
        const canScrollUp = deltaY < 0 && el.scrollTop > 0;
        if (canScrollDown || canScrollUp) return true;
      }
    }
    el = el.parentElement;
  }

  return false;
}

function hasOpenOverlay(shell: HTMLElement) {
  return !!shell.querySelector(
    '[data-slot="dropdown-menu-content"], [data-slot="dropdown-menu-sub-content"], [role="dialog"], [aria-label="Canvas actions"]',
  );
}

const IGNORE_KEY_TARGETS =
  'input, textarea, select, [contenteditable="true"], [contenteditable=""], .tl-text-input, [role="menu"], [role="dialog"], [data-slot="dropdown-menu-content"], [data-slot="dropdown-menu-sub-content"]';

export function SlideNavigationProvider({
  shellRef,
  stageContentRef,
  stageEl,
  children,
}: {
  shellRef: RefObject<HTMLElement | null>;
  stageContentRef: RefObject<HTMLDivElement | null>;
  stageEl: HTMLElement | null;
  children: ReactNode;
}) {
  const editor = useEditor();
  const { watermark: Watermark } = useBrand();
  const [transition, setTransition] = useState<SlideTransition | null>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const busyRef = useRef(false);

  const goToPageInternal = useCallback(
    async (targetId: TLPageId, direction: 1 | -1) => {
      if (busyRef.current) return;

      const currentId = editor.getCurrentPageId();
      if (currentId === targetId) return;

      if (prefersReducedMotion()) {
        editor.setCurrentPage(targetId);
        editor.selectNone();
        return;
      }

      busyRef.current = true;

      const currentPage = editor.getCurrentPage();
      const background = resolveSlideBackground(currentPage);
      const isDarkMode = editor.user.getIsDarkMode();
      let snapshot: string | null = null;

      try {
        const ids = Array.from(editor.getPageShapeIds(currentId));
        if (ids.length > 0) {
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
          if (result) {
            snapshot = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(result.svg)}`;
          }
        }
      } catch {
        // Fall back to a background-only transition if export fails.
      }

      if (!editor.getPage(targetId)) {
        busyRef.current = false;
        return;
      }

      setTransition({ direction, snapshot, background, isDarkMode });
      editor.setCurrentPage(targetId);
      editor.selectNone();
    },
    [editor],
  );

  const goToPage = useCallback(
    (pageId: TLPageId) => {
      const pages = editor.getPages();
      const from = pages.findIndex((p) => p.id === editor.getCurrentPageId());
      const to = pages.findIndex((p) => p.id === pageId);
      if (from < 0 || to < 0 || from === to) return;
      void goToPageInternal(pageId, to > from ? 1 : -1);
    },
    [editor, goToPageInternal],
  );

  const navigate = useCallback(
    (direction: 1 | -1) => {
      const pages = editor.getPages();
      const from = pages.findIndex((p) => p.id === editor.getCurrentPageId());
      if (from < 0) return;
      const target = pages[from + direction];
      if (!target) return;
      void goToPageInternal(target.id, direction);
    },
    [editor, goToPageInternal],
  );

  // Drive the vertical slide transition while the tldraw camera stays fixed.
  useLayoutEffect(() => {
    if (!transition) return;

    const content = stageContentRef.current;
    const overlay = overlayRef.current;
    const direction = transition.direction;
    const incomingFrom =
      direction === 1 ? "translate3d(0, 100%, 0)" : "translate3d(0, -100%, 0)";
    const outgoingTo =
      direction === 1 ? "translate3d(0, -100%, 0)" : "translate3d(0, 100%, 0)";
    const options: KeyframeAnimationOptions = {
      duration: TRANSITION_MS,
      easing: TRANSITION_EASING,
    };

    const animations: Animation[] = [];
    if (content) {
      animations.push(
        content.animate(
          [{ transform: incomingFrom }, { transform: "translate3d(0, 0, 0)" }],
          options,
        ),
      );
    }
    if (overlay) {
      animations.push(
        overlay.animate(
          [{ transform: "translate3d(0, 0, 0)" }, { transform: outgoingTo }],
          options,
        ),
      );
    }

    let cancelled = false;
    const finish = () => {
      if (cancelled) return;
      cancelled = true;
      busyRef.current = false;
      setTransition(null);
    };

    const timer = window.setTimeout(finish, TRANSITION_MS + 80);
    Promise.allSettled(animations.map((animation) => animation.finished)).then(
      () => {
        if (!cancelled) finish();
      },
    );

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      for (const animation of animations) {
        try {
          animation.cancel();
        } catch {
          // Animation already finished or cancelled.
        }
      }
    };
  }, [transition, stageContentRef]);

  // Vertical wheel / trackpad gesture navigates between slides.
  useEffect(() => {
    const shell = shellRef.current;
    if (!shell) return;

    let lastEventAt = 0;
    let accumulated = 0;
    let consumedInGesture = false;

    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey) return;
      if (editor.getEditingShapeId()) return;

      const target = event.target;
      if (
        target instanceof Element &&
        target.closest('[role="menu"], [role="dialog"]')
      ) {
        return;
      }
      if (hasOpenOverlay(shell)) return;

      const rawX = event.deltaX;
      const rawY = event.deltaY;
      const horizontal = Math.abs(rawX) > Math.abs(rawY);

      if (horizontal) {
        if (
          target instanceof Element &&
          hasScrollableAncestor(target, shell, rawX, rawY)
        ) {
          return;
        }
        event.preventDefault();
        return;
      }

      const deltaY = normalizeWheelDelta(rawY, event.deltaMode, shell);
      if (deltaY === 0) return;
      if (
        target instanceof Element &&
        hasScrollableAncestor(target, shell, rawX, deltaY)
      ) {
        return;
      }

      event.preventDefault();

      const now = performance.now();
      if (now - lastEventAt > WHEEL_GESTURE_GAP_MS) {
        accumulated = 0;
        consumedInGesture = false;
      }
      lastEventAt = now;

      if (consumedInGesture || busyRef.current) return;

      accumulated += deltaY;
      if (Math.abs(accumulated) < WHEEL_THRESHOLD) return;

      const direction: 1 | -1 = accumulated > 0 ? 1 : -1;
      accumulated = 0;
      consumedInGesture = true;
      navigate(direction);
    };

    // Capture phase so tldraw's own wheel handling can't swallow the gesture.
    shell.addEventListener("wheel", onWheel, {
      passive: false,
      capture: true,
    });
    return () => shell.removeEventListener("wheel", onWheel, true);
  }, [shellRef, navigate, editor]);

  // Clicking the backdrop outside the slide deselects, like clicking empty
  // canvas in a normal editor. Tldraw never sees these clicks now that its
  // container is just the centred slide.
  useEffect(() => {
    const shell = shellRef.current;
    if (!shell) return;

    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      if (event.target !== shell) return;
      if (editor.getEditingShapeId()) editor.setEditingShape(null);
      shell.focus({ preventScroll: true });
      if (editor.getSelectedShapeIds().length === 0) return;
      editor.selectNone();
    };

    shell.addEventListener("pointerdown", onPointerDown);
    return () => shell.removeEventListener("pointerdown", onPointerDown);
  }, [shellRef, editor]);

  // Keyboard navigation between slides.
  useEffect(() => {
    const shell = shellRef.current;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.isComposing) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      const target = event.target;
      if (target instanceof Element && target.closest(IGNORE_KEY_TARGETS)) {
        return;
      }

      if (shell) {
        const active = document.activeElement;
        if (active && active !== document.body && !shell.contains(active)) {
          return;
        }
        if (hasOpenOverlay(shell)) return;
      }

      if (editor.getEditingShapeId()) return;

      let direction: 1 | -1 | null = null;
      let ignoreSelection = false;

      switch (event.key) {
        case "ArrowDown":
        case "ArrowRight":
          direction = 1;
          break;
        case "ArrowUp":
        case "ArrowLeft":
          direction = -1;
          break;
        case "PageDown":
          direction = 1;
          ignoreSelection = true;
          break;
        case "PageUp":
          direction = -1;
          ignoreSelection = true;
          break;
        case "Home":
        case "End": {
          if (editor.getSelectedShapeIds().length > 0) return;
          const pages = editor.getPages();
          const targetPage =
            event.key === "Home" ? pages[0] : pages[pages.length - 1];
          if (!targetPage) return;
          event.preventDefault();
          goToPage(targetPage.id);
          return;
        }
        default:
          return;
      }

      if (!ignoreSelection && editor.getSelectedShapeIds().length > 0) return;

      event.preventDefault();
      navigate(direction);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [shellRef, editor, navigate, goToPage]);

  const overlay =
    transition && stageEl
      ? createPortal(
          <div
            ref={overlayRef}
            aria-hidden
            className="pointer-events-auto absolute inset-0 z-10 overflow-hidden"
            style={{
              backgroundColor: transition.isDarkMode ? "#18181b" : "#ffffff",
            }}
          >
            <SlideBackgroundPattern
              style={transition.background}
              isDarkMode={transition.isDarkMode}
              unit={
                32 * ((stageEl.clientWidth || PAGE_BOUNDS.w) / PAGE_BOUNDS.w)
              }
            />
            {transition.snapshot ? (
              <img
                src={transition.snapshot}
                alt=""
                draggable={false}
                className="absolute inset-0 h-full w-full object-contain"
              />
            ) : null}
            {Watermark ? (
              <div style={SLIDE_WATERMARK_STYLE}>
                <Watermark />
              </div>
            ) : null}
          </div>,
          stageEl,
        )
      : null;

  return (
    <SlideNavigationContext.Provider value={{ goToPage, navigate }}>
      {children}
      {overlay}
    </SlideNavigationContext.Provider>
  );
}
