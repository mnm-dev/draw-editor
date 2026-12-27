"use client";

import { lazy, PropsWithChildren, Suspense, SuspenseProps } from "react";

import { BrandProvider, type BrandContextType } from "./brand";
import type { WhiteboardProps } from "./whiteboard";

export type EditorProps = WhiteboardProps & {
  fallback?: SuspenseProps["fallback"];
  brand?: BrandContextType;
};

const Whiteboard = lazy(() => import("./whiteboard"));

function Editor({
  fallback,
  brand,
  children,
  ...props
}: PropsWithChildren<EditorProps>) {
  return (
    <Suspense fallback={fallback ?? <div>Loading editor...</div>}>
      <BrandProvider {...brand}>
        <Whiteboard {...props}>{children}</Whiteboard>
      </BrandProvider>
    </Suspense>
  );
}

export default Editor;
