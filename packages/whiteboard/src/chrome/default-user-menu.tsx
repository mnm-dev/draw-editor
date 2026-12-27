"use client";

import { useState } from "react";
import { useEditor, useValue } from "@draw-editor/core";
import {
  Copy,
  LoaderCircle,
  Palette,
  Pencil,
  Save,
  Trash2,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { SLIDE_BACKGROUND_OPTIONS } from "../slides/slide-backgrounds";
import {
  deleteSlide,
  duplicateSlide,
  renameSlide,
  resolveSlideBackground,
  setAllPagesSlideBackground,
  setPageSlideBackground,
  type SlideBackgroundStyle,
} from "../slides/slide-utils";
import { useBrand } from "../brand";
import type { UserMenuProps } from "./components";

/**
 * The whiteboard's previous hardcoded account menu (avatar, user name, save
 * status) plus slide actions, kept as a reference implementation and for hosts
 * that still want the built-in menu. The `UserMenu` slot defaults to `null`;
 * opt back into this menu with:
 *
 * ```tsx
 * <Whiteboard components={{ UserMenu: DefaultUserMenu }} />
 * ```
 */
export function DefaultUserMenu({ portalContainer }: UserMenuProps) {
  const { icon: Icon } = useBrand();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        title="Menu"
        aria-label="Open menu"
        className="flex size-9 items-center justify-center rounded-full bg-white/90 text-neutral-700 shadow-sm ring-1 ring-black/5 backdrop-blur transition-colors outline-none hover:bg-white hover:text-neutral-900 focus-visible:ring-2 focus-visible:ring-neutral-400 data-popup-open:bg-white data-popup-open:text-neutral-900 @min-[1024px]:size-10"
      >
        <span className="flex size-8 items-center justify-center overflow-hidden rounded-full bg-neutral-100 ring-1 ring-black/5 @min-[1024px]:size-9">
          {Icon ? <Icon /> : null}
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        container={portalContainer}
        align="end"
        side="bottom"
        sideOffset={10}
        className="w-60 rounded-2xl p-1.5 shadow-xl ring-black/10 @min-[640px]:w-64"
      >
        <div className="flex items-center gap-2.5 px-1.5 py-2">
          <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-neutral-100 ring-1 ring-black/5">
            {Icon ? <Icon /> : null}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold leading-tight text-neutral-900">
              ML Smart Academy
            </p>
            <p className="mt-0.5 truncate text-[11px] leading-tight text-neutral-500">
              All changes saved locally
            </p>
          </div>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
