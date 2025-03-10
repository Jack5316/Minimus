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
  const { slug } = params;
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
  const slug = params.slug;
  const model = await getModel(slug);

  if (!model) {
    notFound();
  }

  // Prepare comments component
  const comments = (
    <div>
      {/* Map through model.modelComments here */}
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
          commentsSection={comments}
        />
      </div>
    </section>
  );
}
