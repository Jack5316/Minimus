"use client";

import { useState, useEffect } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { formatDistanceToNow } from "date-fns";
import { ThumbsUpIcon, ThumbsDownIcon, MoreHorizontal } from "lucide-react";
import type { ModelCreationComments, MinimisUser } from "@prisma/client";

interface Comment extends ModelCreationComments {
  user: MinimisUser;
  createdAt: Date;
}

interface CreationCommentsProps {
  comments: Comment[];
  creationId: number;
}

interface User {
  userID: number;
  username: string;
  userRole: string;
  isBanned: boolean;
  isModerator: boolean;
}

export function CreationComments({ comments: initialComments, creationId }: CreationCommentsProps) {
  const [comments, setComments] = useState<Comment[]>(initialComments);
  const [newComment, setNewComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  // Fetch current user on mount
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await fetch("/api/user");
        const data = await response.json();
        if (response.ok && data.user) {
          setUser(data.user);
        }
      } catch (error) {
        console.error("Error fetching user:", error);
      }
    };

    fetchUser();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || isSubmitting || !user?.userID) return;

    setIsSubmitting(true);
    try {
      const response = await fetch(`/api/creations/${creationId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: newComment }),
      });

      if (!response.ok) {
        throw new Error("Failed to submit comment");
      }

      const newCommentData = await response.json();
      setComments(prev => [...prev, newCommentData]);
      setNewComment("");
    } catch (error) {
      console.error("Failed to submit comment:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold">Comments</h2>
        <p className="text-muted-foreground">
          Share your thoughts about this creation.
        </p>
      </div>

      {/* Comments List */}
      <div className="space-y-6">
        {comments.map((comment) => (
          <div key={comment.creationCommentID} className="flex items-start gap-4">
            <Avatar className="h-10 w-10 border">
              <AvatarFallback>{comment.user.username.slice(0, 2).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div className="flex-1 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="font-medium">{comment.user.username}</div>
                  <span className="text-muted-foreground">•</span>
                  <div className="text-xs text-muted-foreground">
                    {comment.createdAt && formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="icon">
                    <ThumbsUpIcon className="h-4 w-4" />
                    <span className="sr-only">Like</span>
                  </Button>
                  <Button variant="ghost" size="icon">
                    <ThumbsDownIcon className="h-4 w-4" />
                    <span className="sr-only">Dislike</span>
                  </Button>
                  <Button variant="ghost" size="icon">
                    <MoreHorizontal className="h-4 w-4" />
                    <span className="sr-only">More</span>
                  </Button>
                </div>
              </div>
              <p className="text-muted-foreground">
                {comment.creationCommentContent}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Comment Form */}
      {user ? (
        <div className="space-y-4">
          <h3 className="text-2xl font-bold">Leave a Comment</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Textarea
                placeholder="Share your thoughts..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                className="min-h-[120px]"
              />
            </div>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Submitting..." : "Submit Comment"}
            </Button>
          </form>
        </div>
      ) : (
        <div className="rounded-lg border p-4 text-center">
          <p className="text-muted-foreground">
            Please <a href="/login" className="font-medium underline">log in</a> to leave a comment.
          </p>
        </div>
      )}
    </div>
  );
}
