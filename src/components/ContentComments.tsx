"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { formatDistanceToNow } from "date-fns";
import { MinimisUser } from "@prisma/client";

// Generic comment interface that works for both model and creation comments
interface Comment {
  id: number;
  content: string;
  user: MinimisUser;
  createdAt: Date;
}

interface ContentCommentsProps {
  comments: Comment[];
  contentId: number;
  contentType: "model" | "creation";
}

interface User {
  userID: number;
  username: string;
  userRole: string;
  isBanned: boolean;
  isModerator: boolean;
  avatarEmoji?: string | null;
  avatarColor?: string | null;
}

export function ContentComments({
  comments: initialComments = [],
  contentId,
  contentType
}: ContentCommentsProps) {
  const [comments, setComments] = useState<Comment[]>(initialComments);
  const [newComment, setNewComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  useEffect(() => {
    fetchUser();
  }, []);

  const fetchUser = async () => {
    try {
      const response = await fetch("/api/user/me");
      if (response.ok) {
        const userData = await response.json();
        setCurrentUser(userData);
      }
    } catch (error) {
      console.error("Failed to fetch user:", error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || isSubmitting) return;

    setIsSubmitting(true);

    try {
      // Use different endpoints based on content type
      const endpoint = contentType === "model"
        ? "/api/comments/model"
        : "/api/comments/creation";

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          content: newComment,
          contentId: contentId,
        }),
      });

      if (response.ok) {
        const data = await response.json();

        // Create a new comment object with the current user
        const newCommentObj: Comment = {
          id: data.comment.commentID || data.comment.creationCommentID,
          content: data.comment.commentContent || data.comment.creationCommentContent,
          user: currentUser as MinimisUser,
          createdAt: new Date(),
        };

        setComments([newCommentObj, ...comments]);
        setNewComment("");
      }
    } catch (error) {
      console.error("Failed to submit comment:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderAvatar = (user: MinimisUser) => {
    if (user.avatarEmoji && user.avatarColor) {
      return (
        <div
          className="rounded-full p-1 flex items-center justify-center"
          style={{ backgroundColor: user.avatarColor, width: '2rem', height: '2rem' }}
        >
          <span className="text-sm">{user.avatarEmoji}</span>
        </div>
      );
    }

    return (
      <Avatar className="h-8 w-8">
        <AvatarFallback>
          {user.username.charAt(0).toUpperCase()}
        </AvatarFallback>
      </Avatar>
    );
  };

  return (
    <div className="space-y-6">
      {currentUser && (
        <form onSubmit={handleSubmit} className="space-y-4">
          <Textarea
            placeholder="Add a comment..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            className="min-h-[100px]"
          />
          <Button
            type="submit"
            disabled={isSubmitting || !newComment.trim()}
          >
            {isSubmitting ? "Posting..." : "Post Comment"}
          </Button>
        </form>
      )}

      <div className="space-y-6">
        {comments.length > 0 ? (
          comments.map((comment) => (
            <div key={comment.id} className="border-b pb-4">
              <div className="flex items-center gap-2 mb-2">
                {renderAvatar(comment.user)}
                <div>
                  <div className="font-medium">{comment.user.username}</div>
                  <div className="text-xs text-muted-foreground">
                    {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
                  </div>
                </div>
              </div>
              <p className="mt-2">{comment.content}</p>
            </div>
          ))
        ) : (
          <p className="text-center text-muted-foreground py-4">
            No comments yet. Be the first to comment!
          </p>
        )}
      </div>
    </div>
  );
}
