import { useCallback } from "react";
import type { Editor } from "@draw-editor/core";
import type { CanvasSildesProps } from "../canvas-slides";

type Props = Partial<CanvasSildesProps>;

export function useOnMount({
  readOnly,
  onChange,
  onPageChange,
  onMount,
  snapshot,
}: Props) {
  const handleMount = useCallback(
    (editor: Editor) => {
      if (snapshot) {
        editor.loadSnapshot(snapshot);
      }
      if (readOnly) {
        editor.updateInstanceState({ isReadonly: true });
        editor.setCameraOptions({ isLocked: true });
      }
      if (onMount) {
        onMount(editor);
      }

      if (onChange) {
        editor.store.listen((entry) => onChange(entry), {
          source: "user",
          scope: "document",
        });
      }
      if (onPageChange) {
        let lastPageId = editor.getCurrentPageId();
        editor.store.listen(
          () => {
            const currentPageId = editor.getCurrentPageId();
            if (currentPageId !== lastPageId) {
              lastPageId = currentPageId;
              onPageChange(currentPageId);
            }
          },
          { scope: "session", source: "user" },
        );
      }
    },
    [onChange, onMount, readOnly, snapshot],
  );

  return handleMount;
}
