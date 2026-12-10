import { TLUiIconType } from '../../icon-types'

const spriteUrl = new URL('./merged.svg', import.meta.url).href

export const getIconUrl = (icon: TLUiIconType) => `${spriteUrl}#${icon}`