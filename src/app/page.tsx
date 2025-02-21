import { Hero1 } from "@/components/Hero1";
import { Gallery6 } from "@/components/Gallery6";

export default function Home() {
  const aiModelsGalleryItems = [
    {
      id: "model-1",
      title: "Stable Diffusion",
      summary: "State-of-the-art image generation model for creating stunning visuals from text descriptions.",
      url: "/models/stable-diffusion",
      image: "/gallery-placeholder.svg",
    },
    {
      id: "model-2",
      title: "GPT-2",
      summary: "Natural language processing model capable of generating human-like text across various topics.",
      url: "/models/gpt2",
      image: "/gallery-placeholder.svg",
    },
    // Add more models as needed
  ];

  const communityProjectsGalleryItems = [
    {
      id: "project-1",
      title: "AI Art Gallery",
      summary: "A collection of community-created artwork using our AI models.",
      url: "/projects/ai-art",
      image: "/gallery-placeholder.svg",
    },
    {
      id: "project-2",
      title: "Text Adventure Game",
      summary: "An interactive story generator powered by AI language models.",
      url: "/projects/text-adventure",
      image: "/gallery-placeholder.svg",
    },
    // Add more projects as needed
  ];

  return (
    <>
      <Hero1
        badge="⚡ Stable Diffusion Now Supported!"
        heading="AI for Everyone"
        description="Download precompiled, open-sourced, and ready-to-run AI models or get inspired by our community's creative projects – all for free!"
        buttons={{
          primary: {
            text: "Discover Our Models",
            url: "/models"
          },
          secondary: {
            text: "View Community Creations",
            url: "/creations"
          }
        }}
        image={{
          src: "/hero-image.jpeg", // Make sure to add an image to your public folder
          alt: "Minimis AI Platform Interface"
        }}
      />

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
    </>
  );
}
