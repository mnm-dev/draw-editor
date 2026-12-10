import { Editor } from "@draw-editor/core";

export function startPageDrag(
  editor: Editor,
  e: React.PointerEvent,
  onMove: (
    dx: number,
    dy: number,
    pagePt: { x: number; y: number },
    shiftKey: boolean,
  ) => void,
  onEnd?: () => void,
) {
  e.stopPropagation();
  (e.currentTarget as Element).setPointerCapture(e.pointerId);
  const startPt = editor.screenToPage({ x: e.clientX, y: e.clientY });

  const handleMove = (ev: PointerEvent) => {
    const pt = editor.screenToPage({ x: ev.clientX, y: ev.clientY });
    onMove(pt.x - startPt.x, pt.y - startPt.y, pt, ev.shiftKey);
  };

  const handleUp = () => {
    window.removeEventListener("pointermove", handleMove);
    window.removeEventListener("pointerup", handleUp);
    onEnd?.();
  };

  window.addEventListener("pointermove", handleMove);
  window.addEventListener("pointerup", handleUp);
}
