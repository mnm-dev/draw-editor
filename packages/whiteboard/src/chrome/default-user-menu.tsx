"use client";

import { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { useBrand } from "../brand";
import type { UserMenuProps } from "./components";
import { cn } from "cn";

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
  const [isOpen, setIsOpen] = useState(false);

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger
        title="Menu"
        aria-label="Open menu"
        className={cn("p-1 bg-black/10 rounded-full", isOpen && "bg-white/60")}
      >
        <span className="flex size-5 items-center justify-center overflow-hidden rounded-full bg-neutral-100 ring-1 ring-black/5">
          {Icon ? <Icon /> : null}
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        container={portalContainer}
        align="end"
        side="bottom"
        sideOffset={10}
        className="w-60 bg-white/60"
      >
        <div className="min-w-0 p-2">
          <p className="truncate text-sm font-semibold leading-tight text-neutral-900">
            ML Smart Academy
          </p>
          <p className="mt-0.5 truncate text-[11px] leading-tight text-neutral-500">
            All changes saved locally
          </p>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
