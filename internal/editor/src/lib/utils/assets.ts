import { fetch } from '@draw-editor/utils'

/**
 * Converts a data URL to a file.
 * @param url - The data URL to convert.
 * @param filename - The name of the file.
 * @param mimeType - The MIME type of the file.
 * @returns A promise that resolves to a file.
 * @public */
export async function dataUrlToFile(url: string, filename: string, mimeType: string) {
	const res = await fetch(url)
	const buf = await res.arrayBuffer()
	return new File([buf], filename, { type: mimeType })
}

