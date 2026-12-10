import {
  Editor,
  TLDrawShape,
  TLHighlightShape,
  TLGeoShape,
  b64Vecs,
} from "@draw-editor/core";
import { PAGE_BOUNDS } from "../constants";
function clamp(val: number, min: number, max: number) {
  return Math.min(Math.max(val, min), max);
}

const INSTRUMENT_TYPES = new Set([
  "ruler",
  "protractor",
  "set-square",
  "compass",
]);
export function setupSlideConstraints(editor: Editor) {
  const slideLeft = PAGE_BOUNDS.x;
  const slideRight = PAGE_BOUNDS.x + PAGE_BOUNDS.w;
  const slideTop = PAGE_BOUNDS.y;
  const slideBottom = PAGE_BOUNDS.y + PAGE_BOUNDS.h;

  editor.sideEffects.registerBeforeCreateHandler("shape", (shape) => {
    const x = clamp(shape.x, slideLeft, slideRight);
    const y = clamp(shape.y, slideTop, slideBottom);
    return x === shape.x && y === shape.y ? shape : { ...shape, x, y };
  });

  editor.sideEffects.registerBeforeChangeHandler("shape", (prev, next) => {
    if (editor.getInstanceState().isFocusMode) return prev;

    // 1. Clamp freehand draw & highlight segments using b64Vecs
    if (next.type === "draw" || next.type === "highlight") {
      const strokeShape = next as TLDrawShape | TLHighlightShape;
      let changed = false;

      const clampedSegments = strokeShape.props.segments.map((seg) => {
        const points = b64Vecs.decodePoints(seg.path, seg.dim);
        const clampedPoints = points.map((p) => {
          const px = clamp(p.x, slideLeft - next.x, slideRight - next.x);
          const py = clamp(p.y, slideTop - next.y, slideBottom - next.y);
          if (px !== p.x || py !== p.y) changed = true;
          return { ...p, x: px, y: py };
        });

        return changed
          ? { ...seg, path: b64Vecs.encodePoints(clampedPoints, seg.dim) }
          : seg;
      });

      if (changed) {
        next = {
          ...strokeShape,
          props: { ...strokeShape.props, segments: clampedSegments },
        } as TLDrawShape | TLHighlightShape;
      }
    }

    // 2. Clamp resized width/height on box shapes
    if ("w" in next.props && "h" in next.props) {
      const sized = next as TLGeoShape;
      const maxW = Math.max(1, slideRight - next.x);
      const maxH = Math.max(1, slideBottom - next.y);
      if (sized.props.w > maxW || sized.props.h > maxH) {
        next = {
          ...sized,
          props: {
            ...sized.props,
            w: Math.min(sized.props.w, maxW),
            h: Math.min(sized.props.h, maxH),
          },
        };
      }
    }

    // 3. Clamp full bounding box when moving/dragging any shape
    const bounds = editor.getShapePageBounds(prev.id);
    if (!bounds) return next;

    const dx = next.x - prev.x;
    const dy = next.y - prev.y;
    if (dx === 0 && dy === 0) return next;

    const nextMinX = bounds.minX + dx;
    const nextMaxX = bounds.maxX + dx;
    const nextMinY = bounds.minY + dy;
    const nextMaxY = bounds.maxY + dy;

    let clampedX = next.x;
    let clampedY = next.y;

    if (nextMinX < slideLeft) clampedX += slideLeft - nextMinX;
    else if (nextMaxX > slideRight) clampedX -= nextMaxX - slideRight;

    if (nextMinY < slideTop) clampedY += slideTop - nextMinY;
    else if (nextMaxY > slideBottom) clampedY -= nextMaxY - slideBottom;

    if (clampedX === next.x && clampedY === next.y) return next;
    return { ...next, x: clampedX, y: clampedY };
  });

  editor.sideEffects.registerAfterCreateHandler("shape", (shape) => {
    // If a non-instrument shape (like a compass-arc or line) was just created,
    // bring any active geometry instruments back on top of it
    if (!INSTRUMENT_TYPES.has(shape.type)) {
      const instruments = editor
        .getCurrentPageShapes()
        .filter((s) => INSTRUMENT_TYPES.has(s.type))
        .map((s) => s.id);

      if (instruments.length > 0) {
        editor.bringToFront(instruments);
      }
    }
  });
}
