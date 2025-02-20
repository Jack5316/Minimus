import { Hero1 } from "@/components/Hero1";

export default function Home() {
  return (
    <Hero1
      badge="🤖 Now with Stable Diffusion!"
      heading="AI for Everyone"
      description="Download precompiled, open-sourced, and ready-to-run AI models or get inspired by our community’s creative projects – all for free!"
      buttons={{
        primary: {
          text: "Get Started",
          url: "/register"
        },
        secondary: {
          text: "Learn More",
          url: "/about"
        }
      }}
      image={{
        src: "/hero-image.jpeg", // Make sure to add an image to your public folder
        alt: "Minimis AI Platform Interface"
      }}
    />
  );
}
