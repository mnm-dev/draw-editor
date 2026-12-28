import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import {
  Tldraw,
  type Editor,
  type TLComponents,
  type TLDefaultColorStyle,
} from "@draw-editor/core";
import { SlideCameraController } from "./slides/camera-controller";
import { WhiteboardContextMenu } from "./chrome/context-menu";
import { getSlideStageRect, type SlideStageRect } from "./layout-constants";
import { SlideOnTheCanvas } from "./slides/slide-canvas";
import { installSlideConstraints } from "./slides/slide-constraints";
import { SlideNavigationProvider } from "./slides/slide-navigation";
import { SlideRail } from "./slides/slide-rail";
import { ToolRail } from "./chrome/tool-rail";
import { BrandHeader, TopRightMenu } from "./chrome/top-bar";
import {
  WhiteboardComponentsProvider,
  type WhiteboardComponents,
} from "./chrome/components";
import { DrawPaletteProvider } from "./chrome/palette";

function SlideLoadingScreen() {
  return <div className="tl-loading" aria-hidden />;
}

const SLIDE_COMPONENTS: TLComponents = {
  OnTheCanvas: SlideOnTheCanvas,
  ContextMenu: null,
  LoadingScreen: SlideLoadingScreen,
};

const TL_OPTIONS = {
  rightClickPanning: false,
};

// Stable identities: tldraw recreates the store (and disposes the editor) when
// these props change by reference on re-render.
const EMPTY_RECORDS = {};

export interface WhiteboardProps {
  readOnly?: boolean;
  /** Persistence key passed to the underlying tldraw store. */
  persistenceKey?: string;
  /** Called once the editor is mounted and slide constraints are installed. */
  onMount?: (editor: Editor) => void;
  /** Extra UI rendered inside the whiteboard chrome (has editor + slide context). */
  children?: ReactNode;
  /** Structural chrome overrides (e.g. `UserMenu`). Defaults to `null` slots. */
  components?: WhiteboardComponents;
  /** Pen colors for the draw-tool menu palette. Defaults to common colors. */
  drawColors?: readonly TLDefaultColorStyle[];
  /** Highlighter colors for the draw-tool menu palette. Defaults to common colors. */
  highlightColors?: readonly TLDefaultColorStyle[];
  /** Sticky-note colors for the note menu palette. Defaults to common colors. */
  noteColors?: readonly TLDefaultColorStyle[];
}

export function Whiteboard({
  readOnly,
  persistenceKey,
  onMount,
  children,
  components,
  drawColors,
  highlightColors,
  noteColors,
}: WhiteboardProps) {
  const shellRef = useRef<HTMLDivElement>(null);
  const stageContentRef = useRef<HTMLDivElement>(null);
  const [rect, setRect] = useState<SlideStageRect | null>(null);
  const [stageEl, setStageEl] = useState<HTMLDivElement | null>(null);
  const [chromeRoot, setChromeRoot] = useState<HTMLDivElement | null>(null);
  const [cameraReady, setCameraReady] = useState(false);
  const [denseSideChrome, setDenseSideChrome] = useState(false);

  const handleCameraReady = useCallback(() => setCameraReady(true), []);

  // Size the slide stage (the tldraw app) to fit the free area between chrome.
  useLayoutEffect(() => {
    const el = shellRef.current;
    if (!el) return;

    const measure = () => {
      const next = getSlideStageRect(
        el.clientWidth,
        el.clientHeight,
        !readOnly,
      );
      if (!next) return;
      setDenseSideChrome(next.layout === "side" && el.clientHeight < 480);
      setRect((prev) => {
        if (
          prev &&
          prev.layout === next.layout &&
          Math.abs(prev.left - next.left) < 0.5 &&
          Math.abs(prev.top - next.top) < 0.5 &&
          Math.abs(prev.width - next.width) < 0.5 &&
          Math.abs(prev.height - next.height) < 0.5
        ) {
          return prev;
        }
        return next;
      });
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [readOnly]);

  const handleMount = useCallback(
    (editor: Editor) => {
      installSlideConstraints(editor);
      if (readOnly) {
        editor.updateInstanceState({ isReadonly: true });
        editor.setCameraOptions({
          isLocked: true,
          wheelBehavior: "none",
        });
      }
      onMount?.(editor);
    },
    [readOnly, onMount],
  );

  return (
    <WhiteboardComponentsProvider components={components}>
      <DrawPaletteProvider draw={drawColors} highlight={highlightColors} note={noteColors}>
      <div
        ref={shellRef}
        tabIndex={-1}
        className="@container whiteboard-shell relative isolate h-full w-full overflow-hidden outline-none"
      >
        {rect ? (
          <div
            ref={setStageEl}
            className="absolute overflow-hidden rounded-[8px] bg-white shadow-[0_18px_50px_rgba(15,23,42,0.12),0_2px_6px_rgba(15,23,42,0.06)] ring-1 ring-black/5"
            style={{
              left: rect.left,
              top: rect.top,
              width: rect.width,
              height: rect.height,
            }}
          >
            <div
              ref={stageContentRef}
              className="absolute inset-0"
              style={{ visibility: cameraReady ? "visible" : "hidden" }}
            >
              <Tldraw
                className="padlet-editor"
                persistenceKey={persistenceKey}
                records={EMPTY_RECORDS}
                components={SLIDE_COMPONENTS}
                options={TL_OPTIONS}
                onMount={handleMount}
                hideUi
              >
                {chromeRoot
                  ? createPortal(
                      <SlideNavigationProvider
                        shellRef={shellRef}
                        stageContentRef={stageContentRef}
                        stageEl={stageEl}
                      >
                        <BrandHeader />
                        <TopRightMenu portalContainer={chromeRoot} />
                        <SlideRail layout={rect.layout} />
                        <ToolRail
                          portalContainer={chromeRoot}
                          layout={rect.layout}
                          dense={denseSideChrome}
                        />
                        <SlideCameraController
                          width={rect.width}
                          onReady={handleCameraReady}
                        />
                        <WhiteboardContextMenu portalContainer={chromeRoot} />
                        {children}
                      </SlideNavigationProvider>,
                      chromeRoot,
                    )
                  : null}
              </Tldraw>
            </div>
          </div>
        ) : null}
        <div
          ref={setChromeRoot}
          className="pointer-events-none absolute inset-0 z-20 select-none"
        />
      </div>
      </DrawPaletteProvider>
    </WhiteboardComponentsProvider>
  );
}

export default Whiteboard;
