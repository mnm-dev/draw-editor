"use client";

import { lazy, Suspense, SuspenseProps } from "react";

import type { CanvasSildesProps } from "./canvas-slides";
import { BrandContextType, BrandProvider } from "./assets/brand";

export type EditorProps = CanvasSildesProps & {
  fallback?: SuspenseProps["fallback"];
  brand?: BrandContextType;
};

const CanvasSlides = lazy(() => import("./canvas-slides"));

function EditorWrapper({ fallback, brand, ...editorProps }: EditorProps) {
  return (
    <Suspense fallback={fallback ?? <div>Loading editor...</div>}>
      <BrandProvider {...brand}>
        <CanvasSlides {...editorProps} />
      </BrandProvider>
    </Suspense>
  );
}

export default EditorWrapper;
