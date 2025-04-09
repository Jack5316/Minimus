"use client";

import { Button } from "@/components/ui/button";
import {
  Download,
  MessageSquare,
  Share2,
  ThumbsDown,
  ThumbsUp,
  Check,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";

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
  modelPageUrl?: string;
  onExternalDownload?: () => void;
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
  userVote = null,
  className,
}: ContentEngagementProps) {
  const [isCopied, setIsCopied] = useState(false);

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000); // Reset after 2 seconds
      onShare();
    } catch (err) {
      console.error('Failed to copy URL:', err);
    }
  };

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

      {downloadsCount !== undefined && onDownload && (
          <Button variant="ghost" size="sm" onClick={onDownload}>
            <Download className="h-4 w-4" />
            <span>{downloadsCount}</span>
          </Button>
        )}

      <div className="ml-auto flex gap-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleShare}
          className="gap-1.5"
        >
          {isCopied ? (
            <>
              <Check className="h-4 w-4" />
              URL Copied!
            </>
          ) : (
            <>
              <Share2 className="h-4 w-4" />
              Share
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
