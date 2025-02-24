import { notFound } from 'next/navigation';
import { getModelBySlug } from "@/lib/services/modelServices";
import {
  CheckCircle2,
  Home,
  Download,
  PlayCircle,
  Share2
} from "lucide-react";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

type PageProps = {
  params: Promise<{ slug: string }> | { slug: string }
}

export default async function ModelPage({ params }: PageProps) {
  const { slug } = await params;
  const model = await getModelBySlug(slug);

  if (!model) {
    notFound();
  }

  return (
    <section className="py-12">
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

        <h1 className="mt-7 text-3xl font-semibold md:text-5xl">
          {model.title}
        </h1>

        <div className="relative mt-12 grid gap-16 md:grid-cols-2">
          <article className="prose order-2 mx-auto md:order-1">
            <div>
              <img
                src={model.imageUrl}
                alt={model.title}
                className="mb-8 mt-0 aspect-video w-full rounded-lg object-cover"
              />
            </div>

            <h2>About this Model</h2>
            <p>{model.fullDescription}</p>

            <h3>Technical Details</h3>
            <ul>
              <li>Model Type: {model.modelType}</li>
              <li>Size: {model.modelSize}</li>
              <li>Difficulty Level: {model.modelDifficulty}</li>
            </ul>
          </article>

          <div className="order-1 h-fit md:sticky md:top-20 md:order-2">
            <p className="mb-2 text-lg font-semibold">
              Quick Overview
            </p>
            <p className="text-muted-foreground">
              {model.summary}
            </p>

            <div className="flex gap-4 mt-6">
              <Button size="lg" className="flex gap-2">
                <Download className="h-4 w-4" />
                Download Model
              </Button>
              <Button variant="outline" size="lg" className="flex gap-2">
                <PlayCircle className="h-4 w-4" />
                Watch Tutorial
              </Button>
            </div>

            <Separator className="my-6" />

            <p className="mb-4 text-sm font-medium">Model Features</p>
            <ul className="flex flex-col gap-2">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4" />
                <p>Pre-compiled for easy use</p>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4" />
                <p>Beginner-friendly interface</p>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4" />
                <p>Video tutorial included</p>
              </li>
            </ul>

            <Separator className="my-6" />

            <div className="flex items-center justify-between">
              <p className="text-sm font-medium">Share this model</p>
              <Button variant="outline" size="icon">
                <Share2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
