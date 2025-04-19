"use client";

import { BlobImage } from "@/components/BlobImage";
import { ImageProps } from "next/image";

interface SasImageProps extends Omit<ImageProps, "src"> {
  src: string;
  fallbackSrc?: string;
}

/**
 * SasImage is now a wrapper around BlobImage for backward compatibility
 * This component is deprecated and will be removed in a future version
 * Use BlobImage directly instead
 */
export function SasImage({ src, fallbackSrc = "/placeholder-image.png", alt, ...props }: SasImageProps) {
  return (
    <BlobImage
      src={src}
      fallbackSrc={fallbackSrc}
      alt={alt || ""}
      {...props}
    />
  );
}
