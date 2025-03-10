import { notFound } from 'next/navigation';
import { prisma } from "@/lib/prisma";
import { Home } from "lucide-react";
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
  try {
    const model = await prisma.model.findUnique({
      where: { slug },
      include: {
        modelComments: {
          include: {
            user: true
          },
          orderBy: {
            commentID: "desc",
          },
        },
        modelCreations: {
          include: {
            user: true,
          },
          take: 3,
        },
      },
    });
    return model;
  } catch (error) {
    console.error("Failed to fetch model:", error);
    return null;
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = params;
  const model = await getModel(slug);

  if (!model) {
    return {
      title: 'Model Not Found',
      description: 'The requested model could not be found.',
    };
  }

  return {
    title: model.title,
    description: model.summary,
  };
}

export default async function ModelPage({ params }: PageProps) {
  const { slug } = params;
  const model = await getModel(slug);

  if (!model) {
    notFound();
  }

  // Format comments for display
  const comments = model.modelComments.map((comment) => ({
    id: comment.commentID,
    content: comment.commentContent,
    username: comment.user.username,
    createdAt: new Date(), // Use actual date if available
  }));

  // Format related creations for display
  const relatedCreations = model.modelCreations.map((creation) => ({
    id: creation.creationID,
    title: creation.title,
    imageUrl: creation.imageUrl,
    slug: creation.slug,
    username: creation.user.username,
  }));

  // For now, use a placeholder for creator name
  const creatorName = "Model Creator"; // We'll fix this properly later

  return (
    <section className="py-12">
      <div className="container max-w-7xl mx-auto">
        <Breadcrumb className="mb-6">
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/">
                <Home className="h-4 w-4 mr-1" />
                Home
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
          creatorName={creatorName}
          timePosted={model.createdAt || new Date()}
          mainContent={model.fullDescription}
          secondaryContent={model.ethicalUse}
          imageUrl={model.imageUrl}
          upvotes={model.numberOfUpvote || 0}
          downvotes={model.numberOfDownvote || 0}
          commentsCount={model.modelComments.length}
          contentType="model"
          modelType={model.modelType}
          modelSize={model.modelSize}
          modelDifficulty={model.modelDifficulty}
          hardwareReqs={model.hardwareReqs}
          repoLink={model.repoLink}
          license={{
            name: "MIT License", // Update when you add license to model schema
            url: "https://opensource.org/licenses/MIT",
          }}
        />
      </div>
    </section>
  );
}
