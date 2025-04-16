"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { formatDistanceToNow } from "date-fns";

import { getUserCookieData } from "@/actions/user/cookie/getUserCookieData";
import { addCreationComment } from "@/actions/creations/[creationSlug]/addCreationComment";
import { addModelComment } from "@/actions/models/[modelSlug]/addModelComment";

// Generic comment interface that works for both model and creation comments
interface Comment {
  id: number;
  content: string;
  user: {
    username: string;
    avatarEmoji?: string | null;
    avatarColor?: string | null;
  };
  createdAt: Date;
}

interface ContentCommentsProps {
  comments: Comment[];
  contentId: number;
  contentType: "model" | "creation";
}

// Define User interface without extending MinimisUser
interface User {
  userID: number;
  username: string;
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
  const [showCommentForm, setShowCommentForm] = useState(false);

  useEffect(() => {
    fetchUser();
  }, []);

  //get the user data from cookies and set it to the currentUser state
  const fetchUser = async () => {
    try {
      const userData = await getUserCookieData();
      if (userData) {
        const currentUser: User = {
          userID: parseInt(userData.userID.toString(), 10),
          username: userData.username,
          userRole: userData.userRole,
          isBanned: userData.isBanned,
          isModerator: userData.isModerator,
          avatarEmoji: userData.avatarEmoji || null,
          avatarColor: userData.avatarColor || null,
        };

        setCurrentUser(currentUser);
      }
    } catch (error) {
      console.error("Failed to fetch user:", error);
      setCurrentUser(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || isSubmitting) return;

    setIsSubmitting(true);

    try {

      //check if user is logged in
      if (!currentUser) {
        window.location.href = '/login';
        return;
      }

      const isModel = contentType === "model" ? "model" : "creation";
      let success;
      if (isModel === "model") {
        success = await addModelComment(newComment, contentId, currentUser.userID);

        if (success) {
          const newCommentObj: Comment = {
            id: success.commentID,
            content: newComment,
            user: currentUser as MinimisUser,
            createdAt: new Date(),
          }
  
          setComments([newCommentObj, ...comments]);
          setNewComment("");
        }

      }
      else {
        success = await addCreationComment(newComment, contentId, currentUser.userID);

        if (success) {
          const newCommentObj: Comment = {
            id: success.creationCommentID,
            content: newComment,
            user: currentUser as MinimisUser,
            createdAt: new Date(),
          }
  
          setComments([newCommentObj, ...comments]);
          setNewComment("");
        }
      }

    } catch (error) {
      console.error("Failed to submit comment:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderAvatar = (user: Comment['user']) => {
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
      <div className="text-sm text-muted-foreground">
        {currentUser ? '' : 'You need to be logged in to comment'}
        {!showCommentForm && (
          <Button
            onClick={() => {
              if (currentUser) {
                setShowCommentForm(true);
              } else {
                window.location.href = '/login';
              }
            }}
            variant="outline"
          >
            {currentUser ? 'Add Comment' : 'Login to Comment'}
          </Button>
        )}
      </div>

      <div className="flex justify-between items-center">

      </div>

      {currentUser && showCommentForm && (
        <form onSubmit={handleSubmit} className="space-y-4">
          <Textarea
            placeholder="Add a comment..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            className="min-h-[100px]"
          />
          <div className="flex gap-2 justify-end">
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setShowCommentForm(false);
                setNewComment("");
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || !newComment.trim()}
            >
              {isSubmitting ? "Posting..." : "Post Comment"}
            </Button>
          </div>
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
