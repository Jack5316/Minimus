"use client";

import { Button } from "@/components/ui/button";
import {
  Download,
  MessageSquare,
  Share2,
  ThumbsDown,
  ThumbsUp,
  Github,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface ContentEngagementProps {
  upvotes: number;
  downvotes: number;
  commentsCount: number;
  onLike: () => void;
  onDislike?: () => void;
  onShare: () => void;
  // Optional props for different content types
  downloadsCount?: number;
  onDownload?: () => void;
  repoLink?: string;
  onRepository?: () => void;
  userVote?: "up" | "down" | null;
  className?: string;
}

export function ContentEngagement({
  upvotes,
  downvotes,
  commentsCount,
  onLike,
  onDislike,
  onShare,
  downloadsCount,
  onDownload,
  repoLink,
  onRepository,
  userVote = null,
  className,
}: ContentEngagementProps) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-2 py-4 border-y",
        className
      )}
    >
      <Button
        variant={userVote === "up" ? "default" : "ghost"}
        size="sm"
        onClick={onLike}
        className="gap-1.5"
      >
        <ThumbsUp className="h-4 w-4" />
        <span>{upvotes}</span>
      </Button>

      {onDislike && (
        <Button
          variant={userVote === "down" ? "default" : "ghost"}
          size="sm"
          onClick={onDislike}
          className="gap-1.5"
        >
          <ThumbsDown className="h-4 w-4" />
          <span>{downvotes}</span>
        </Button>
      )}

      <Button variant="ghost" size="sm" className="gap-1.5">
        <MessageSquare className="h-4 w-4" />
        <span>{commentsCount}</span>
      </Button>

      <div className="ml-auto flex gap-2">
        <Button variant="ghost" size="sm" onClick={onShare}>
          <Share2 className="h-4 w-4 mr-1.5" />
          Share
        </Button>

        {downloadsCount !== undefined && onDownload && (
          <Button variant="ghost" size="sm" onClick={onDownload}>
            <Download className="h-4 w-4 mr-1.5" />
            Download ({downloadsCount})
          </Button>
        )}

        {repoLink && onRepository && (
          <Button variant="ghost" size="sm" onClick={onRepository}>
            <Github className="h-4 w-4 mr-1.5" />
            Repository
          </Button>
        )}
      </div>
    </div>
  );
}
