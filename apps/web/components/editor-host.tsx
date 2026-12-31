"use client";

import { CanvasEditor } from "@mlsmart/editor";
import "@mlsmart/editor/styles.css";

export default function EditorHost({
  readOnly = false,
}: {
  readOnly?: boolean;
}) {
  return <CanvasEditor readOnly={readOnly} persistenceKey="1234567" />;
}
