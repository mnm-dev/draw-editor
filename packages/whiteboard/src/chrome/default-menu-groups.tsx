"use client";

import { useEditor } from "@draw-editor/core";
import { Cog, Download, FileImage, Image } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { Button } from "../ui/button";
import { ButtonGroup } from "../ui/button-group";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "../ui/drawer";
import { useIsMobile } from "../hooks/media-query";

/**
 * Main-menu button groups. First group mirrors tldraw's Export menu: copy the
 * current slide as PNG/SVG or download it. More groups (edit, view, …) are
 * appended here one at a time.
 */
export function DefaultMenuGroups() {
  const editor = useEditor();
  const isMobile = useIsMobile();
  const exportImage = async (format: "png" | "svg") => {
    const shapes = editor.getCurrentPageShapes();
    if (shapes.length === 0) return null;
    const { blob } = await editor.toImage(shapes, { format });
    return blob;
  };

  const download = async (format: "png" | "svg") => {
    const blob = await exportImage(format);
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `slide.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const copyPng = async () => {
    const blob = await exportImage("png");
    if (!blob) return;
    await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
  };

  const copySvg = async () => {
    const blob = await exportImage("svg");
    if (!blob) return;
    await navigator.clipboard.writeText(await blob.text());
  };

  return (
    <ButtonGroup className="bg-foreground/10 rounded-lg">
      <Drawer
        showSwipeHandle={isMobile}
        swipeDirection={isMobile ? "down" : "right"}
      >
        <DrawerTrigger render={<Button type="button" variant="ghost" />}>
          <Cog />
        </DrawerTrigger>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle></DrawerTitle>
            <DrawerDescription></DrawerDescription>
          </DrawerHeader>
          <div className="p-4">{/* Content here */}</div>
          <DrawerFooter></DrawerFooter>
        </DrawerContent>
      </Drawer>
    </ButtonGroup>
  );
}
