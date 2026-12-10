import { useEffect } from "react";
import { useEditor, useValue } from "@draw-editor/core";

export function PresentationController() {
  const editor = useEditor();
  const pages = useValue("pages", () => editor.getPages(), [editor]);
  const currentPageId = useValue(
    "currentPageId",
    () => editor.getCurrentPageId(),
    [editor],
  );
  const isFocusMode = useValue(
    "isFocusMode",
    () => editor.getInstanceState().isFocusMode,
    [editor],
  );
  const currentIndex = pages.findIndex((p) => p.id === currentPageId);

  const exitPresentation = () => {
    editor.updateInstanceState({ isFocusMode: false });
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  // Enter/exit browser fullscreen & clear selection whenever Focus Mode changes
  useEffect(() => {
    if (isFocusMode) {
      editor.selectNone();
      editor.setEditingShape(null);
      // Use 'laser' for live pointer highlights or 'hand' to prevent accidental shape edits
      editor.setCurrentTool("laser");
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      editor.setCurrentTool("select");
      if (document.fullscreenElement) {
        document.exitFullscreen?.().catch(() => {});
      }
    }
  }, [editor, isFocusMode]);

  // Keyboard navigation & Esc exit while presenting
  useEffect(() => {
    if (!isFocusMode) return;

    const handleFullscreenChange = () => {
      if (!document.fullscreenElement) {
        editor.updateInstanceState({ isFocusMode: false });
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        exitPresentation();
      } else if (
        e.key === "ArrowRight" ||
        e.key === " " ||
        e.key === "PageDown"
      ) {
        e.preventDefault();
        const next = pages[currentIndex + 1];
        if (next) editor.setCurrentPage(next.id);
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        const prev = pages[currentIndex - 1];
        if (prev) editor.setCurrentPage(prev.id);
      }
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [editor, isFocusMode, pages, currentIndex]);
  useEffect(() => {
    if (!isFocusMode) return;

    editor.selectNone();
    editor.setEditingShape(null);
    editor.setCurrentTool("hand"); // Or 'laser' if you want a presentation laser pointer

    // Prevent keyboard shortcuts (like 'V' or 'D') from switching back to select/draw tools
    const unsubscribe = editor.sideEffects.registerAfterChangeHandler(
      "instance",
      (prev, next) => {
        if (next.isFocusMode) {
          editor.setCurrentTool("laser");
        }
      },
    );

    return () => {
      unsubscribe();
      editor.setCurrentTool("select");
    };
  }, [editor, isFocusMode]);

  return null;
}
