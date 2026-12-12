"use client";

import { lazy, PropsWithChildren, Suspense, SuspenseProps } from "react";

import type { CanvasSildesProps } from "./canvas-slides";
import { BrandContextType, BrandProvider } from "./assets/brand";
import { ConfigContextType, ConfigProvider } from "./config";

export type EditorProps = CanvasSildesProps & {
  fallback?: SuspenseProps["fallback"];
  brand?: BrandContextType;
  config?: ConfigContextType;
};

const CanvasSlides = lazy(() => import("./canvas-slides"));

function EditorWrapper({
  fallback,
  brand,
  config,
  children,
  ...editorProps
}: PropsWithChildren<EditorProps>) {
  return (
    <Suspense fallback={fallback ?? <div>Loading editor...</div>}>
      <BrandProvider {...brand}>
        <ConfigProvider {...config}>
          <CanvasSlides {...editorProps}>{children}</CanvasSlides>
        </ConfigProvider>
      </BrandProvider>
    </Suspense>
  );
}

export default EditorWrapper;
export { useEditor } from "@draw-editor/core";
