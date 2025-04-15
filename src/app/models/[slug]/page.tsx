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
import { GalleryCard } from "@/components/GalleryCard";

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

async function getModel(slug: string) {
  const model = await prisma.model.findUnique({
    where: { slug },
    include: {
      user: true,
      license: true,
      modelComments: {
        include: {
          user: true
        }
      },
      modelCreations: {
        include: {
          user: true
        }
      },
      tags: true
    },
  });

  if (!model) {
    return null;
  }
  console.log("Model data:", JSON.stringify(model, null, 2));
  return model;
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

  // Map comments to match the expected structure
  const formattedComments = model.modelComments.map(comment => ({
    id: comment.commentID,
    content: comment.commentContent,
    user: comment.user,
    createdAt: new Date() // Model comments don't have createdAt in schema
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
          upvotes={model.numberOfUpvote || 0}
          downvotes={model.numberOfDownvote || 0}
          commentsCount={model.modelComments.length}
          contentType="model"
          modelType={model.modelType}
          modelSize={model.modelSize}
          modelDifficulty={model.modelDifficulty}
          hardwareReqs={model.hardwareReqs}
          repoLink={model.repoLink || ""}
          license={model.license ? {
            name: model.license.name,
            url: model.license.url || undefined
          } : undefined}
          tags={model.tags}
          comments={formattedComments}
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
