import { Home } from "lucide-react";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";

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

interface PageProps {
  params: {
    slug: string;
  };
}

async function getCreation(slug: string) {
  const creation = await prisma.modelCreation.findUnique({
    where: { slug },
    include: {
      model: true,
      user: true,
      // upvotes: true,
      license: true,
      comments: {
        include: {
          user: true
        }
      },
      files: true,
      tags: true,
      upvotes: true
    },
  });

  if (!creation) {
    return null;
  }

  return creation;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = params;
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
  const slug = params.slug;
  const creation = await getCreation(slug);

  if (!creation) {
    notFound();
  }

  // Calculate total upvotes
  const upvoteCount = creation.upvotes.reduce(
    (acc, upvote) => acc + (upvote.isLiked ? 1 : 0),
    0
  );

  // Get current user ID (replace with your auth method)
  const userId = 1; // Example user ID, replace with actual user ID from session

  // Check if current user has liked this creation
  const isLikedByCurrentUser = creation.upvotes.some(
    upvote => upvote.userID === userId && upvote.isLiked
  );

  // Prepare images from files if available
  const images = creation.files.length > 0
    ? creation.files.map(file => ({
        id: file.id,
        url: file.fileUrl,
        alt: file.fileName
      }))
    : undefined;

  // Prepare comments component
  const comments = (
    <div>
      {/* Map through creation.comments here */}
      <p className="text-muted-foreground">Comments will be displayed here</p>
    </div>
  );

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
          downvotes={creation.numberOfDownvote}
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
          commentsSection={comments}
          isLiked={isLikedByCurrentUser}
        />
      </div>
    </section>
  );
}
