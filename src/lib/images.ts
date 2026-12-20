// Responsive image helpers. scripts/optimize-images.mjs writes the resized files and the
// manifest; these turn a manifest entry into <picture> sources.

export interface ImageInfo {
  /** Size of the fallback JPEG; also gives the aspect ratio for width/height. */
  width: number;
  height: number;
  /** Widths the AVIF and WebP copies exist at. */
  widths: readonly number[];
}

export type ImageManifest = Readonly<Record<string, ImageInfo>>;

export interface PictureSources {
  avif: string;
  webp: string;
  fallback: string;
  width: number;
  height: number;
}

/** "/images/a.jpg" -> "/images/a-480.avif 480w, /images/a-960.avif 960w". */
export function buildSrcSet(src: string, widths: readonly number[], ext: string): string {
  const stem = src.replace(/\.[^./]+$/, "");
  return widths.map((w) => `${stem}-${w}.${ext} ${w}w`).join(", ");
}

/** Sources for a picture, or null when the image has no generated copies. */
export function pictureSources(src: string, manifest: ImageManifest): PictureSources | null {
  const info = manifest[src];
  if (!info || info.widths.length === 0) return null;
  return {
    avif: buildSrcSet(src, info.widths, "avif"),
    webp: buildSrcSet(src, info.widths, "webp"),
    fallback: src,
    width: info.width,
    height: info.height,
  };
}
