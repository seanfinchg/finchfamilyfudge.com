// src/components/ProductImage.tsx
// <picture> with AVIF and WebP at several widths and a resized JPEG fallback. width/height
// come from the manifest so the browser reserves space before the image loads.
import type React from "react";
import { imageManifest } from "../data/image-manifest";
import { pictureSources } from "../lib/images";

interface ProductImageProps {
  src: string;
  alt: string;
  /** How wide the image renders, for the browser to pick a file. */
  sizes: string;
  className?: string;
  /** The largest image above the fold: load it first instead of lazily. */
  priority?: boolean;
}

const ProductImage: React.FC<ProductImageProps> = ({
  src,
  alt,
  sizes,
  className,
  priority = false,
}) => {
  const sources = pictureSources(src, imageManifest);
  const loading = priority ? "eager" : "lazy";
  const fetchPriority = priority ? "high" : "auto";

  if (!sources) {
    return (
      <img
        src={src}
        alt={alt}
        className={className}
        loading={loading}
        fetchPriority={fetchPriority}
      />
    );
  }

  return (
    <picture className="contents">
      <source type="image/avif" srcSet={sources.avif} sizes={sizes} />
      <source type="image/webp" srcSet={sources.webp} sizes={sizes} />
      <img
        src={sources.fallback}
        alt={alt}
        width={sources.width}
        height={sources.height}
        className={className}
        loading={loading}
        fetchPriority={fetchPriority}
        decoding="async"
      />
    </picture>
  );
};

export default ProductImage;
