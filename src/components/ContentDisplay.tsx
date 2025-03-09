"use client";

import { ReactNode } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ContentHeader } from "@/components/ContentHeader";
import { ContentGallery } from "@/components/ContentGallery";
import { ContentEngagement } from "@/components/ContentEngagement";
import { ContentSidebar } from "@/components/ContentSidebar";
import { RichTextContent } from "@/components/RichTextContent";

interface Tab {
  id: string;
  label: string;
  content: ReactNode | string;
}

interface ContentDisplayProps {
  // Content metadata
  id: string | number;
  title: string;
  summary?: string;
  creatorName: string;
  timePosted: Date;

  // Content details
  mainContent?: string;
  secondaryContent?: string;
  tabs?: Tab[];

  // Images
  imageUrl?: string;
  images?: { id: number; url: string; alt?: string }[];

  // Engagement
  upvotes: number;
  downvotes: number;
  commentsCount: number;
  downloadsCount?: number;

  // Related content
  relatedItems?: ReactNode;
  commentsSection?: ReactNode;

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
  mainContent,
  secondaryContent,
  tabs,
  imageUrl,
  images,
  upvotes,
  downvotes,
  commentsCount,
  downloadsCount,
  relatedItems,
  commentsSection,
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

  // Default tabs if none provided
  const contentTabs = tabs || [
    {
      id: "description",
      label: "Description",
      content: mainContent ? <RichTextContent content={mainContent} /> : null,
    },
  ];

  if (isModel && secondaryContent && !tabs) {
    contentTabs.push({
      id: "ethics",
      label: "Ethical Considerations",
      content: <RichTextContent content={secondaryContent} />,
    });
  }

  // Handle engagement actions
  const handleLike = () => {
    console.log(`Like ${contentType} with ID: ${id}`);
  };

  const handleDislike = () => {
    console.log(`Dislike ${contentType} with ID: ${id}`);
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

  return (
    <div className="relative mt-12 grid max-w-screen-xl gap-14 lg:mt-14 lg:grid lg:grid-cols-12 lg:gap-6">
      {/* Main Content Column */}
      <div className="order-2 lg:order-none lg:col-span-8">
        <ContentHeader
          title={title}
          creatorName={creatorName}
          timePosted={timePosted}
          modelName={!isModel ? modelName : undefined}
          modelSlug={!isModel ? modelSlug : undefined}
        />

        <ContentGallery
          images={images}
          defaultImage={imageUrl || "/placeholder-image.png"}
          altText={title}
        />

        <ContentEngagement
          upvotes={upvotes}
          downvotes={downvotes}
          commentsCount={commentsCount}
          onLike={handleLike}
          onDislike={handleDislike}
          onShare={handleShare}
          downloadsCount={!isModel ? downloadsCount : undefined}
          onDownload={!isModel ? handleDownload : undefined}
          repoLink={isModel ? repoLink : undefined}
          onRepository={isModel ? handleRepository : undefined}
        />

        {contentTabs.length > 0 && (
          <Tabs defaultValue={contentTabs[0].id} className="mt-8">
            <TabsList className="grid w-full grid-cols-2">
              {contentTabs.map((tab) => (
                <TabsTrigger key={tab.id} value={tab.id}>
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>

            {contentTabs.map((tab) => (
              <TabsContent key={tab.id} value={tab.id} className="mt-6">
                <div className="prose max-w-none dark:prose-invert">
                  {tab.content}
                </div>
              </TabsContent>
            ))}
          </Tabs>
        )}

        {/* Related Items Section */}
        {relatedItems && (
          <div className="mt-12">
            <h2 className="text-2xl font-semibold mb-4">
              {isModel ? "Creations Using This Model" : "Related Creations"}
            </h2>
            {relatedItems}
          </div>
        )}

        {/* Comments Section */}
        {commentsSection && (
          <div className="mt-12">
            <h2 className="text-2xl font-semibold mb-4">Comments</h2>
            {commentsSection}
          </div>
        )}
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
        />
      </div>
    </div>
  );
}
