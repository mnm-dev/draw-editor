"use client";

import { useLayoutEffect } from "react";
import { useEditor, useValue } from "@draw-editor/core";
import { PAGE_BOUNDS } from "./slide-utils";

/**
 * Mirrors tldraw's internal `getHtmlLayerTransform` so the camera can be
 * applied to the DOM synchronously inside our layout effect. Tldraw applies it
 * from a passive effect (after the first paint), which otherwise lets the
 * slide paint once at zoom 1 before snapping to the fitted camera.
 */
function cameraLayerTransform(x: number, y: number, z: number) {
  const offset =
    z >= 1
      ? Math.min(0.5, Math.max(0.125, 0.125 + ((z - 1) / 7) * 0.375))
      : Math.min(0.125, Math.max(-2, -2 + ((z - 0.1) / 0.9) * 2.125));
  const round = (n: number) => Math.round(n * 1e4) / 1e4;
  return `scale(${round(z)}) translate(${round(x + offset)}px,${round(
    y + offset,
  )}px)`;
}

/**
 * Locks the camera onto the page at the stage's exact size. The tldraw
 * container *is* the slide, so the page (0,0 → 1920×1080) maps 1:1 onto the
 * stage at zoom = stageWidth / 1920.
 *
 * Runs in a layout effect so the first painted frame already shows the fitted
 * slide (no full-screen flash after a refresh). `onReady` lets the shell keep
 * the canvas hidden until this first fit has been applied. Re-applied after
 * resize since tldraw's own screen-bounds updates can nudge the camera.
 */
export function SlideCameraController({
  width,
  onReady,
}: {
  width: number;
  onReady?: () => void;
}) {
  const editor = useEditor();
  const currentPageId = useValue(
    "camera-current-page",
    () => editor.getCurrentPageId(),
    [editor],
  );

  useLayoutEffect(() => {
    let notified = false;

    const fit = () => {
      const container = editor.getContainer();
      const containerWidth = container.clientWidth || width;
      if (containerWidth <= 0) return;

      const zoom = containerWidth / PAGE_BOUNDS.w;

      // Keep tldraw's default zoomSteps: they also drive how many hash-pattern
      // LODs tldraw generates on mount. [0.01, 64] made that range 6400×, which
      // tried to encode 65536px canvases (toBlob -> null) and blocked the
      // main thread. We set the camera with `force`, so zoomSteps don't clamp
      // our fit anyway.
      editor.setCameraOptions({
        isLocked: true,
        wheelBehavior: "none",
      });

      const camera = {
        x: -PAGE_BOUNDS.x,
        y: -PAGE_BOUNDS.y,
        z: zoom,
      };

      editor.setCamera(camera, { force: true, immediate: true });

      // Apply the camera transform synchronously (tldraw's own quick reactor
      // writes the same value from a passive effect, after the first paint).
      const layer = container.querySelector<HTMLElement>(".tl-html-layer");
      if (layer) {
        layer.style.transform = cameraLayerTransform(
          camera.x,
          camera.y,
          camera.z,
        );
      }

      if (!notified) {
        notified = true;
        onReady?.();
      }
    };

    fit();

    const container = editor.getContainer();
    const observer = new ResizeObserver(fit);
    observer.observe(container);

    return () => observer.disconnect();
  }, [editor, width, currentPageId, onReady]);

  return null;
}
