import { Box, Editor } from "@draw-editor/core";
import { jsPDF } from "jspdf";
import { PAGE_BOUNDS } from "../constants";

const SLIDE_BOX = new Box(
  PAGE_BOUNDS.x,
  PAGE_BOUNDS.y,
  PAGE_BOUNDS.w,
  PAGE_BOUNDS.h,
);

async function renderSlideToDataUrl(editor: Editor): Promise<string> {
  const shapeIds = [...editor.getCurrentPageShapeIds()];
  const isDarkMode = editor.user.getIsDarkMode();

  // Fallback for blank slides: draw a clean 1920x1080 background canvas
  if (shapeIds.length === 0) {
    const canvas = document.createElement("canvas");
    canvas.width = PAGE_BOUNDS.w;
    canvas.height = PAGE_BOUNDS.h;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = isDarkMode ? "#1e1e20" : "#ffffff";
    ctx.fillRect(0, 0, PAGE_BOUNDS.w, PAGE_BOUNDS.h);
    return canvas.toDataURL("image/png");
  }

  const { blob } = await editor.toImage(shapeIds, {
    format: "png",
    bounds: SLIDE_BOX,
    background: true,
    padding: 0,
    scale: 1,
  });

  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

export async function exportCurrentSlidePng(editor: Editor) {
  const dataUrl = await renderSlideToDataUrl(editor);
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = `${editor.getCurrentPage().name}.png`;
  link.click();
}

export async function exportSlidesToPdf(editor: Editor) {
  const pages = editor.getPages();
  const originalPageId = editor.getCurrentPageId();

  const pdf = new jsPDF({
    orientation: "landscape",
    unit: "px",
    format: [PAGE_BOUNDS.w, PAGE_BOUNDS.h],
  });

  try {
    for (let i = 0; i < pages.length; i++) {
      const page = pages[i];
      editor.setCurrentPage(page.id);

      // Allow React/tldraw a frame to settle on the switched page before capturing
      await new Promise((r) => requestAnimationFrame(r));

      const dataUrl = await renderSlideToDataUrl(editor);
      if (i > 0) pdf.addPage([PAGE_BOUNDS.w, PAGE_BOUNDS.h], "landscape");
      pdf.addImage(dataUrl, "PNG", 0, 0, PAGE_BOUNDS.w, PAGE_BOUNDS.h);
    }

    pdf.save("presentation.pdf");
  } finally {
    editor.setCurrentPage(originalPageId);
  }
}
