import { notFound } from 'next/navigation';
import { getModelBySlug } from "@/lib/services/modelServices";
import {
  CheckCircle2,
  Home,
  Download,
  PlayCircle,
  Share2,
  Github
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
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";

export default async function ModelPage({ params }: { params: { slug: string } }) {
  const model = await getModelBySlug(params.slug);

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

        <div className="mt-7">
          <h1 className="text-4xl font-semibold mb-2">{model.title}</h1>
          <p className="text-xl text-muted-foreground">{model.tagline}</p>
          <div className="flex gap-2 mt-4">
            <Badge variant="outline">{model.modelType}</Badge>
            <Badge variant="outline">{model.modelDifficulty}</Badge>
          </div>
        </div>

        <div className="relative mt-12 grid gap-16 md:grid-cols-2">
          {/* Left Column */}
          <article className="order-2 md:order-1">
            <div className="mb-8">
              <img
                src={model.imageUrl || "/gallery-placeholder.svg"}
                alt={model.title}
                className="aspect-video w-full rounded-lg object-cover"
              />
            </div>

            <Tabs defaultValue="overview" className="mt-8">
              <TabsList className="w-full justify-start">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="instructions">Instructions</TabsTrigger>
                <TabsTrigger value="ethics">Ethics</TabsTrigger>
                <TabsTrigger value="resources">Resources</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="prose max-w-none mt-6">
                <h2>About this Model</h2>
                <p>{model.fullDescription}</p>
                <h3>Use Cases</h3>
                <ul>
                  {model.useCases.map((useCase, index) => (
                    <li key={index}>{useCase}</li>
                  ))}
                </ul>
              </TabsContent>

              <TabsContent value="instructions" className="prose max-w-none mt-6">
                <h2>Installation Steps</h2>
                <ol>
                  {model.instructions.map((instruction, index) => (
                    <li key={index}>{instruction}</li>
                  ))}
                </ol>
                <div className="mt-4">
                  <h3>Example Usage</h3>
                  <code className="block bg-muted p-4 rounded-lg">
                    {model.exampleUsage}
                  </code>
                </div>
              </TabsContent>

              <TabsContent value="ethics" className="prose max-w-none mt-6">
                <h2>Ethical Guidelines</h2>
                <p>{model.ethicalUse}</p>
              </TabsContent>

              <TabsContent value="resources" className="prose max-w-none mt-6">
                <h2>Additional Resources</h2>
                <ul>
                  {model.additionalResources.map((resource, index) => (
                    <li key={index}>{resource}</li>
                  ))}
                </ul>
              </TabsContent>
            </Tabs>
          </article>

          {/* Right Column */}
          <div className="order-1 h-fit md:sticky md:top-20 md:order-2">
            <div className="rounded-lg border p-6">
              <h2 className="text-lg font-semibold mb-4">Quick Info</h2>
              <p className="text-muted-foreground mb-6">{model.summary}</p>

              <div className="flex flex-col gap-4">
                <Button size="lg" className="w-full flex gap-2">
                  <Download className="h-4 w-4" />
                  Download Model
                </Button>
                <Button variant="outline" size="lg" className="w-full flex gap-2">
                  <PlayCircle className="h-4 w-4" />
                  Watch Tutorial
                </Button>
              </div>

              <Separator className="my-6" />

              <div className="space-y-4">
                <div>
                  <h3 className="font-medium mb-2">Hardware Requirements</h3>
                  <p className="text-sm">{model.hardwareReqs}</p>
                </div>

                <div>
                  <h3 className="font-medium mb-2">Repository</h3>
                  <a
                    href={model.repoLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm flex items-center gap-2 text-blue-600 hover:underline"
                  >
                    <Github className="h-4 w-4" />
                    View Source Code
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
