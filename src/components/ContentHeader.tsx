import { Avatar, AvatarFallback} from "@/components/ui/avatar";
import { formatDistanceToNow } from "date-fns";
import { MoreHorizontal } from "lucide-react";
import Link from "next/link";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

interface ContentHeaderProps {
  title: string;
  creatorName: string;
  timePosted: Date;
  // Optional props for creation-specific content
  modelName?: string;
  modelSlug?: string;
  // Optional className for custom styling
  className?: string;
  contentType: "creation" | "model";
  // Required for edit/delete actions
  itemSlug: string;
}

export function ContentHeader({
  title,
  creatorName,
  timePosted,
  modelName,
  modelSlug,
  className,
  contentType,
  itemSlug,
}: ContentHeaderProps) {
  const creatorInitials = creatorName.slice(0, 2).toUpperCase();

  return (
    <div className={`mb-8 ${className || ""}`}>
      <div className="gap-4 mb-4">
        <h1 className="text-4xl font-bold">{title}</h1>
      </div>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-4">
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
                <Link href={`/models/${modelSlug}`} className="hover:underline">
                  {modelName}
                </Link>
              </p>
            )}
          </div>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <span className="sr-only">Open menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem asChild>
              <Link href={`/${contentType}s/${itemSlug}/edit`}>
                Edit my {contentType}
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem className="text-destructive">
              Delete my {contentType}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
