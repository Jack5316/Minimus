import { type FC } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';

interface CreationHeaderProps {
  title: string;
  modelName: string;
  modelSlug: string;
  creatorName: string;
  creatorAvatar?: string;
  timePosted: Date;
}

export const CreationHeader: FC<CreationHeaderProps> = ({
  title,
  modelName,
  modelSlug,
  creatorName,
  creatorAvatar = "https://github.com/shadcn.png", // default avatar
  timePosted
}) => {
  return (
    <div>
      <div className="mb-8">
        <h1 className="mb-2 max-w-3xl text-4xl font-bold md:text-7xl">
          {title}
        </h1>
        <p className="text-muted-foreground italic">
          powered by <Link href={`/models/${modelSlug}`} className="hover:underline">{modelName}</Link>
        </p>
      </div>

      <div className="flex items-center gap-3 text-sm md:text-base">
        <Avatar className="h-8 w-8 border">
          <AvatarFallback>{creatorName.slice(0, 2).toUpperCase()}</AvatarFallback>
        </Avatar>
        <div className="flex items-center gap-2">
          <p className="font-medium">
            by {creatorName}
          </p>
          <span className="text-muted-foreground">•</span>
          <time dateTime={timePosted.toISOString()} className="text-muted-foreground">
            {formatDistanceToNow(timePosted, { addSuffix: true })}
          </time>
        </div>
      </div>
    </div>
  );
};
