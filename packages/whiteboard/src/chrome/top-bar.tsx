"use client";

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
 * Top-right corner. Renders the overridable `UserMenu` slot (default `null`,
 * so nothing shows until the host supplies its own account menu). When a menu
 * is provided it is positioned here and given the chrome portal container.
 */
export function TopRightMenu({
  portalContainer,
}: {
  portalContainer?: HTMLElement | null;
}) {
  const { UserMenu } = useWhiteboardComponents();
  if (!UserMenu) return null;

  return (
    <div className="pointer-events-auto absolute right-3 top-3 z-10 @min-[1024px]:right-4 @min-[1024px]:top-4">
      <UserMenu portalContainer={portalContainer} />
    </div>
  );
}
