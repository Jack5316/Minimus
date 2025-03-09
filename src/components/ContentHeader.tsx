import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { formatDistanceToNow } from "date-fns";

interface ContentHeaderProps {
  title: string;
  creatorName: string;
  timePosted: Date;
  // Optional props for creation-specific content
  modelName?: string;
  modelSlug?: string;
  // Optional className for custom styling
  className?: string;
}

export function ContentHeader({
  title,
  creatorName,
  timePosted,
  modelName,
  modelSlug,
  className,
}: ContentHeaderProps) {
  const creatorInitials = creatorName.slice(0, 2).toUpperCase();

  return (
    <div className={`mb-8 ${className || ""}`}>
      <div className="gap-4 mb-4">
        <h1 className="text-4xl font-bold">{title}</h1>
      </div>
      <div className="flex items-center gap-4 mb-4">
        <Avatar>
          <AvatarFallback>{creatorInitials}</AvatarFallback>
        </Avatar>
        <div>
          <div className="flex items-center gap-2">
            <span className="font-medium">by {creatorName}</span>
            <span className="text-muted-foreground">·</span>
            <span className="text-muted-foreground">
              {formatDistanceToNow(timePosted, { addSuffix: true })}
            </span>
          </div>
          {modelName && modelSlug && (
            <p className="text-sm text-muted-foreground">
              Created with{" "}
              <a href={`/models/${modelSlug}`} className="hover:underline">
                {modelName}
              </a>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
