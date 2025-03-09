import { type FC } from 'react';
import { Button } from "@/components/ui/button";
import { Heart, MessageCircle, Download, Share2 } from "lucide-react";

interface CreationEngagementProps {
  upvotes: number;
  downvotes: number;
  commentsCount: number;
  downloadsCount: number;
  onLike?: () => void;
  onShare?: () => void;
  onDownload?: () => void;
}

export const CreationEngagement: FC<CreationEngagementProps> = ({
  upvotes,
  downvotes,
  commentsCount,
  downloadsCount,
  onLike,
  onShare,
  onDownload,
}) => {
  return (
    <div className="my-6 flex items-center justify-between border-y py-4">
      <div className="flex items-center gap-6">
        <Button variant="ghost" size="sm" className="flex items-center gap-2" onClick={onLike}>
          <Heart className="h-5 w-5" />
          <span>{upvotes}</span>
        </Button>
        <Button variant="ghost" size="sm" className="flex items-center gap-2" onClick={() => {}}>
          <MessageCircle className="h-5 w-5" />
          <span>{commentsCount}</span>
        </Button>
        <Button variant="ghost" size="sm" className="flex items-center gap-2" onClick={onDownload}>
          <Download className="h-5 w-5" />
          <span>{downloadsCount}</span>
        </Button>
      </div>
      <Button variant="ghost" size="sm" className="flex items-center gap-2" onClick={onShare}>
        <Share2 className="h-5 w-5" />
        <span>Share</span>
      </Button>
    </div>
  );
};
