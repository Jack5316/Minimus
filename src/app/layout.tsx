import { Space_Mono, Silkscreen } from "next/font/google";
import "./globals.css";
import Navbar1 from "@/components/Navbar1";
import { Footer2 } from "@/components/Footer2";
import { Toaster } from "@/components/ui/sonner";
import { Sparkles, Lightbulb, Upload, Users, Mail } from "lucide-react";

const spaceMono = Space_Mono({
  weight: ['400', '700'],
  subsets: ['latin'],
  variable: '--font-space-mono',
});

const silkscreen = Silkscreen({
  weight: ['400'],
  subsets: ['latin'],
  variable: '--font-silkscreen',
});

export const metadata = {
  title: "Minimis - AI For Everyone",
  description: "Explore AI models and learn how they work!",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        className={`${spaceMono.variable} ${silkscreen.variable} antialiased`}
        suppressHydrationWarning
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Navbar1
            logo={{
              url: "/",
              src: "/logo.png", // Make sure this logo exists in your public folder
              alt: "Minimis Logo",
              title: ""
            }}
            menu={[
              {
                title: "Explore",
                url: "#",
                items: [
                  {
                    title: "AI Models",
                    description: "Selection of AI Models, ready to use and open source",
                    icon: <Lightbulb className="size-5 shrink-0" />,
                    url: "/models",
                  },
                  {
                    title: "Creations",
                    description: "Community-made creations powered by AI models",
                    icon: <Sparkles className="size-5 shrink-0" />,
                    url: "/creations",
                  },
                ],
              },
              {
                title: "Contribute",
                url: "#",
                items: [
                  {
                    title: "Upload Model",
                    description: "Share your AI model with the community",
                    icon: <Upload className="size-5 shrink-0" />,
                    url: "/models/upload",
                  },
                  {
                    title: "Upload Your Creation",
                    description: "Showcase what you've built with AI",
                    icon: <Upload className="size-5 shrink-0" />,
                    url: "/creations/upload",
                  },
                ],
              },
              {
                title: "About",
                url: "#",
                items: [
                  {
                    title: "About Minimis",
                    description: "Learn about our mission and why Minimis was created",
                    icon: <Users className="size-5 shrink-0" />,
                    url: "/about",
                  },
                  {
                    title: "Contact",
                    description: "Reach out to us to share your thoughts or feedback",
                    icon: <Mail className="size-5 shrink-0" />,
                    url: "/contact",
                  },
                ],
              },
              {
                title: "Help & FAQs",
                url: "/help",
              },
            ]}
            auth={{
              login: { text: "Login", url: "/login" },
              signup: { text: "Sign Up", url: "/signup" }
            }}
          />
          <main>
            {children}
          </main>
        </div>
        <div className="bg-slate-900 text-slate-50"> {/* Dark background wrapper */}
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Footer2 />
          </div>
        </div>
        <Toaster richColors />
      </body>
    </html>
  );
}
