import { Box, Editor } from "@draw-editor/core";
import { jsPDF } from "jspdf";
import { PAGE_BOUNDS } from "../constants";
import {
  SLIDE_BACKGROUND_UNIT,
  resolveSlideBackground,
  type SlideBackgroundStyle,
} from "./slide-background";
import { getSlideBackgroundColors } from "../components/slide/backgrounds";

const SLIDE_BOX = new Box(
  PAGE_BOUNDS.x,
  PAGE_BOUNDS.y,
  PAGE_BOUNDS.w,
  PAGE_BOUNDS.h,
);

function paintSlideBackground(
  ctx: CanvasRenderingContext2D,
  style: SlideBackgroundStyle,
  isDarkMode: boolean,
) {
  ctx.fillStyle = isDarkMode ? "#1e1e20" : "#ffffff";
  ctx.fillRect(0, 0, PAGE_BOUNDS.w, PAGE_BOUNDS.h);

  if (style === "plain") return;

  const { line, dot } = getSlideBackgroundColors(isDarkMode);
  const unit = SLIDE_BACKGROUND_UNIT;

  if (style === "ruled" || style === "grid" || style === "columns") {
    ctx.strokeStyle = line;
    ctx.lineWidth = 1;
    ctx.beginPath();

    if (style === "ruled" || style === "grid") {
      for (let y = 0; y <= PAGE_BOUNDS.h; y += unit) {
        const py = Math.floor(y) + 0.5;
        ctx.moveTo(0, py);
        ctx.lineTo(PAGE_BOUNDS.w, py);
      }
    }

    if (style === "columns" || style === "grid") {
      for (let x = 0; x <= PAGE_BOUNDS.w; x += unit) {
        const px = Math.floor(x) + 0.5;
        ctx.moveTo(px, 0);
        ctx.lineTo(px, PAGE_BOUNDS.h);
      }
    }

    ctx.stroke();
  } else if (style === "dots") {
    ctx.fillStyle = dot;
    const radius = Math.max(0.8, unit * 0.03);
    for (let y = unit / 2; y < PAGE_BOUNDS.h; y += unit) {
      for (let x = unit / 2; x < PAGE_BOUNDS.w; x += unit) {
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Could not load slide image"));
    image.src = src;
  });
}

async function renderSlideToDataUrl(
  editor: Editor,
  background: SlideBackgroundStyle,
): Promise<string> {
  const shapeIds = [...editor.getCurrentPageShapeIds()];
  const isDarkMode = editor.user.getIsDarkMode();

  // Fallback for blank slides: draw a clean 1920x1080 background canvas
  if (shapeIds.length === 0) {
    const canvas = document.createElement("canvas");
    canvas.width = PAGE_BOUNDS.w;
    canvas.height = PAGE_BOUNDS.h;
    const ctx = canvas.getContext("2d")!;
    paintSlideBackground(ctx, background, isDarkMode);
    return canvas.toDataURL("image/png");
  }

  if (background !== "plain") {
    const { blob } = await editor.toImage(shapeIds, {
      format: "png",
      bounds: SLIDE_BOX,
      background: false,
      padding: 0,
      scale: 1,
    });
    const shapeUrl = URL.createObjectURL(blob);
    try {
      const shapeImage = await loadImage(shapeUrl);
      const canvas = document.createElement("canvas");
      canvas.width = PAGE_BOUNDS.w;
      canvas.height = PAGE_BOUNDS.h;
      const ctx = canvas.getContext("2d")!;
      paintSlideBackground(ctx, background, isDarkMode);
      ctx.drawImage(shapeImage, 0, 0, PAGE_BOUNDS.w, PAGE_BOUNDS.h);
      return canvas.toDataURL("image/png");
    } finally {
      URL.revokeObjectURL(shapeUrl);
    }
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

export async function exportCurrentSlidePng(
  editor: Editor,
  options?: { defaultBackground?: SlideBackgroundStyle },
) {
  const background = resolveSlideBackground(
    editor.getCurrentPage(),
    options?.defaultBackground,
  );
  const dataUrl = await renderSlideToDataUrl(editor, background);
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = `${editor.getCurrentPage().name}.png`;
  link.click();
}

export async function exportSlidesToPdf(
  editor: Editor,
  options?: { defaultBackground?: SlideBackgroundStyle },
) {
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

      const background = resolveSlideBackground(
        page,
        options?.defaultBackground,
      );
      const dataUrl = await renderSlideToDataUrl(editor, background);
      if (i > 0) pdf.addPage([PAGE_BOUNDS.w, PAGE_BOUNDS.h], "landscape");
      pdf.addImage(dataUrl, "PNG", 0, 0, PAGE_BOUNDS.w, PAGE_BOUNDS.h);
    }

    pdf.save("presentation.pdf");
  } finally {
    editor.setCurrentPage(originalPageId);
  }
}
