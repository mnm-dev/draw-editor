import { useEditor, useValue } from "@draw-editor/core";
import { PAGE_BOUNDS } from "../../constants";

export function SlideOuterClipMask() {
  const editor = useEditor();
  const isDarkMode = useValue("isDarkMode", () => editor.user.getIsDarkMode(), [
    editor,
  ]);

  const { x, y, w, h } = PAGE_BOUNDS;
  // Large outer area around the slide with an inner rectangular hole (evenodd fill)
  const outer = 100000;
  const pathData = `
    M ${-outer} ${-outer} H ${outer} V ${outer} H ${-outer} Z
    M ${x} ${y} V ${y + h} H ${x + w} V ${y} Z
  `;

  return (
    <svg
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        overflow: "visible",
        pointerEvents: "none",
      }}
    >
      {/* Matches tldraw's default light canvas backdrop (#f9fafb) to hide overflowing shape parts */}
      <path
        d={pathData}
        fill={isDarkMode ? "#101011" : "#f9fafb"}
        fillRule="evenodd"
      />
      {/* Optional crisp slide border */}
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        fill="none"
        stroke={
          isDarkMode ? "rgba(255, 255, 255, 0.14)" : "rgba(0, 0, 0, 0.12)"
        }
        strokeWidth={2}
      />
    </svg>
  );
}
