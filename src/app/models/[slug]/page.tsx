import { Home } from "lucide-react";
import { notFound } from "next/navigation";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { ContentDisplay } from "@/components/ContentDisplay";
import { Metadata } from 'next';
import { GalleryCard } from "@/components/GalleryCard";

import { getUserCookieData } from "@/actions/user/cookie/getUserCookieData";
import { getModel } from "@/actions/models/getModel";

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const model = await getModel(slug);

  if (!model) {
    notFound();
  }

  return {
    title: model.title,
    description: model.summary,
  };
}

export default async function Page({ params }: PageProps) {
  const { slug } = await params;
  const model = await getModel(slug);

  if (!model) {
    notFound();
  }

  // Calculate total upvotes
  const upvoteCount = model.upvotes.reduce(
    (acc, upvote) => acc + (upvote.isLiked ? 1 : 0),
    0
  );

  // Calculate total downvotes
  const downvoteCount = model.downvotes.reduce(
    (acc, downvote) => acc + (downvote.isDisliked ? 1 : 0),
    0
  );
  
  //get user ID from cookie data
  const userIdString = (await getUserCookieData())?.userID || null;
  const userId = userIdString ? parseInt(userIdString) : null;

  // Check if current user has liked this model
  const isLikedByCurrentUser = model.upvotes.some(
    upvote => upvote.userID === userId && upvote.isLiked
  );

  // Check if current user has disliked this model
  const isDisikedByCurrentUser = model.downvotes.some(
    downvote => downvote.userID === userId && downvote.isDisliked
  );

  // Map comments to match the expected structure
  const formattedComments = model.modelComments.map(comment => ({
    id: comment.commentID,
    content: comment.commentContent,
    user: comment.user,
    createdAt: comment.createdAt || new Date()
  }));

  return (
    <section className="py-32">
      <div className="container">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/">
                <Home className="h-4 w-4" />
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href="/models">Models</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{model.title}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <ContentDisplay
          id={model.modelID}
          title={model.title}
          summary={model.summary}
          creatorName={model.user?.username || "Model Creator"}
          timePosted={model.createdAt || new Date()}
          mainContent={model.fullDescription}
          imageUrl={model.imageUrl}
          downloadFilePath={model.downloadFilePath}
          upvotes={upvoteCount}
          downvotes={downvoteCount}
          commentsCount={model.modelComments.length}
          contentType="model"
          ethicalUse={model.ethicalUse}
          modelType={model.modelType}
          modelSize={model.modelSize}
          modelDifficulty={model.modelDifficulty}
          ramRequiredGB={model.ramRequiredGB}
          spaceRequiredMB={model.spaceRequiredMB}
          operatingSystem={model.operatingSystem}
          repoLink={model.repoLink || ""}
          license={model.license ? {
            name: model.license.name,
            url: model.license.url || undefined
          } : undefined}
          tags={model.tags}
          comments={formattedComments}

          isLiked={isLikedByCurrentUser}
          isDisliked={isDisikedByCurrentUser}
          itemSlug={model.slug}
          creatorId={model.user?.userID || 0}
          relatedItems={
            model.modelCreations.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {model.modelCreations.map((creation) => (
                  <GalleryCard
                    key={creation.creationID}
                    id={creation.creationID}
                    title={creation.title}
                    summary={creation.summary || ""}
                    url={`/creations/${creation.slug}`}
                    image={creation.imageUrl || "/placeholder-creation.png"}
                  />
                ))}
              </div>
            ) : null
          }

        />
      </div>
    </section>
  );
}