"use client";

import { ReactNode, useState, useEffect } from "react";
import { ContentGallery } from "@/components/ContentGallery";
import { ContentEngagement } from "@/components/ContentEngagement";
import { ContentSidebar } from "@/components/ContentSidebar";
import { RichTextContent } from "@/components/RichTextContent";
import { ContentComments } from "@/components/ContentComments";
import { ReportButton } from "@/components/ReportButton";
import Link from "next/link";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { MoreHorizontal } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { formatDistanceToNow } from "date-fns";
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

// Interface for liked content items
interface LikedContentItem {
  id?: number;
  creationID?: number;
  modelID?: number;
  type?: string;
}

import { likeCreation } from "@/actions/creations/[creationSlug]/likeCreation";
import { dislikeCreation } from "@/actions/creations/[creationSlug]/dislikeCreation";
import { getUserCookieData } from "@/actions/user/cookie/getUserCookieData";
import { deleteCreation } from "@/actions/creations/[creationSlug]/deleteCreation";
import { deleteModel } from "@/actions/models/[modelSlug]/deleteModel";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookOpen, MessageSquare, Sparkles, Scale } from "lucide-react";

import { likeModel } from "@/actions/models/[modelSlug]/likeModel";
import { dislikeModel } from "@/actions/models/[modelSlug]/dislikeModel";

import { useRouter } from "next/navigation";


interface ContentDisplayProps {
  // Content metadata
  id: number;
  title: string;
  summary?: string;
  creatorName: string;
  timePosted: Date;
  itemSlug: string;
  creatorId: number;

  // Content details
  mainContent?: string;
  secondaryContent?: string;

  // Files
  imageUrl?: string;
  images?: { id: number; url: string; alt?: string }[];
  downloadFilePath?: string;

  // Engagement
  upvotes: number;
  downvotes: number;
  commentsCount: number;
  downloadsCount?: number;
  isLiked?: boolean;
  isDisliked?: boolean;

  ethicalUse?: string;

  // Related content
  relatedItems?: ReactNode;

  // Replace commentsSection with initial comments data
  comments?: {
    id: number;
    content: string;
    user: {
      username: string;
    };
    createdAt: Date;
  }[];

  // Type-specific props
  contentType: "model" | "creation";
  modelName?: string;
  modelSlug?: string;
  modelType?: string;
  modelSize?: string;
  modelDifficulty?: string;
  ramRequiredGB?: number;
  spaceRequiredMB?: number;
  operatingSystem?: string;
  repoLink?: string;
  license?: {
    name: string;
    url?: string | null;
  };
  tags?: { id: number; name: string }[];
}

