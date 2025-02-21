import { Hero1 } from "@/components/Hero1";
import { Gallery6 } from "@/components/Gallery6";
import { Faq1 } from "@/components/Faq1";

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

  const faqItems = [
    {
      question: "What is Minimis?",
      answer: "Minimis is a free, open-sourced platform where you can download precompiled AI models, explore creative projects from our community, and even contribute your own work. It’s designed to make AI education accessible to everyone!"
    },
    {
      question: "Who built Minimis?",
      answer: "Minimis was built by a group of passionate UCL students who wanted to break down barriers in AI education, making powerful tools accessible for students and teachers alike."
    },
    {
      question: "Is Minimis really free?",
      answer: "Absolutely! All the AI models, community projects, and resources on Minimis are available at no cost. We believe that learning AI should be open to all and not pay to win."
    },
    {
      question: "How do I use the AI models?",
      answer: "Using our precompiled models is easy. Just download the model you’re interested in, follow the simple installation instructions, and start experimenting – no complex setups required!"
    },
    {
      question: "What types of AI models are available?",
      answer: "Our library includes a wide range of models, from those that power creative image generation (like Stable Diffusion) to models for various AI experiments. They’re all precompiled and ready to run on everyday computers (Windows, Linux etc.)"
    },
    {
      question: "Who can use Minimis?",
      answer: "Minimis is for everyone! Whether you’re a primary or secondary school teacher, a student keen to explore AI, or even a researcher or hobbyist, our platform is designed to be simple, accessible, and open for all."
    },
    {
      question: "Can I contribute my own models or creations?",
      answer: "Yes! We love community involvement. You can share your creative projects or contribute your own AI models through our open-source contribution hub. It’s a great way to help others and get inspired!"
    },
    {
      question: "I’m not very tech-savvy. Is Minimis still for me?",
      answer: "Definitely! We’ve designed the platform to be as user-friendly as possible. With precompiled models and simple installation guides, you don’t need a background in computer science to get started."
    },
    {
      question: "What if I run into technical issues or have questions?",
      answer: "We’re here to help! Check out our Help & FAQs page for guidance, or feel free to reach out through our Contact page. We’re committed to making your experience smooth and enjoyable."
    },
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

      <Faq1
        heading="Frequently Asked Questions"
        items={faqItems}
      />
    </>
  );
}
