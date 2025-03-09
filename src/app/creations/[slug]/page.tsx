import { Home } from "lucide-react";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma"; // You'll need to create this if you haven't already

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { CreationContent } from "@/components/CreationContent";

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
      upvotes: true,
      license: true,
      comments: {
        include: {
          user: true  // Include the user relation for each comment
        }
      },
      files: true,
      tags: true
    },
  });

  if (!creation) {
    return null;
  }

  return creation;
}

export default async function Page({ params }: PageProps) {
  const slug = await params.slug;
  const creation = await getCreation(slug);

  if (!creation) {
    notFound();
  }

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

        <CreationContent
          creation={creation}
          model={creation.model}
          user={creation.user}
          upvotes={creation.upvotes.reduce((acc, upvote) => acc + (upvote.isLiked ? 1 : 0), 0)}
          isLiked={creation.upvotes.find(upvote => upvote.userID === creation.user.userID)?.isLiked}
        />
      </div>
    </section>
  );
}
