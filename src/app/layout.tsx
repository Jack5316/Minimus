import { Metadata } from "next";
import { Space_Mono, Silkscreen } from "next/font/google";
import "./globals.css";
import { Navbar1 } from "@/components/Navbar1";
import { Footer2 } from "@/components/Footer2";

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

export const metadata: Metadata = {
  title: {
    default: "Minimis: AI Learining Platform",
    template: "%s | Minimis",
  },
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
              { title: "AI Models", url: "/models" },
              { title: "Community Creations", url: "/creations" },
              { title: "Help & FAQs", url: "/help" },
              { title: "About", url: "/about" },
              { title: "Contact", url: "/contact" },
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
      </body>
    </html>
  );
}
