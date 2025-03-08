"use client";

import { useEffect, useRef, useState } from "react";
import { type Model, type MinimisUser, type ModelCreation, type ModelCreationComments, type CreationFile, type License } from "@prisma/client";
import { cn } from "@/lib/utils";
import { ImageCarousel } from "@/components/ImageCarousel";
import { CreationHeader } from "@/components/CreationHeader";
import { CreationSidebar } from "@/components/CreationSidebar";
import { CreationEngagement } from "@/components/CreationEngagement";
import { CreationComments } from "@/components/CreationComments";
import { Badge } from "@/components/ui/badge";
import { ExternalLink } from "lucide-react";

interface CreationContentProps {
  creation: ModelCreation & {
    comments: ModelCreationComments[];
    files: CreationFile[];
    model: Model;
    user: MinimisUser;
    license: License;
  };
}

export function CreationContent({ creation }: CreationContentProps) {
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const sectionRefs = useRef<Record<string, HTMLElement>>({});

  useEffect(() => {
    const sections = Object.keys(sectionRefs.current);

    const observerCallback = (entries: IntersectionObserverEntry[]) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveSection(entry.target.id);
        }
      });
    };

    const observer = new IntersectionObserver(observerCallback, {
      root: null,
      rootMargin: "0px",
      threshold: 1,
    });

    sections.forEach((sectionId) => {
      const element = sectionRefs.current[sectionId];
      if (element) {
        observer.observe(element);
      }
    });

    return () => observer.disconnect();
  }, []);

  const addSectionRef = (id: string, ref: HTMLElement | null) => {
    if (ref) {
      sectionRefs.current[id] = ref;
    }
  };

  return (
    <div className="relative mt-12 grid max-w-screen-xl gap-14 lg:mt-14 lg:grid lg:grid-cols-12 lg:gap-6">
      {/* Main Content Column */}
      <div className="order-2 lg:order-none lg:col-span-8">
        <CreationHeader
          title={creation.title}
          modelName={creation.model.title}
          modelSlug={creation.model.slug}
          creatorName={creation.user.username}
          timePosted={creation.timePosted}
        />

        <ImageCarousel />

        <CreationEngagement
          upvotes={creation.numberOfUpvote}
          downvotes={creation.numberOfDownvote}
          commentsCount={creation.comments.length}
          downloadsCount={creation.downloads}
          onLike={() => {
            // Implement like functionality
          }}
          onShare={() => {
            // Implement share functionality
          }}
          onDownload={() => {
            // Implement download functionality
          }}
        />

        {/* Description Section */}
        <section
          id="description"
          ref={(ref) => addSectionRef("description", ref)}
          className="prose my-8 max-w-none"
        >
          <h2 className="text-3xl font-bold">Description</h2>

          <div className="whitespace-pre-wrap">{creation.description}</div>

          {/* License Information */}
          <div className="mt-8 rounded-lg border p-4">
            <div className="flex items-center gap-2">
              <h3 className="m-0">License</h3>
              <Badge variant="secondary">{creation.license.name}</Badge>
              {creation.license.url && (
                <a
                  href={creation.license.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
                >
                  <ExternalLink className="h-4 w-4" />
                  View License
                </a>
              )}
            </div>
            <p className="mt-2 text-sm text-muted-foreground">{creation.license.description}</p>
          </div>
        </section>

        {/* Files Section */}
        <section
          id="files"
          ref={(ref) => addSectionRef("files", ref)}
          className="prose mb-8"
        >
          <h2 className="text-3xl font-bold">Files</h2>
          {/* Files list will go here */}
        </section>

        {/* Comments Section */}
        <section
          id="comments"
          ref={(ref) => addSectionRef("comments", ref)}
          className="prose mb-8"
        >
          <CreationComments
            comments={creation.comments}
            creationId={creation.creationID}
          />
        </section>
      </div>

      {/* Sidebar Column */}
      <CreationSidebar activeSection={activeSection} />
    </div>
  );
}
