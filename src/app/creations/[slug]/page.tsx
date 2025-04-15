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

import { getUserCookieData } from "@/actions/user/cookie/getUserCookieData";
import { getCreation } from "@/actions/creations/getCreation";
import { GalleryCard } from "@/components/GalleryCard";

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const creation = await getCreation(slug);

  if (!creation) {
    notFound();
  }

  return {
    title: creation.title,
    description: creation.summary,
  };
}

export default async function Page({ params }: PageProps) {
  const { slug } = await params;
  const creation = await getCreation(slug);

  if (!creation) {
    notFound();
  }

  // Calculate total upvotes
  const upvoteCount = creation.upvotes.reduce(
    (acc, upvote) => acc + (upvote.isLiked ? 1 : 0),
    0
  );

  // Calculate total downvotes
  const downvoteCount = creation.downvotes.reduce(
    (acc, downvote) => acc + (downvote.isDisliked ? 1 : 0),
    0
  );

  //get user ID from cookie data
  const userIdString = (await getUserCookieData())?.userID || null;
  const userId = userIdString ? parseInt(userIdString) : null;

  // Check if current user has liked this creation
  const isLikedByCurrentUser = creation.upvotes.some(
    upvote => upvote.userID === userId && upvote.isLiked
  );

  // Check if current user has disliked this creation
  const isDisikedByCurrentUser = creation.downvotes.some(
    downvote => downvote.userID === userId && downvote.isDisliked
  );

  // Prepare images from files if available
  const images = creation.files.length > 0
    ? creation.files.map(file => ({
        id: file.id,
        url: file.fileUrl,
        alt: file.fileName
      }))
    : undefined;

  // Map comments to match the expected structure
  const formattedComments = creation.comments.map(comment => ({
    id: comment.creationCommentID,
    content: comment.creationCommentContent,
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
              <BreadcrumbLink href="/creations">Creations</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{creation.title}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <ContentDisplay
          id={creation.creationID}
          title={creation.title}
          summary={creation.summary}
          creatorName={creation.user.username}
          timePosted={creation.timePosted}
          mainContent={creation.description}
          images={images}
          imageUrl={creation.imageUrl}
          upvotes={upvoteCount}
          downvotes={downvoteCount}
          commentsCount={creation.comments.length}
          downloadsCount={creation.downloads}
          contentType="creation"
          modelName={creation.model.title}
          modelSlug={creation.model.slug}
          license={creation.license ? {
            name: creation.license.name,
            url: creation.license.url || undefined
          } : undefined}
          tags={creation.tags}
          comments={formattedComments}
          isLiked={isLikedByCurrentUser}
          isDisliked={isDisikedByCurrentUser}
          relatedItems={
            creation.relatedCreations.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {creation.relatedCreations.map((relatedCreation) => (
                  <GalleryCard
                    key={relatedCreation.creationID}
                    id={relatedCreation.creationID}
                    title={relatedCreation.title}
                    summary={relatedCreation.summary}
                    slug={`/creations/${relatedCreation.slug}`}
                    image={relatedCreation.imageUrl || "/placeholder-creation.png"}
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
