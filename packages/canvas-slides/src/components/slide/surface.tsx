import { useEditor, useValue } from "@draw-editor/core";
import { PAGE_BOUNDS } from "../../constants";
import { useBrand } from "../../assets/brand";
import { useConfig } from "../../config";

const SLIDE_GRID_SIZE = 40;

function GridBackground({ isDarkMode }: { isDarkMode: boolean }) {
  const lineColor = isDarkMode
    ? "rgba(255, 255, 255, 0.14)"
    : "rgba(0, 0, 0, 0.10)";

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        backgroundImage: `linear-gradient(to right, ${lineColor} 1px, transparent 1px), linear-gradient(to bottom, ${lineColor} 1px, transparent 1px)`,
        backgroundSize: `${SLIDE_GRID_SIZE}px ${SLIDE_GRID_SIZE}px`,
      }}
    />
  );
}

function Icon() {
  const { icon: BrandIcon } = useBrand();

  if (BrandIcon)
    return (
      <div
        style={{
          position: "absolute",
          top: 4,
          left: 4,
          opacity: 0.5,
        }}
      >
        <BrandIcon />
      </div>
    );
  return null;
}
function Watermark() {
  const { watermark: BrandWatermark } = useBrand();
  if (BrandWatermark)
    return (
      <div
        style={{
          position: "absolute",
          bottom: 4,
          right: 4,
          opacity: 0.5,
        }}
      >
        <BrandWatermark />
      </div>
    );
  return null;
}

export function SlideSurface() {
  const editor = useEditor();
  const { slideBackground } = useConfig();
  const isDarkMode = useValue("isDarkMode", () => editor.user.getIsDarkMode(), [
    editor,
  ]);
  const isFocusMode = useValue(
    "isFocusMode",
    () => editor.getInstanceState().isFocusMode,
    [editor],
  );
  return (
    <div
      style={{
        position: "absolute",
        left: PAGE_BOUNDS.x,
        top: PAGE_BOUNDS.y,
        width: PAGE_BOUNDS.w,
        height: PAGE_BOUNDS.h,
        boxShadow: isFocusMode
          ? undefined
          : isDarkMode
            ? "0 8px 30px rgba(0, 0, 0, 0.45)"
            : "0 8px 30px rgba(0, 0, 0, 0.12)",
        borderRadius: 4,
        overflow: "hidden",
        pointerEvents: "none",
      }}
    >
      {slideBackground === "grid" && (
        <GridBackground isDarkMode={isDarkMode} />
      )}
      <Icon />
      <Watermark />
    </div>
  );
}
