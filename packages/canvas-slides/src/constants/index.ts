export const PAGE_BOUNDS = { x: 0, y: 0, w: 1920, h: 1080 };
export const PADDING = 48;

export const MAX_ASSET_SIZE = 4 * 1024 * 1024;

export const MAX_IMAGE_DIMENSION = 2400;

/** Serialized tldraw document; images live in drawing-assets, not here. */
export const MAX_DRAWING_DOCUMENT_BYTES = 2 * 1024 * 1024;

export const ACCEPTED_VIDEOS_MIME_TYPES: readonly string[] = [];
export const ACCEPTED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];
export const PX_PER_CM = 100 as const;
export const PX_PER_MM = 10 as const;
export const TEMP_ARC_FADE_MS = 1500 as const;
