import { ArrowRight } from "lucide-react";
import Image from "next/image";

interface GalleryCardProps {
  id: number;
  title: string;
  summary: string;
  slug?: string;
  url?: string;
  image: string;
  type?: 'model' | 'creation'; // Add type to handle correct URL formation
}

const GalleryCard = ({ id, title, summary, slug, url, image, type = 'creation' }: GalleryCardProps) => {
  // Use url prop if provided, otherwise fall back to slug with correct path
  // Make sure we don't duplicate path prefixes
  const href = url || (slug ? (
    // Check if slug already starts with a path prefix
    slug.startsWith('/') ? slug : `/${type === 'model' ? 'models' : 'creations'}/${slug.replace(/^\/?(models|creations)\//, '')}`
  ) : `/creations/${id}`);
  
  // Debug URL construction - this will help identify any issues
  console.log(`GalleryCard URL formation for ${title}: type=${type}, url=${url}, slug=${slug}, final href=${href}`);
  
  return (
    <a
      href={href}
      className="group flex flex-col justify-between"
    >
      <div>
        <div className="flex aspect-[3/2] overflow-clip rounded-xl">
          <div className="flex-1">
            <div className="relative h-full w-full origin-bottom transition duration-300 group-hover:scale-105">
              <Image
                src={image}
                alt={title}
                fill
                className="object-cover object-center"
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              />
            </div>
          </div>
        </div>
      </div>
      <div className="mb-2 line-clamp-3 break-words pt-4 text-lg font-medium md:mb-3 md:pt-4 md:text-xl lg:pt-4 lg:text-2xl">
        {title}
      </div>
      <div className="mb-8 line-clamp-2 text-sm text-muted-foreground md:mb-12 md:text-base lg:mb-9">
        {summary}
      </div>
      <div className="flex items-center text-sm">
        Read more{" "}
        <ArrowRight className="ml-2 size-5 transition-transform group-hover:translate-x-1" />
      </div>
    </a>
  );
};

export { GalleryCard };
