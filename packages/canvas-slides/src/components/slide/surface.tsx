import { useEditor, useValue } from "@draw-editor/core";
import { PAGE_BOUNDS } from "../../constants";
import { useBrand } from "../../assets/brand";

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
        pointerEvents: "none",
      }}
    >
      <Icon />
      <Watermark />
    </div>
  );
}
