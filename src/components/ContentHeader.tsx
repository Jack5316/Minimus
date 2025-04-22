import { Avatar, AvatarFallback} from "@/components/ui/avatar";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";
import { useEffect, useState } from "react";

import { getUserCookieData } from "@/actions/user/cookie/getUserCookieData";
import { deleteCreation } from "@/actions/creations/[creationSlug]/deleteCreation";
import { deleteModel } from "@/actions/models/[modelSlug]/deleteModel";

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

interface ContentHeaderProps {
  title: string;
  creatorName: string;
  timePosted: Date;
  contentId: number;
  // Optional props for creation-specific content
  modelName?: string;
  modelSlug?: string;
  // Optional className for custom styling
  className?: string;
  contentType: "creation" | "model";
  // Required for edit/delete actions (used in parent components)
  itemSlug: string;
  // Creator ID to check if current user is the creator
  creatorId: number;
}

export function ContentHeader({
  title,
  creatorName,
  timePosted,
  contentId,
  modelName,
  modelSlug,
  className,
  contentType,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  itemSlug,
  creatorId,
}: ContentHeaderProps) {
  const creatorInitials = creatorName.slice(0, 2).toUpperCase();
  const [isCreator, setIsCreator] = useState(false);
  const [isModerator, setIsModerator] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  useEffect(() => {
    const checkIfCreator = async () => {
      try {
        const userData = await getUserCookieData();
        if (userData) {
          // Check if the current user is the creator
          setIsCreator(parseInt(userData.userID) === creatorId);
          setIsModerator(userData.isModerator);
        }
        
      } catch (error) {
        console.error("Failed to fetch user:", error);
      }
    };

    checkIfCreator();
  }, [creatorId]);



  const confirmDeletePost = async () => {

    if (isSubmitting || !(isCreator || isModerator) ) return;

    setIsSubmitting(true);

    try {
      const isModel = contentType === "model";

      let success;
      if (isModel) {
        success = await deleteModel(contentId);
      } else {
        success = await deleteCreation(contentId);
      }

      if (success) {
        // Redirect to the home page or show a success message
        window.location.href = `/${contentType}s`;
      } else {
        // Handle deletion failure (e.g., show an error message)
        throw new Error(`Failed to delete ${contentType}`);
      }

    } catch (error) {
      console.error("Failed to delete:", error);
    } finally {
      setDeleteDialogOpen(false);
      setIsSubmitting(false);
    }
  };


  return (
    <div className={`mb-8 ${className || ""}`}>
      <div className="gap-4 mb-4">
        <h1 className="text-4xl font-bold">{title}</h1>
      </div>
      <div className="flex flex-wrap items-center mb-4">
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
      </div>

      {/* Delete confirmation dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. The {contentType} will be permanently deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isSubmitting}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDeletePost}
              disabled={isSubmitting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isSubmitting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}