"use client";

import { ReactNode, useState, useEffect } from "react";
import { ContentHeader } from "@/components/ContentHeader";
import { ContentGallery } from "@/components/ContentGallery";
import { ContentEngagement } from "@/components/ContentEngagement";
import { ContentSidebar } from "@/components/ContentSidebar";
import { RichTextContent } from "@/components/RichTextContent";
import { ContentComments } from "@/components/ContentComments";

import { likeCreation } from "@/actions/creations/[creationSlug]/likeCreation";
import { dislikeCreation } from "@/actions/creations/[creationSlug]/dislikeCreation";
import { getUserCookieData } from "@/actions/user/cookie/getUserCookieData";
import { fetchCreationFiles as getCreationFiles } from "@/actions/creations/downloadCreationFile";
import { downloadAllCreationFiles, getCreationFileDownloadUrl } from "@/actions/creations/downloadCreationFile";
import { getModelFileDownloadUrl } from "@/actions/models/downloadModelFile";
import { getModelFiles } from "@/actions/models/getModelFiles";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookOpen, MessageSquare, Sparkles } from "lucide-react";

import { likeModel } from "@/actions/models/[modelSlug]/likeModel";
import { dislikeModel } from "@/actions/models/[modelSlug]/dislikeModel";

import { useRouter } from "next/navigation";
import { toast } from "sonner";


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

  // Images
  imageUrl?: string;
  images?: { id: number; url: string; alt?: string }[];

  // Engagement
  upvotes: number;
  downvotes: number;
  commentsCount: number;
  downloadsCount?: number;
  isLiked?: boolean;
  isDisliked?: boolean;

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
  hardwareReqs?: string;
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
  upvotes,
  downvotes,
  commentsCount,
  downloadsCount,
  isLiked,
  isDisliked,
  relatedItems,
  comments = [],
  contentType,
  modelName,
  modelSlug,
  modelType,
  modelSize,
  modelDifficulty,
  hardwareReqs,
  repoLink,
  license,
  tags,
}: ContentDisplayProps) {
  const isModel = contentType === "model";

  const [userID, setUserID] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [files, setFiles] = useState<any[]>([]);
  const router = useRouter(); // Initialize the router

  // Fetch user ID from cookie or session and files for creations or models
  useEffect(() => {
    const fetchUserID = async () => {
      const userData = await getUserCookieData(); // Using getUserCookieData from server actions
      if (userData) {
        setUserID(userData.userID);
      }
    };

    const fetchFiles = async () => {
      if (id) {
        try {
          if (isModel) {
            // Fetch model files
            const modelFileList = await getModelFiles(Number(id));
            setFiles(modelFileList);
          } else {
            // Fetch creation files
            const creationFileList = await getCreationFiles(Number(id));
            setFiles(creationFileList);
          }
        } catch (error) {
          console.error("Error fetching files:", error);
        }
      }
    };

    fetchUserID();
    fetchFiles();
  }, [id, isModel])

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


    if (isModel) {

      try {
        await likeModel(id, parseInt(userID), !liked);
        const newLikeStatus = !liked;

        // Toggle the liked state & update current upvote
        setLiked(newLikeStatus);
        setCurrentUpvotes((currentUpvotes) => (newLikeStatus ? currentUpvotes + 1 : currentUpvotes - 1)); // Update the upvote count based on the new liked state

        //only allow the user to like or dislike the model once
        if (newLikeStatus && disliked) {
          setCurrentDownvotes((currentDownvotes) => (disliked ? currentDownvotes - 1: currentDownvotes));
          const newDislikeStatus = false;
          setDisliked(newDislikeStatus); // If the user liked the model, set disliked to false
          await dislikeModel(id, parseInt(userID), newDislikeStatus);
        }

        return;

      } catch (error) {
        console.error("Error liking/unliking model:", error);
        return;

      } finally {
        setLoading(false);
      }
    } else {

      try {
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

        return;

      } catch (error) {
        console.error("Error liking/unliking creation:", error);
        return;

      } finally {
        setLoading(false);
      }

    }

  };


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

  const [downloadLoading, setDownloadLoading] = useState(false);

  const handleDownload = async () => {
    try {
      setDownloadLoading(true);

      if (isModel) {
        // Download model file
        const downloadUrl = await getModelFileDownloadUrl(Number(id));
        window.open(downloadUrl, "_blank");
        return;
      }

      // Get all files for this creation
      const files = await getCreationFiles(Number(id));

      if (files.length === 0) {
        toast.error("No files available for download");
        return;
      }

      // If there's only one file, download it directly
      if (files.length === 1) {
        const downloadUrl = await getCreationFileDownloadUrl(files[0].id);
        window.open(downloadUrl, "_blank");
        return;
      }

      // If there are multiple files, download all as a zip
      const downloadUrl = await downloadAllCreationFiles(Number(id));
      window.open(downloadUrl, "_blank");
    } catch (error) {
      console.error("Error downloading file:", error);
      toast.error("Failed to download file");
    } finally {
      setDownloadLoading(false);
    }
  };

  const handleRepository = () => {
    if (repoLink) {
      window.open(repoLink, "_blank");
    }
  };

  return (
    <div className="relative mt-12 grid max-w-screen-xl gap-14 lg:mt-14 lg:grid lg:grid-cols-12 lg:gap-6">
      {/* Main Content Column */}
      <div className="order-2 lg:order-none lg:col-span-8">
        <ContentHeader
          title={title}
          creatorName={creatorName}
          timePosted={timePosted}
          contentId={Number(id)}
          modelName={!isModel ? modelName : undefined}
          modelSlug={!isModel ? modelSlug : undefined}
          contentType={contentType}
          itemSlug={itemSlug}
          creatorId={creatorId}
        />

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
          onDownload={handleDownload}
          downloadLoading={downloadLoading}
          repoLink={isModel ? repoLink : undefined}
          onRepository={isModel ? handleRepository : undefined}
        />

        {/* User Content Section with Tabs */}
        <div className="mt-8">
          <Tabs defaultValue="description" className="w-full bg-white rounded-xl shadow-sm border">
            <div className="flex w-full">
              <TabsList className="h-auto grid w-full grid-cols-3 bg-slate-100 rounded-t-xl">
                <TabsTrigger value="description" className="rounded-tl-xl data-[state=active]:bg-white data-[state=active]:shadow-sm transition">
                  <BookOpen className="h-5 w-5 text-primary" strokeWidth={1.5} />
                  <span className="hidden md:inline ml-2">Description</span>
                </TabsTrigger>
                <TabsTrigger value="comments" className="data-[state=active]:bg-white data-[state=active]:shadow-sm transition">
                  <MessageSquare className="h-5 w-5 text-primary" strokeWidth={1.5} />
                  <span className="hidden md:inline ml-2">Comments</span>
                </TabsTrigger>
                <TabsTrigger value="relevant" className="rounded-tr-xl data-[state=active]:bg-white data-[state=active]:shadow-sm transition">
                  <Sparkles className="h-5 w-5 text-primary" strokeWidth={1.5} />
                  <span className="hidden md:inline ml-2">{isModel ? "Relevant Creations" : "Similar Creations"}</span>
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
          hardwareReqs={isModel ? hardwareReqs : undefined}
          repoLink={isModel ? repoLink : undefined}
          modelName={!isModel ? modelName : undefined}
          modelSlug={!isModel ? modelSlug : undefined}
          onDownload={!isModel ? handleDownload : undefined}
          onModelDownload={isModel ? handleDownload : undefined}
          files={files}
        />
      </div>
    </div>
  );
}