"use client";

import {
  DefaultFontStyle,
  DefaultSizeStyle,
  useEditor,
  useValue,
  type TLDefaultFontStyle,
  type TLDefaultSizeStyle,
} from "@draw-editor/core";
import { Cog } from "lucide-react";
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
import { applyStyle } from "./toolbar/style-options";
import { cn } from "cn";

const FONTS: { value: TLDefaultFontStyle; label: string }[] = [
  { value: "draw", label: "Draw" },
  { value: "sans", label: "Sans" },
  { value: "serif", label: "Serif" },
  { value: "mono", label: "Mono" },
];

const SIZES: { value: TLDefaultSizeStyle; label: string }[] = [
  { value: "s", label: "S" },
  { value: "m", label: "M" },
  { value: "l", label: "L" },
  { value: "xl", label: "XL" },
];

function PillButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "min-w-9 cursor-pointer rounded-md border px-2 py-1 text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-foreground/30",
        active
          ? "border-foreground/30 bg-foreground/15 text-foreground"
          : "border-transparent text-muted-foreground hover:bg-foreground/10 hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}

/**
 * Main-menu button groups. The settings drawer exposes text styling (font
 * family / size) and gains more groups one at a time.
 */
export function DefaultMenuGroups() {
  const editor = useEditor();
  const isMobile = useIsMobile();

  const font = useValue(
    "menu-font-style",
    () => editor.getStyleForNextShape(DefaultFontStyle),
    [editor],
  );
  const size = useValue(
    "menu-size-style",
    () => editor.getStyleForNextShape(DefaultSizeStyle),
    [editor],
  );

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
            <DrawerTitle>Text style</DrawerTitle>
            <DrawerDescription>
              Applies to new text and the current selection.
            </DrawerDescription>
          </DrawerHeader>
          <div className="flex flex-col gap-5 px-4 pb-4">
            <div>
              <p className="mb-2 text-xs font-medium text-muted-foreground">
                Font family
              </p>
              <div className="flex flex-wrap gap-1.5">
                {FONTS.map(({ value, label }) => (
                  <PillButton
                    key={value}
                    active={font === value}
                    onClick={() => applyStyle(editor, DefaultFontStyle, value)}
                  >
                    {label}
                  </PillButton>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-2 text-xs font-medium text-muted-foreground">
                Font size
              </p>
              <div className="flex flex-wrap gap-1.5">
                {SIZES.map(({ value, label }) => (
                  <PillButton
                    key={value}
                    active={size === value}
                    onClick={() => applyStyle(editor, DefaultSizeStyle, value)}
                  >
                    {label}
                  </PillButton>
                ))}
              </div>
            </div>
          </div>
          <DrawerFooter>
            <DrawerClose render={<Button variant="outline" />}>Close</DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </ButtonGroup>
  );
}
