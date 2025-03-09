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
  const model = await prisma.model.findUnique({
    where: { slug },
    include: {
      modelComments: {
        include: {
          user: true
        }
      },
      modelCreations: true,
      // Add license relation if you add it to the schema
    },
  });

  if (!model) {
    return null;
  }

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

export default async function ModelPage({ params }: PageProps) {
  const { slug } = params;
  const model = await getModel(slug);

  if (!model) {
    notFound();
  }

  // Placeholder for related creations
  const relatedCreations = model.modelCreations.length > 0 ? (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* Map through model.modelCreations here */}
      <p>Creations will be displayed here</p>
    </div>
  ) : (
    <p className="text-muted-foreground">No creations yet using this model.</p>
  );

  // Placeholder for comments
  const comments = (
    <p className="text-muted-foreground">Comments will be displayed here</p>
  );

  return (
    <section className="py-12">
      <div className="container max-w-7xl mx-auto">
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
          creatorName="Model Creator" // Update when you add creator to model schema
          timePosted={new Date()} // Update when you add timestamp to model schema
          mainContent={model.fullDescription}
          secondaryContent={model.ethicalUse}
          imageUrl={model.imageUrl}
          upvotes={0} // Update when you add upvotes to model schema
          downvotes={0} // Update when you add downvotes to model schema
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
          relatedItems={relatedCreations}
          commentsSection={comments}
        />
      </div>
    </section>
  );
}
