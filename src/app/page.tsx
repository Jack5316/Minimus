"use server"

import { Hero3 } from "@/components/Hero3";
import { Gallery6 } from "@/components/Gallery6";
import { Logos7 } from "@/components/Logos7";
import { Faq3 } from "@/components/Faq3";
import { Cta17 } from "@/components/Cta17";
import { generalFaqs } from "@/lib/data/faqs";

import { getFiveLatestModels } from "@/actions/models/getFiveLatestModels";
import { getFiveLatestCreations } from "@/actions/creations/getFiveLatestCreations";
import { Prisma } from '@prisma/client';

// We're using dynamic types from the server actions

type ModelCreation = Prisma.ModelCreationGetPayload<undefined>;

export default async function Home() {

  const models = await getFiveLatestModels();
  const modelCreations = await getFiveLatestCreations();

  // Use a type assertion to handle the processed models
  const aiModelsGalleryItems = models?.map((model) => ({
    id: model.modelID,
    title: model.title,
    summary: model.summary || "No summary available",  // Default if no summary exists
    slug: model.slug,  // Just pass the slug, not the full path
    type: 'model', // Specify type for correct path construction
    image: model.imageUrl || "/gallery-placeholder.svg",  // Default if no image URL exists
  }));

  const communityProjectsGalleryItems = modelCreations?.map((modelCreation: ModelCreation) => ({
    id: modelCreation.creationID,
    title: modelCreation.title,
    summary: modelCreation.summary || "No summary available",  // Default if no summary exists
    slug: modelCreation.slug,  // Just pass the slug, not the full path
    type: 'creation', // Specify type for correct path construction
    image: modelCreation.imageUrl || "/gallery-placeholder.svg",  // Default if no image URL exists
  }));

  return (
    <>
      <Hero3
        badge="⚡ Stable Diffusion Now Supported!"
        heading="AI for Everyone"
        description="Download precompiled, open-sourced, and ready-to-run AI models or get inspired by our community's creative projects – all for free!"
        buttons={{
          primary: {
            text: "Explore Our Models",
            url: "/models"
          },
          secondary: {
            text: "Learn More About Minimis",
            url: "/about"
          }
        }}
        image={{
          src: "/hero-image.jpeg",
          alt: "Minimis AI Platform Interface"
        }}
        reviews={{
          count: 50,
          avatars: [
            {
              src: "https://www.shadcnblocks.com/images/block/avatar-1.webp",
              alt: "Community Member 1",
            },
            {
              src: "https://www.shadcnblocks.com/images/block/avatar-2.webp",
              alt: "Community Member 2",
            },
            {
              src: "https://www.shadcnblocks.com/images/block/avatar-3.webp",
              alt: "Community Member 3",
            },
            {
              src: "https://www.shadcnblocks.com/images/block/avatar-4.webp",
              alt: "Community Member 4",
            },
            {
              src: "https://www.shadcnblocks.com/images/block/avatar-5.webp",
              alt: "Community Member 5",
            },
          ],
        }}
      />

      <Logos7 />

      <Gallery6
        heading="Featured AI Models"
        subheading="Precompiled, pre-trained, and ready to use on any computer—free forever!"
        demoUrl="/demo"
        items={aiModelsGalleryItems}
        seeAllButton={{
          text: "See All AI Models",
          url: "/models"
        }}
      />

      <Gallery6
        heading="Featured Community Creations"
        subheading="Get inspired by creative projects from our community – explore, experiment, and share your own creations!"
        demoUrl="/projects"
        items={communityProjectsGalleryItems}
        seeAllButton={{
          text: "See All Community Creations",
          url: "/creations"
        }}
      />

      <Faq3 {...generalFaqs} />

      <Cta17 />
    </>
  );
}
