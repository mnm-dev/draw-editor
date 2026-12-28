"use client";

import { useEditor, useValue } from "@draw-editor/core";
import { useBrand } from "../brand";
import { useWhiteboardComponents } from "./components";

export function BrandHeader() {
  const { logo: Logo } = useBrand();
  if (!Logo) return null;

  return (
    <div className="pointer-events-auto absolute left-3 top-3 z-10 @min-[1024px]:left-4 @min-[1024px]:top-4">
      <div className="flex h-9 items-center gap-2 @min-[1024px]:h-10">
        <Logo />
      </div>
    </div>
  );
}

/**
 * Top-right corner. Renders the overridable chrome slots in a row: undo/redo,
 * main-menu button groups, then the user menu. Each slot defaults per
 * `WhiteboardComponents` (`UserMenu` → `null`, the rest → their default
 * components) and is given the chrome portal container where relevant.
 */
export function TopRightMenu({
  portalContainer,
  readOnly = false,
}: {
  portalContainer?: HTMLElement | null;
  readOnly?: boolean;
}) {
  const { UserMenu, MenuGroups, UndoRedo } = useWhiteboardComponents();

  const editor = useEditor();
  const isReadonly = useValue("isReadonly", () => editor.getIsReadonly(), [
    editor,
  ]);
  if (isReadonly) return null;

  return (
    <div className="pointer-events-auto absolute right-6 top-2 z-10 flex items-center gap-2">
      {UndoRedo ? <UndoRedo /> : null}
      {MenuGroups ? <MenuGroups /> : null}
      {UserMenu ? <UserMenu portalContainer={portalContainer} /> : null}
    </div>
  );
}
