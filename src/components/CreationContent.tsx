"use client";

import { useEffect, useRef, useState } from "react";
import { type Model, type MinimisUser, type ModelCreation } from "@prisma/client";
import { cn } from "@/lib/utils";
import { ImageCarousel } from "@/components/ImageCarousel";
import { CreationHeader } from "@/components/CreationHeader";
import { CreationSidebar } from "@/components/CreationSidebar";

interface CreationContentProps {
  creation: ModelCreation;
  model: Model;
  user: MinimisUser;
}

export function CreationContent({ creation, model, user }: CreationContentProps) {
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
          modelName={model.title}
          modelSlug={model.slug}
          creatorName={user.username}
        />

        <ImageCarousel />

        {/* Description Section */}
        <section
          id="description"
          ref={(ref) => addSectionRef("description", ref)}
          className="prose my-8"
        >
          <h2>Description</h2>
          {/* Description content will go here */}
        </section>

        {/* Files Section */}
        <section
          id="files"
          ref={(ref) => addSectionRef("files", ref)}
          className="prose mb-8"
        >
          <h2>Files</h2>
          {/* Files list will go here */}
        </section>

        {/* Comments Section */}
        <section
          id="comments"
          ref={(ref) => addSectionRef("comments", ref)}
          className="prose mb-8"
        >
          <h2>Comments</h2>
          {/* Comments will go here */}
        </section>
      </div>

      {/* Sidebar Column */}
      <CreationSidebar activeSection={activeSection} />
    </div>
  );
}
