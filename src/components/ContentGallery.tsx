"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { BlobImage } from "./BlobImage";

interface Image {
  id: number;
  url: string;
  alt?: string;
}

interface ContentGalleryProps {
  images?: Image[];
  defaultImage?: string;
  altText?: string;
  className?: string;
}

export function ContentGallery({
  images,
  defaultImage = "https://placehold.co/1200x800/333/FFF?text=Content+Image",
  altText = "Content image",
  className,
}: ContentGalleryProps) {
  // If no images provided, create a default one
  const displayImages = images && images.length > 0
    ? images
    : [{ id: 1, url: defaultImage, alt: altText }];

  const [currentIndex, setCurrentIndex] = useState(0);

  const goToPrevious = () => {
    const isFirstImage = currentIndex === 0;
    const newIndex = isFirstImage ? displayImages.length - 1 : currentIndex - 1;
    setCurrentIndex(newIndex);
  };

  const goToNext = () => {
    const isLastImage = currentIndex === displayImages.length - 1;
    const newIndex = isLastImage ? 0 : currentIndex + 1;
    setCurrentIndex(newIndex);
  };

  return (
    <div className={cn("relative mb-8", className)}>
      <div className="relative aspect-video w-full overflow-hidden rounded-lg">
        <BlobImage
          src={displayImages[currentIndex].url}
          alt={displayImages[currentIndex].alt || `Image ${currentIndex + 1}`}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          fallbackSrc="/placeholder-image.png"
        />
      </div>

      {displayImages.length > 1 && (
        <>
          <Button
            variant="ghost"
            size="icon"
            className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-background/80 backdrop-blur-sm"
            onClick={goToPrevious}
          >
            <ChevronLeft className="h-6 w-6" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-background/80 backdrop-blur-sm"
            onClick={goToNext}
          >
            <ChevronRight className="h-6 w-6" />
          </Button>
        </>
      )}
    </div>
  );
}
