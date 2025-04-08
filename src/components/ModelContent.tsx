"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Prisma } from "@prisma/client";
import { Github } from "lucide-react";
import Image from "next/image";
import { RichTextContent } from "@/components/RichTextContent";

type ModelWithRelations = Prisma.ModelGetPayload<{
  include: {
    modelComments: {
      include: {
        user: true;
      };
    };
    modelCreations: true;
  };
}>;

interface ModelContentProps {
  model: ModelWithRelations;
}

export function ModelContent({ model }: ModelContentProps) {
  return (
    <div className="relative mt-12 grid max-w-screen-xl gap-14 lg:mt-14 lg:grid lg:grid-cols-12 lg:gap-6">
      {/* Main Content Column */}
      <div className="order-2 lg:order-none lg:col-span-8">
        <div className="mb-8">
          <h1 className="text-4xl font-semibold mb-2">{model.title}</h1>
          <p className="text-xl text-muted-foreground">{model.tagline}</p>
          <div className="flex gap-2 mt-4">
            <Badge variant="outline">{model.modelType}</Badge>
            <Badge variant="outline">{model.modelDifficulty}</Badge>
            <Badge variant="outline">{model.modelSize}</Badge>
          </div>
        </div>

        <div className="mb-8">
          <div className="relative aspect-video w-full rounded-lg">
            <Image
              src={model.imageUrl || "/placeholder-model.png"}
              alt={model.title}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
          </div>
        </div>

        <Tabs defaultValue="description" className="mt-8">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="description">Description</TabsTrigger>
            <TabsTrigger value="ethics">Ethical Considerations</TabsTrigger>
          </TabsList>

          <TabsContent value="description" className="mt-6">
            <div className="prose max-w-none dark:prose-invert">
              <RichTextContent content={model.fullDescription} />
            </div>
          </TabsContent>

          <TabsContent value="ethics" className="mt-6">
            <div className="prose max-w-none dark:prose-invert">
              <RichTextContent content={model.ethicalUse} />
            </div>
          </TabsContent>
        </Tabs>

        {/* Model Creations Section */}
        <div className="mt-12">
          <h2 className="text-2xl font-semibold mb-4">Creations Using This Model</h2>
          {model.modelCreations.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* You can map through model.modelCreations here */}
              <p>Creations will be displayed here</p>
            </div>
          ) : (
            <p className="text-muted-foreground">No creations yet using this model.</p>
          )}
        </div>

        {/* Comments Section */}
        <div className="mt-12">
          <h2 className="text-2xl font-semibold mb-4">Comments</h2>
          {/* You can implement comments similar to CreationComments */}
          <p className="text-muted-foreground">Comments will be displayed here</p>
        </div>
      </div>

      {/* Sidebar Column */}
      <div className="order-1 lg:order-none lg:col-span-4">
        <div className="sticky top-24 space-y-6">
          <div className="rounded-lg border bg-card p-4 shadow-sm">
            <h3 className="font-medium mb-2">About this Model</h3>
            <p className="text-sm text-muted-foreground mb-4">{model.summary}</p>

            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Type:</span>
                  <span className="font-medium">{model.modelType}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Size:</span>
                  <span className="font-medium">{model.modelSize}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Difficulty:</span>
                  <span className="font-medium">{model.modelDifficulty}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Hardware:</span>
                  <span className="font-medium">{model.hardwareReqs}</span>
                </div>
              </div>

              <div>
                <Button asChild className="w-full">
                  <a href={model.repoLink || "#"} target="_blank" rel="noopener noreferrer">
                    <Github className="mr-2 h-4 w-4" />
                    View Repository
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
