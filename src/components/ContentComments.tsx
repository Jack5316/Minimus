"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { formatDistanceToNow } from "date-fns";
import { MoreHorizontal } from "lucide-react";
import { ReportButton } from "@/components/ReportButton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

import { getUserCookieData } from "@/actions/user/cookie/getUserCookieData";
import { addCreationComment } from "@/actions/creations/[creationSlug]/addCreationComment";
import { addModelComment } from "@/actions/models/[modelSlug]/addModelComment";

import { editCreationComment } from "@/actions/creations/[creationSlug]/editCreationComment";
import { editModelComment } from "@/actions/models/[modelSlug]/editModelComment";

import { deleteCreationComment } from "@/actions/creations/[creationSlug]/deleteCreationComment";
import { deleteModelComment } from "@/actions/models/[modelSlug]/deleteModelComment";

// Generic comment interface that works for both model and creation comments
interface Comment {
  id: number;
  content: string;
  user: {
    username: string;
    userID?: number; // Add userID to the user object type
    avatarEmoji?: string | null;
    avatarColor?: string | null;
  };
  createdAt: Date;
  userId?: number; // User ID to identify the comment author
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
  const [showCommentForm, setShowCommentForm] = useState(false);
  const [editingCommentId, setEditingCommentId] = useState<number | null>(null);
  const [editedContent, setEditedContent] = useState("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [commentToDelete, setCommentToDelete] = useState<number | null>(null);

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

  // When mapping initial comments to state, ensure userId is set
  useEffect(() => {
    // Map the initial comments to include userId if not already set
    const mappedComments = initialComments.map(comment => {
      // Try to extract user ID from the user object if not explicitly set
      const userId = comment.userId || comment.user.userID;
      return {
        ...comment,
        userId
      };
    });
    setComments(mappedComments);
  }, [initialComments]);


  //handle comment submission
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
            user: currentUser,
            userId: currentUser.userID,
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
            user: currentUser,
            userId: currentUser.userID,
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

  // Helper function to check if the current user is the comment owner
  const isCommentOwner = (comment: Comment) => {
    // If comment doesn't have userId but has a user object, attempt to use that
    const commentUserId = comment.userId || comment.user.userID;
    return currentUser && commentUserId !== undefined && currentUser.userID === commentUserId;
  };

  // Handle edit comment
  const handleEditComment = (commentId: number, content: string) => {
    setEditingCommentId(commentId);
    setEditedContent(content);
  };

  // Handle save edited comment
  const handleUpdateComment = async (commentId: number) => {
    if (!editedContent.trim() || isSubmitting || !currentUser) return;

    setIsSubmitting(true);
    try {
      // Placeholder for server action that will be implemented by backend team
      if (contentType === "model") {
        // updateModelComment will be implemented by backend team
        await editModelComment(commentId, editedContent);
      } else {
        // updateCreationComment will be implemented by backend team
        await editCreationComment(commentId, editedContent);
      }

      // Optimistic update for frontend
      setComments(comments.map(comment =>
        comment.id === commentId
          ? { ...comment, content: editedContent }
          : comment
      ));

      setEditingCommentId(null);
      setEditedContent("");
    } catch (error) {
      console.error("Failed to update comment:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Open delete confirmation dialog
  const openDeleteDialog = (commentId: number) => {
    // Reset any previous state first to ensure clean state
    setIsSubmitting(false);

    // Then set the new comment to delete
    setCommentToDelete(commentId);

    // Finally open the dialog
    setTimeout(() => {
      setDeleteDialogOpen(true);
    }, 0);
  };

  // Handle delete comment (after confirmation)
  const confirmDeleteComment = async () => {
    if (isSubmitting || !currentUser || commentToDelete === null) return;

    setIsSubmitting(true);

    try {
      // Placeholder for server action that will be implemented by backend team
      let success;
      if (contentType === "model") {
        // deleteModelComment will be implemented by backend team
        success = await deleteModelComment(commentToDelete);
      } else {
        // deleteCreationComment will be implemented by backend team
        success = await deleteCreationComment(commentToDelete);
      }

      // Optimistic update for frontend
      if (success) {
        setComments(comments.filter(comment => comment.id !== commentToDelete));
      }


    } catch (error) {
      console.error("Failed to delete comment:", error);
    } finally {
      // Always clean up the state
      setDeleteDialogOpen(false);
      setCommentToDelete(null);
      setIsSubmitting(false);
    }
  };

  // Add an effect to handle cleanup when the dialog closes
  useEffect(() => {
    if (!deleteDialogOpen) {
      // Reset the comment to delete when the dialog is closed
      setCommentToDelete(null);
    }
  }, [deleteDialogOpen]);

  // Cancel editing
  const cancelEdit = () => {
    setEditingCommentId(null);
    setEditedContent("");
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
        {!currentUser && (
          <p className="mb-6">You need to be logged in to comment.</p>
        )}
        {!showCommentForm && (
        <div className="flex justify-center">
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
        </div>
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

      {/* Delete confirmation dialog - using a simplified approach */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. The comment will be permanently deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isSubmitting}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDeleteComment}
              disabled={isSubmitting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isSubmitting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <div className="space-y-6">
        {comments.length > 0 ? (
          comments.map((comment) => {
            return (
              <div key={comment.id} className="border-b pb-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    {renderAvatar(comment.user)}
                    <div>
                      <div className="font-medium">{comment.user.username}</div>
                      <div className="text-xs text-muted-foreground">
                        {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <ReportButton
                      contentType={contentType === "model" ? "modelComment" : "creationComment"}
                      contentId={comment.id}
                      variant="ghost"
                      size="sm"
                    />
                    {(isCommentOwner(comment) || currentUser?.isModerator) && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0 ml-2">
                            <span className="sr-only">Open menu</span>
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleEditComment(comment.id, comment.content)}>
                            Edit comment
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="text-destructive"
                            onClick={() => openDeleteDialog(comment.id)}
                          >
                            Delete comment
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </div>
                </div>
                {editingCommentId === comment.id ? (
                  <div className="space-y-2 mt-2">
                    <Textarea
                      value={editedContent}
                      onChange={(e) => setEditedContent(e.target.value)}
                      className="min-h-[80px]"
                    />
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        onClick={cancelEdit}
                        disabled={isSubmitting}
                      >
                        Cancel
                      </Button>
                      <Button
                        onClick={() => handleUpdateComment(comment.id)}
                        disabled={isSubmitting || !editedContent.trim()}
                      >
                        {isSubmitting ? "Saving..." : "Save"}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <p className="mt-2">{comment.content}</p>
                )}
              </div>
            );
          })
        ) : (
          <p className="text-center text-muted-foreground py-4">
            No comments yet. Be the first to comment!
          </p>
        )}
      </div>
    </div>
  );
}