export function ContentDisplay({
  id,
  title,
  summary,
  creatorName,
  timePosted,
  itemSlug,
  creatorId,
  mainContent,
  secondaryContent,
  imageUrl,
  images,
  downloadFilePath,
  upvotes,
  downvotes,
  commentsCount,
  downloadsCount,
  isLiked,
  isDisliked,
  ethicalUse,
  relatedItems,
  comments = [],
  contentType,
  modelName,
  modelSlug,
  modelType,
  modelSize,
  modelDifficulty,
  ramRequiredGB,
  spaceRequiredMB,
  operatingSystem,
  repoLink,
  license,
  tags,
}: ContentDisplayProps) {
  const isModel = contentType === "model";

  // Debug log for downloadFilePath
  useEffect(() => {
    console.log("ContentDisplay debug:", {
      contentType,
      isModel,
      downloadFilePath,
      downloadPathType: typeof downloadFilePath,
      isEmptyString: downloadFilePath === "",
      isUndefined: downloadFilePath === undefined,
      modelName,
      modelSlug
    });
  }, [contentType, isModel, downloadFilePath, modelName, modelSlug]);

  const [userID, setUserID] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter(); // Initialize the router
  const [isLoading, setIsLoading] = useState(true);
  const [isCreator, setIsCreator] = useState(false);
  const [isModerator, setIsModerator] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch user ID from cookie or session
  useEffect(() => {
    const fetchUserID = async () => {
      const userData = await getUserCookieData(); // Using getUserCookieData from server actions
      if (userData) {
        setUserID(userData.userID);
        setIsCreator(parseInt(userData.userID) === creatorId);
        setIsModerator(userData.isModerator);
      }
      setIsLoading(false);
    };

    fetchUserID();
  })

  //initialise variables pertaining to like
  const [liked, setLiked] = useState(isLiked);
  const [currentUpvotes, setCurrentUpvotes] = useState(upvotes);

  //initialise variables pertaining to dislike
  const [disliked, setDisliked] = useState(isDisliked);
  const [currentDownvotes, setCurrentDownvotes] = useState(downvotes);

  // Handle engagement actions
  const handleLike = async () => {
    if (loading) return;
    setLoading(true);

    if (userID === null) {
      router.push("/login"); // Redirect to login page
      return;
    }

    try {
      if (isModel) {

        // Multiple steps to ensure database consistency for model likes
        // 1. First call likeModel
        await likeModel(id, parseInt(userID), !liked);
        const newLikeStatus = !liked;

        // 2. Toggle UI state optimistically
        setLiked(newLikeStatus);
        setCurrentUpvotes((currentUpvotes) => (newLikeStatus ? currentUpvotes + 1 : currentUpvotes - 1));

        // 3. Make a verification call to check if the like was properly recorded
        try {

          // Wait 300ms to ensure DB has time to process
          await new Promise(resolve => setTimeout(resolve, 300));

          // Direct database verification via dedicated call
          const directVerify = await fetch(`/api/user/liked?t=${Date.now()}`, {
            method: 'GET',
            headers: {
              'Cache-Control': 'no-cache',
              'Pragma': 'no-cache'
            }
          });

          if (directVerify.ok) {
            const data = await directVerify.json();

            // Check if model exists in liked items
            const modelLiked = data.creations?.some((item: LikedContentItem) =>
              (item.type === 'model' || item.modelID) &&
              (item.creationID === id || item.id === id || item.modelID === id)
            );


            // If it's supposed to be liked but isn't, retry the like operation
            if (newLikeStatus && !modelLiked) {
              await likeModel(id, parseInt(userID), true);

              // Store in localStorage that we had to do a retry
              window.localStorage.setItem('modelLikeRetried', JSON.stringify({
                modelId: id,
                timestamp: Date.now(),
                liked: true
              }));
            }
          }
        } catch (verifyError) {
          console.error('[handleLike] Verification error:', verifyError);
        }

        // Handle dislike logic if needed
        if (newLikeStatus && disliked) {
          setCurrentDownvotes((currentDownvotes) => (disliked ? currentDownvotes - 1: currentDownvotes));
          const newDislikeStatus = false;
          setDisliked(newDislikeStatus);
          await dislikeModel(id, parseInt(userID), newDislikeStatus);
        }

        // Extra logging and force storage update with more detailed info

        if (typeof window !== 'undefined') {
          const timestamp = Date.now().toString();
          window.localStorage.setItem('modelLikeUpdate', timestamp);

          // Store more detailed information for debugging
          window.localStorage.setItem('lastModelLikeDetails', JSON.stringify({
            modelId: id,
            timestamp: timestamp,
            action: newLikeStatus ? 'like' : 'unlike',
            userId: userID
          }));

          // CRITICAL ADDITION: Directly store model data for the profile page to use
          // This bypasses the database lookup entirely
          if (newLikeStatus) {  // If liking (not unliking)
            const directModelData = {
              id: id,
              creationID: id,
              modelID: id,
              title: title || "Model",
              summary: summary || "No description available",
              slug: itemSlug,
              imageUrl: imageUrl || "/gallery-placeholder.svg",
              type: 'model',
              url: `/models/${itemSlug}`,
              timestamp: timestamp
            };

            // Store in both localStorage and sessionStorage for redundancy
            window.localStorage.setItem('directModelLikeData', JSON.stringify(directModelData));
            sessionStorage.setItem('directModelLikeData', JSON.stringify(directModelData));

            // Also maintain an array of recently liked models
            try {
              let likedModels = JSON.parse(localStorage.getItem('likedModelsCache') || '[]');
              likedModels = Array.isArray(likedModels) ? likedModels : [];

              // Remove any existing entries for this model
              likedModels = likedModels.filter((m: LikedContentItem) => m.id !== id);

              // Add to beginning
              likedModels.unshift(directModelData);

              // Keep only last 10
              likedModels = likedModels.slice(0, 10);

              localStorage.setItem('likedModelsCache', JSON.stringify(likedModels));
            } catch (e) {
              console.error('Error updating likedModelsCache:', e);
            }
          } else {
            // If unliking, mark this model for removal from the cache
            localStorage.setItem('modelToRemove', JSON.stringify({
              id: id,
              timestamp: timestamp
            }));
          }
        }
      } else {
        await likeCreation(id, parseInt(userID), !liked);
        const newLikeStatus = !liked;

        // Toggle the liked state & update current upvote
        setLiked(newLikeStatus);
        setCurrentUpvotes((currentUpvotes) => (newLikeStatus ? currentUpvotes + 1 : currentUpvotes - 1)); // Update the upvote count based on the new liked state

        //only allow the user to like or dislike the creation once
        if (newLikeStatus && disliked) {
          setCurrentDownvotes((currentDownvotes) => (disliked ? currentDownvotes - 1: currentDownvotes));
          const newDislikeStatus = false;
          setDisliked(newDislikeStatus); // If the user liked the creation, set disliked to false
          await dislikeCreation(id, parseInt(userID), newDislikeStatus);
        }
      }

      // Trigger refresh of liked content on profile page
      // This helps ensure the profile page shows updated likes
      try {
        // Use cache-busting to ensure we get fresh data
        await fetch('/api/user/liked', {
          method: 'GET',
          headers: {
            'Cache-Control': 'no-cache',
            'Pragma': 'no-cache'
          }
        });

        // Create and dispatch a custom event that the profile page can listen for
        if (typeof window !== 'undefined') {
          // Create and dispatch a custom event
          const likeUpdateEvent = new CustomEvent('likeUpdate', {
            detail: {
              contentId: id,
              contentType: isModel ? 'model' : 'creation',
              liked: !liked
            }
          });
          console.log(`[handleLike] Dispatching likeUpdate event for ${isModel ? 'model' : 'creation'} ${id}, liked=${!liked}`);
          window.dispatchEvent(likeUpdateEvent);

          // Force a global state change to trigger updates everywhere
          // This is a reliable way to ensure the profile page sees the update
          const timestamp = Date.now().toString();
          window.localStorage.setItem('lastLikeUpdate', timestamp);

          // For model likes specifically, add extra safeguard to ensure profile updates
          if (isModel) {
            console.log(`[handleLike] Model like detected, setting modelLikeUpdate=${timestamp}`);
            window.localStorage.setItem('modelLikeUpdate', timestamp);
            // Store specific model info for debugging and recovery
            window.localStorage.setItem('lastModelLiked', JSON.stringify({
              id: id,
              timestamp: timestamp,
              action: !liked ? 'like' : 'unlike'
            }));
          }

          // Only refresh content if on profile page, but don't reload the page
          if (window.location.pathname.includes('/profile')) {
            console.log("[handleLike] On profile page, will refresh liked content");
            // Send a custom message to force content refresh without page reload
            const refreshEvent = new CustomEvent('forceContentRefresh', {
              detail: { source: 'like', timestamp }
            });
            window.dispatchEvent(refreshEvent);
          }
        }
      } catch (err) {
        console.error("Failed to refresh liked content cache:", err);
      }
    } catch (error) {
      console.error(`Error ${isModel ? 'liking/unliking model' : 'liking/unliking creation'}:`, error);
    } finally {
      setLoading(false);
    }
  }


  const handleDislike = async () => {

    if (loading) return;
    setLoading(true);

    if (userID === null) {
      router.push("/login"); // Redirect to login page
      return;
    }


    if (isModel) {

      try {
        await dislikeModel(id, parseInt(userID), !disliked);
        const newDislikeStatus = !disliked;

        // Toggle the disliked state & update current downvote
        setDisliked(newDislikeStatus); // Toggle the disliked state
        setCurrentDownvotes((currentDownvotes) => (newDislikeStatus ? currentDownvotes + 1 : currentDownvotes - 1)); // Update the upvote count based on the new disliked state

        //only allow the user to like or dislike the model once
        if (newDislikeStatus && liked) {
          setCurrentUpvotes((currentUpvotes) => (liked ? currentUpvotes - 1 : currentUpvotes));
          const newLikeStatus = false;
          setLiked(newLikeStatus); // If the user liked the model, set liked to false
          await likeModel(id, parseInt(userID), newLikeStatus);
        }

        return;

      } catch (error) {
        console.error("Error disliking/undisliking model:", error);
        return;

      } finally {
        setLoading(false);
      }


    } else {

      try {
        await dislikeCreation(id, parseInt(userID), !disliked);
        const newDislikeStatus = !disliked;

        // Toggle the disliked state & update current downvote
        setDisliked(newDislikeStatus); // Toggle the disliked state
        setCurrentDownvotes((currentDownvotes) => (newDislikeStatus ? currentDownvotes + 1 : currentDownvotes - 1)); // Update the upvote count based on the new disliked state

        //only allow the user to like or dislike the creation once
        if (newDislikeStatus && liked) {
          setCurrentUpvotes((currentUpvotes) => (liked ? currentUpvotes - 1 : currentUpvotes));
          const newLikeStatus = false;
          setLiked(newLikeStatus); // If the user liked the creation, set liked to false
          await likeCreation(id, parseInt(userID), newLikeStatus);
        }

        return;

      } catch (error) {
        console.error("Error disliking/undisliking creation:", error);
        return;

      } finally {
        setLoading(false);
      }

    }
  };

  const handleShare = () => {
    console.log(`Share ${contentType} with ID: ${id}`);
  };

  const handleDownload = () => {
    console.log(`Download ${contentType} with ID: ${id}`);
  };

  const handleRepository = () => {
    if (repoLink) {
      window.open(repoLink, "_blank");
    }
  };

  // Open delete confirmation dialog
  const openDeleteDialog = () => {
    // Reset any previous state first to ensure clean state
    setIsSubmitting(false);

    // Finally open the dialog
    setTimeout(() => {
      setDeleteDialogOpen(true);
    }, 0);
  };

  const confirmDeletePost = async () => {
    if (isSubmitting || !(isCreator || isModerator)) return;

    setIsSubmitting(true);

    try {
      let success;
      if (isModel) {
        success = await deleteModel(id);
      } else {
        success = await deleteCreation(id);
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
    <div className="relative mt-12 grid max-w-screen-xl gap-14 lg:mt-14 lg:grid lg:grid-cols-12 lg:gap-6">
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

      {/* Main Content Column */}
      <div className="order-2 lg:order-none lg:col-span-8">
        <div>
          <div className="mb-4">
            <h1 className="text-4xl font-bold">{title}</h1>
          </div>

          <div className="flex flex-wrap items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <Avatar>
                <AvatarFallback>{creatorName.slice(0, 2).toUpperCase()}</AvatarFallback>
              </Avatar>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-medium">by {creatorName}</span>
                  <span className="text-muted-foreground">·</span>
                  <span className="text-muted-foreground">
                    {formatDistanceToNow(timePosted, { addSuffix: true })}
                  </span>
                </div>
                {!isModel && modelName && modelSlug && (
                  <p className="text-sm text-muted-foreground">
                    Created with{" "}
                    <Link href={`/models/${modelSlug}`} className="hover:underline">
                      {modelName}
                    </Link>
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <ReportButton
                contentType={contentType}
                contentId={Number(id)}
                variant="ghost"
                size="sm"
              />
              {!isLoading && (isCreator || isModerator) && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-8 w-8 p-0 ml-2">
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
                    <DropdownMenuItem
                    onClick={() => openDeleteDialog()}
                    className="text-destructive">
                      Delete my {contentType}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          </div>
        </div>
        <ContentGallery
          images={images}
          defaultImage={imageUrl || "/placeholder-image.png"}
          altText={title}
        />

        <ContentEngagement
          upvotes={currentUpvotes}
          downvotes={currentDownvotes}
          commentsCount={commentsCount}
          onLike={handleLike}
          onDislike={handleDislike}
          onShare={handleShare}
          downloadsCount={!isModel ? downloadsCount : undefined}
          onDownload={!isModel ? handleDownload : undefined}
          repoLink={isModel ? repoLink : undefined}
          onRepository={isModel ? handleRepository : undefined}
        />

        {/* User Content Section with Tabs */}
        <div className="mt-8">
          <Tabs defaultValue="description" className="w-full bg-white rounded-xl shadow-sm border">
            <div className="flex w-full">
              <TabsList className={`h-auto grid w-full ${isModel ? 'grid-cols-4' : 'grid-cols-3'} bg-slate-100 rounded-t-xl`}>
                <TabsTrigger value="description" className="rounded-tl-xl data-[state=active]:bg-white data-[state=active]:shadow-sm transition">
                  <BookOpen className="h-5 w-5 text-primary" strokeWidth={1.5} />
                  <span className="hidden md:inline ml-2">Description</span>
                </TabsTrigger>

                {isModel && (
                  <TabsTrigger value="ethics" className="rounded-tr-xl data-[state=active]:bg-white data-[state=active]:shadow-sm transition">
                    <Scale className="h-5 w-5 text-primary" strokeWidth={1.5} />
                    <span className="hidden md:inline ml-2">Ethics</span>
                  </TabsTrigger>
                )}
                
                <TabsTrigger value="comments" className="data-[state=active]:bg-white data-[state=active]:shadow-sm transition">
                  <MessageSquare className="h-5 w-5 text-primary" strokeWidth={1.5} />
                  <span className="hidden md:inline ml-2">Comments</span>
                </TabsTrigger>
                
                <TabsTrigger 
                  value="relevant" 
                  className={`${!isModel ? 'rounded-tr-xl' : ''} data-[state=active]:bg-white data-[state=active]:shadow-sm transition`}>
                  <Sparkles className="h-5 w-5 text-primary" strokeWidth={1.5} />
                  <span className="hidden md:inline ml-2">
                    {isModel ? "Relevant Creations" : "Similar Creations"}
                  </span>
                </TabsTrigger>
              </TabsList>
            </div>

            {/* Description */}
            <TabsContent value="description" className="mt-0">
              <div className="flex flex-col p-5">
                {mainContent && (
                  <div className="mt-8 p-1">
                    <div className="prose max-w-none dark:prose-invert">
                      <RichTextContent content={mainContent} />
                    </div>
                  </div>
                )}

              </div>
            </TabsContent>

            {/* Conditionally render Ethics TabsContent */}
            {isModel && (
              <TabsContent value="ethics" className="mt-0">
                <div className="flex flex-col p-5">
                  {mainContent && (
                    <div className="mt-8 p-1">
                      <div className="prose max-w-none dark:prose-invert">
                        <RichTextContent content={ethicalUse || ""} />
                      </div>
                    </div>
                  )}
                </div>
              </TabsContent>
            )}

            {/* Comments */}
            <TabsContent value="comments" className="mt-0">
              <div className="flex flex-col p-5">
              {/* Comments Section */}
                <div className="mt-6">
                  <h2 className="text-2xl font-semibold mb-4">Comments</h2>
                  <ContentComments
                    comments={comments}
                    contentId={Number(id)}
                    contentType={contentType}
                  />
                </div>
              </div>
            </TabsContent>

            {/* Relevant Creations */}
            <TabsContent value="relevant" className="mt-0">
              <div className="flex flex-col p-5">
                {relatedItems ? (
                  <div className="mt-6">
                    <h2 className="text-2xl font-semibold mb-4">
                      {isModel ? "Creations Using This Model" : "Related Creations"}
                    </h2>
                    <div className="grid gap-4">
                      {relatedItems}
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-16 text-center">
                    <div className="bg-primary/10 rounded-full p-5 mb-4">
                      <Sparkles className="h-10 w-10 text-primary" strokeWidth={1.5} />
                    </div>
                    <h3 className="text-xl font-medium mb-2">
                      {isModel ? "No creations using this model yet" : "No similar creations found"}
                    </h3>
                    <p className="text-muted-foreground max-w-md">
                      {isModel
                        ? "Be the first to create something amazing with this model!"
                        : "Explore more creations to find similar content."}
                    </p>
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Main Content Section - No Tabs */}
        {/* {mainContent && (
          <div className="mt-8">
            {<h2 className="text-2xl font-semibold mb-4">Description</h2>}
            <div className="prose max-w-none dark:prose-invert">
              <RichTextContent content={mainContent} />
            </div>
          </div>
        )} */}

        {/* Secondary Content Section (for models) */}
        {secondaryContent && isModel && (
          <div className="mt-8">
            <h2 className="text-2xl font-semibold mb-4">Ethical Considerations</h2>
            <div className="prose max-w-none dark:prose-invert">
              <RichTextContent content={secondaryContent} />
            </div>
          </div>
        )}

        {/* Related Items Section */}
        {/* {relatedItems && (
          <div className="mt-12">
            <h2 className="text-2xl font-semibold mb-4">
              {isModel ? "Creations Using This Model" : "Related Creations"}
            </h2>
            {relatedItems}
          </div>
        )} */}

        {/* Comments Section */}
        {/* <div className="mt-12">
          <h2 className="text-2xl font-semibold mb-4">Comments</h2>
          <ContentComments
            comments={comments}
            contentId={Number(id)}
            contentType={contentType}
          />
        </div> */}
      </div>

      {/* Sidebar Column */}
      <div className="order-1 lg:order-none lg:col-span-4">
        <ContentSidebar
          summary={summary}
          creatorName={creatorName}
          timePosted={timePosted}
          license={license}
          tags={tags}
          modelType={isModel ? modelType : undefined}
          modelSize={isModel ? modelSize : undefined}
          modelDifficulty={isModel ? modelDifficulty : undefined}
          ramRequiredGB={isModel ? ramRequiredGB : undefined}
          spaceRequiredMB={isModel ? spaceRequiredMB : undefined}
          operatingSystem={isModel ? operatingSystem : undefined}
          downloadFilePath={downloadFilePath}
          repoLink={isModel ? repoLink : undefined}
          modelName={!isModel ? modelName : undefined}
          modelSlug={!isModel ? modelSlug : undefined}
        />
      </div>
    </div>
  );
}
