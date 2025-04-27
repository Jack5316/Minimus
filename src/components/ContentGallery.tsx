"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";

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

  const [api, setApi] = useState<CarouselApi>();
  // Track current slide index but remove 'current' as it's not used in the component
  const [, setCurrent] = useState(0);

  useEffect(() => {
    if (!api) {
      return;
    }

    const onSelect = () => {
      setCurrent(api.selectedScrollSnap());
    };

    api.on("select", onSelect);
    return () => {
      api.off("select", onSelect);
    };
  }, [api]);

  return (
    <div className={cn("relative mb-8", className)}>
      <Carousel setApi={setApi} className="w-full">
        <CarouselContent>
          {displayImages.map((image, index) => (
            <CarouselItem key={image.id || index} className="overflow-hidden">
              <div className="relative aspect-video w-full overflow-hidden rounded-lg">
                <Image
                  src={image.url}
                  alt={image.alt || `Image ${index + 1}`}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                />
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>

        {displayImages.length > 1 && (
          <>
            <CarouselPrevious className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-background/80 backdrop-blur-sm" />
            <CarouselNext className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-background/80 backdrop-blur-sm" />
          </>
        )}
      </Carousel>
    </div>
  );
}
