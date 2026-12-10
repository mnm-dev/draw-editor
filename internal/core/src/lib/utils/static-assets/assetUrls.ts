import { RecursivePartial } from '@draw-editor/editor'
import { useMemo } from 'react'

/** @public */
export interface TLEditorAssetUrls {
	fonts?: {
		tldraw_mono?: string
		tldraw_mono_italic?: string
		tldraw_mono_bold?: string
		tldraw_mono_italic_bold?: string
		tldraw_serif?: string
		tldraw_serif_italic?: string
		tldraw_serif_bold?: string
		tldraw_serif_italic_bold?: string
		tldraw_sans?: string
		tldraw_sans_italic?: string
		tldraw_sans_bold?: string
		tldraw_sans_italic_bold?: string
		tldraw_draw?: string
		tldraw_draw_italic?: string
		tldraw_draw_bold?: string
		tldraw_draw_italic_bold?: string
		[key: string]: string | undefined
	}
}

/** @public */
export let defaultEditorAssetUrls: TLEditorAssetUrls = {
	fonts: {
		tldraw_mono: new URL('./fonts/IBMPlexMono-Medium.woff2', import.meta.url).href,
		tldraw_mono_italic: new URL('./fonts/IBMPlexMono-MediumItalic.woff2', import.meta.url).href,
		tldraw_mono_bold: new URL('./fonts/IBMPlexMono-Bold.woff2', import.meta.url).href,
		tldraw_mono_italic_bold: new URL('./fonts/IBMPlexMono-BoldItalic.woff2', import.meta.url).href,
		tldraw_serif: new URL('./fonts/IBMPlexSerif-Medium.woff2', import.meta.url).href,
		tldraw_serif_italic: new URL('./fonts/IBMPlexSerif-MediumItalic.woff2', import.meta.url).href,
		tldraw_serif_bold: new URL('./fonts/IBMPlexSerif-Bold.woff2', import.meta.url).href,
		tldraw_serif_italic_bold: new URL('./fonts/IBMPlexSerif-BoldItalic.woff2', import.meta.url).href,
		tldraw_sans: new URL('./fonts/IBMPlexSans-Medium.woff2', import.meta.url).href,
		tldraw_sans_italic: new URL('./fonts/IBMPlexSans-MediumItalic.woff2', import.meta.url).href,
		tldraw_sans_bold: new URL('./fonts/IBMPlexSans-Bold.woff2', import.meta.url).href,
		tldraw_sans_italic_bold: new URL('./fonts/IBMPlexSans-BoldItalic.woff2', import.meta.url).href,
		tldraw_draw: new URL('./fonts/Shantell_Sans-Informal_Regular.woff2', import.meta.url).href,
		tldraw_draw_italic: new URL('./fonts/Shantell_Sans-Informal_Regular_Italic.woff2', import.meta.url).href,
		tldraw_draw_bold: new URL('./fonts/Shantell_Sans-Informal_Bold.woff2', import.meta.url).href,
		tldraw_draw_italic_bold: new URL('./fonts/Shantell_Sans-Informal_Bold_Italic.woff2', import.meta.url).href,
	  },
  }

/** @internal */
export function setDefaultEditorAssetUrls(assetUrls: TLEditorAssetUrls) {
	defaultEditorAssetUrls = assetUrls
}

/** @internal */
export function useDefaultEditorAssetsWithOverrides(
	overrides?: RecursivePartial<TLEditorAssetUrls>
): TLEditorAssetUrls {
	return useMemo(() => {
		if (!overrides) return defaultEditorAssetUrls

		return {
			fonts: { ...defaultEditorAssetUrls.fonts, ...overrides?.fonts },
		}
	}, [overrides])
}
