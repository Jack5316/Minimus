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
import { ModelContent } from "@/components/ModelContent";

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
      modelCreations: true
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

        <ModelContent model={model} />
      </div>
    </section>
  );
}
