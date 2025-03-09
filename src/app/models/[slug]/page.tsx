import { notFound } from 'next/navigation';
import { getModelBySlug } from "@/lib/services/modelServices";
import {
  Home,
  Download,
  PlayCircle,
  Github,
  Monitor,
  Terminal,
  Apple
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
import DownloadButton from '@/components/ui/download-button';
import Image from 'next/image'
import { Metadata } from 'next';


export const generateMetadata = async ({ params }: { params: { slug: string } }): Promise<Metadata> => {
  const { slug } = await params;
  const model = await getModelBySlug(slug);

  if (!model) {
    notFound();
  }

  return {
    title: model.title,
    description: model.summary,
  };
};

export default async function ModelPage({ params }: { params: { slug: string } }) {
  const { slug } = await params;
  const model = await getModelBySlug(slug);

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
            <Image
              src={model.imageUrl || "/gallery-placeholder.svg"}
              alt={model.title}
              width={500} // Adjust based on your design, or use responsive sizing
              height={400}
              className="w-full rounded-lg object-cover"
              priority={model.imageUrl ? false : true} // Prioritise placeholder for better UX
              placeholder="empty" // or use "blur" if you want a blur-up effect
            />
            </div>

            <Tabs defaultValue="overview" className="mt-8">
              <TabsList className="w-full justify-start">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="ethics">Ethics</TabsTrigger>
                <TabsTrigger value="resources">Resources</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="prose max-w-none mt-6">
                <h2>About this Model</h2>
                <p>{model.fullDescription}</p>

                <div className="mt-4">
                  <h3 className="font-medium mb-2">Use Cases</h3>
                  <div className="flex flex-wrap gap-2">
                      {model.useCases.map((useCase, index) => (
                        <Badge
                          key={index}
                          variant="secondary"
                          className="text-sm"
                        >
                          {useCase}
                        </Badge>
                    ))}
                  </div>
                </div>

                <div className="mt-4">
                  <h3>Example Usage</h3>
                  <code className="block bg-muted p-4 rounded-lg">
                    {model.exampleUsage}
                  </code>
                </div>
              </TabsContent>

              <TabsContent value="instructions" className="prose max-w-none mt-6">
                <h2>Installation Steps</h2>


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
              <h2 className="text-lg font-semibold mb-4">Overview</h2>
              <p className="text-muted-foreground mb-6">{model.summary}</p>

              <div className="flex flex-col gap-4">
                <Tabs defaultValue="windows" className="w-full">
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="windows" className="flex items-center gap-2">
                      <Monitor className="h-4 w-4" />
                      Windows
                    </TabsTrigger>
                    <TabsTrigger value="linux" className="flex items-center gap-2">
                      <Terminal className="h-4 w-4" />
                      Linux
                    </TabsTrigger>
                    <TabsTrigger value="mac" className="flex items-center gap-2">
                      <Apple className="h-4 w-4" />
                      MacOS
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="windows" className="mt-4">
                    <div className="rounded-lg border p-4">
                      <h4 className="font-medium mb-2">Windows Installation</h4>
                      <ol className="text-sm space-y-2">
                        {model.instructions.map((instruction, index) => (
                          <li key={index}>{instruction}</li>
                        ))}
                      </ol>
                      <DownloadButton>
                        Download for Windows
                      </DownloadButton>
                    </div>
                  </TabsContent>

                  <TabsContent value="linux" className="mt-4">
                    <div className="rounded-lg border p-4">
                      <h4 className="font-medium mb-2">Linux Installation</h4>
                      <ol className="text-sm space-y-2">
                        {model.instructions.map((instruction, index) => (
                          <li key={index}>{instruction}</li>
                        ))}
                      </ol>
                      <Button size="lg" className="w-full mt-4 flex gap-2">
                        <Download className="h-4 w-4" />
                        Download for Linux
                      </Button>
                    </div>
                  </TabsContent>

                  <TabsContent value="mac" className="mt-4">
                    <div className="rounded-lg border p-4">
                      <h4 className="font-medium mb-2">MacOS Installation</h4>
                      <ol className="text-sm space-y-2">
                        {model.instructions.map((instruction, index) => (
                          <li key={index}>{instruction}</li>
                        ))}
                      </ol>
                      <Button size="lg" className="w-full mt-4 flex gap-2">
                        <Download className="h-4 w-4" />
                        Download for MacOS
                      </Button>
                    </div>
                  </TabsContent>
                </Tabs>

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
