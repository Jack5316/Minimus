"use client";

import { useState, useEffect } from "react";
import Image, { ImageProps } from "next/image";

interface BlobImageProps extends Omit<ImageProps, "src"> {
  src: string;
  fallbackSrc?: string;
}

/**
 * Component for displaying images from Azure Blob Storage
 * This component handles the server-side proxy for blob images
 */
export function BlobImage({ 
  src, 
  fallbackSrc = "/placeholder-image.png", 
  alt, 
  ...props 
}: BlobImageProps) {
  const [imageUrl, setImageUrl] = useState<string>(fallbackSrc);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    // Reset state when src changes
    setIsLoading(true);
    setHasError(false);

    // Check if the URL is from Azure Blob Storage
    if (src && (src.includes(".blob.core.windows.net") || src.includes("blob.storage.azure.com"))) {
      // Use our server endpoint to proxy the image
      const serverUrl = `/api/blob/image?url=${encodeURIComponent(src)}`;
      setImageUrl(serverUrl);
    } else if (src) {
      // Not an Azure Blob URL, use as is
      setImageUrl(src);
    } else {
      // No src provided, use fallback
      setImageUrl(fallbackSrc);
    }

    setIsLoading(false);
  }, [src, fallbackSrc]);

  const handleError = () => {
    setHasError(true);
    setImageUrl(fallbackSrc);
  };

  return (
    <>
      {isLoading ? (
        <div className="animate-pulse bg-muted h-full w-full" />
      ) : (
        <Image
          {...props}
          src={imageUrl}
          alt={alt || "Image"}
          onError={handleError}
        />
      )}
    </>
  );
}
