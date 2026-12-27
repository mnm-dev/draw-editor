"use client";

import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Tldraw, type Editor, type TLComponents } from "@mlsmart/editor";
import { SlideCameraController } from "./camera-controller";
import { WhiteboardContextMenu } from "./context-menu";
import {
  getSlideStageRect,
  type SlideStageRect,
} from "./layout-constants";
import { SlideOnTheCanvas } from "./slide-canvas";
import { installSlideConstraints } from "./slide-constraints";
import { SlideNavigationProvider } from "./slide-navigation";
import { SlideRail } from "./slide-rail";
import { ToolRail } from "./tool-rail";
import { BrandHeader, TopRightMenu } from "./top-bar";
import "./styles.css";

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

interface Props {
  readOnly?: boolean;
}

export default function WhiteboardEditor({ readOnly = false }: Props) {
  const shellRef = useRef<HTMLDivElement>(null);
  const stageContentRef = useRef<HTMLDivElement>(null);
  const [rect, setRect] = useState<SlideStageRect | null>(null);
  const [stageEl, setStageEl] = useState<HTMLDivElement | null>(null);
  const [chromeRoot, setChromeRoot] = useState<HTMLDivElement | null>(null);
  const [cameraReady, setCameraReady] = useState(false);

  const handleCameraReady = useCallback(() => setCameraReady(true), []);

  // Size the slide stage (the tldraw app) to fit the free area between chrome.
  useLayoutEffect(() => {
    const el = shellRef.current;
    if (!el) return;

    const measure = () => {
      const next = getSlideStageRect(el.clientWidth, el.clientHeight);
      setRect((prev) => {
        if (!next) return prev;
        if (
          prev &&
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
  }, []);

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
    },
    [readOnly],
  );

  return (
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
              persistenceKey="1234567"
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
                      <TopRightMenu
                        portalContainer={chromeRoot}
                        readOnly={readOnly}
                      />
                      <SlideRail readOnly={readOnly} />
                      {!readOnly ? (
                        <ToolRail portalContainer={chromeRoot} />
                      ) : null}
                      <SlideCameraController
                        width={rect.width}
                        onReady={handleCameraReady}
                      />
                      <WhiteboardContextMenu portalContainer={chromeRoot} />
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
  );
}
