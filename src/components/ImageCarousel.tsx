import { type FC } from 'react';

interface ImageCarouselProps {
  // Add props if needed
}

export const ImageCarousel: FC<ImageCarouselProps> = () => {
  return (
    <div className="my-8">
      <div className="aspect-video w-full rounded-lg border bg-muted">
        <div className="flex h-full items-center justify-center">
          Image Carousel Placeholder
        </div>
      </div>
    </div>
  );
};
