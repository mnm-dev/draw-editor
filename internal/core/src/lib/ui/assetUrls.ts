import {
  RecursivePartial,
} from "@draw-editor/editor";
import { useMemo } from "react";
import { DEFAULT_EMBED_DEFINITIONS } from "../defaultEmbedDefinitions";
import {
  TLEditorAssetUrls,
  defaultEditorAssetUrls,
} from "../utils/static-assets/assetUrls";
import { TLUiIconType, iconTypes } from "./icon-types";
import { localEmbedIcons } from "./assets/embed-icons";
import { getIconUrl } from "./assets/icon";

/** @public */
export interface TLUiAssetUrls extends TLEditorAssetUrls {
  icons: Record<TLUiIconType | Exclude<string, TLUiIconType>, string>;
  embedIcons: Partial<
    Record<(typeof DEFAULT_EMBED_DEFINITIONS)[number]["type"], string>
  >;
}

/** @public */
export type TLUiAssetUrlOverrides = RecursivePartial<TLUiAssetUrls>;

export let defaultUiAssetUrls: TLUiAssetUrls = {
  ...defaultEditorAssetUrls,
  icons: Object.fromEntries(
    iconTypes.map((name) => [
      name,
      getIconUrl(name),
    ]),
  ) as Record<TLUiIconType, string>,
  embedIcons: Object.fromEntries(
    DEFAULT_EMBED_DEFINITIONS.map((def) => {
      const icon = localEmbedIcons[def.type];
      return [def.type, typeof icon === "string" ? icon : icon.src];
    }),
  ) as Record<(typeof DEFAULT_EMBED_DEFINITIONS)[number]["type"], string>,
};

/** @internal */
export function setDefaultUiAssetUrls(urls: TLUiAssetUrls) {
  defaultUiAssetUrls = urls;
}

/** @internal */
export function useDefaultUiAssetUrlsWithOverrides(
  overrides?: TLUiAssetUrlOverrides,
): TLUiAssetUrls {
  return useMemo(() => {
    if (!overrides) return defaultUiAssetUrls;

    return {
      fonts: Object.assign(
        { ...defaultUiAssetUrls.fonts },
        { ...overrides?.fonts },
      ),
      icons: Object.assign(
        { ...defaultUiAssetUrls.icons },
        { ...overrides?.icons },
      ),
      embedIcons: Object.assign(
        { ...defaultUiAssetUrls.embedIcons },
        { ...overrides?.embedIcons },
      ),
    };
  }, [overrides]);
}
