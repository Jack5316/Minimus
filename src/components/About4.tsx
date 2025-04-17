import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Plus } from "lucide-react";

const About4 = () => {
  return (
    <section className="py-32">
      <div className="container">
        <div className="mx-auto flex max-w-screen-md flex-col gap-8 pb-28 text-center">
          <h1 className="text-4xl font-semibold md:text-7xl">
            About Minimis
          </h1>
          <p className="text-xl font-medium text-muted-foreground">
            An open, free, and easy‑to‑use AI learning platform built for UK schools and students (ages 7–18).
          </p>
        </div>
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          <img
            src="https://shadcnblocks.com/images/block/placeholder-1.svg"
            alt="placeholder"
            className="max-h-80 w-full object-cover"
          />
          <img
            src="https://shadcnblocks.com/images/block/placeholder-2.svg"
            alt="placeholder"
            className="max-h-80 w-full object-cover"
          />
          <img
            src="https://shadcnblocks.com/images/block/placeholder-3.svg"
            alt="placeholder"
            className="max-h-80 w-full object-cover"
          />
          <img
            src="https://shadcnblocks.com/images/block/placeholder-4.svg"
            alt="placeholder"
            className="max-h-80 w-full object-cover"
          />
          <img
            src="https://shadcnblocks.com/images/block/placeholder-5.svg"
            alt="placeholder"
            className="max-h-80 w-full object-cover"
          />
          <img
            src="https://shadcnblocks.com/images/block/placeholder-6.svg"
            alt="placeholder"
            className="max-h-80 w-full object-cover"
          />
        </div>
        <div className="mx-auto grid max-w-screen-lg gap-28 py-28 md:grid-cols-2">
          <div>
            <h2 className="mb-5 text-4xl font-semibold">Our Mission</h2>
            <p className="text-xl leading-8 font-medium text-muted-foreground">
              Minimis makes AI education free, local and simple. We host lightweight, pre‑compiled models that run on any standard PC—no costly APIs or high‑end hardware needed. Backed by UCL and partners IBM, Intel and Microsoft, we empower students (7–18) and teachers across the UK to explore, teach and build with AI, regardless of technical background.
            </p>
          </div>
          <div>
            <h2 className="mb-5 text-4xl font-semibold">Why Minimis Matters</h2>
            <p className="text-xl leading-8 font-medium text-muted-foreground">
              Across the UK, many schools lack funding or infrastructure for AI. Minimis bridges that digital divide by removing fees and complexity—so every learner can experience AI as creators, not just consumers. Our built‑in community moderation ensures a safe space for sharing, feedback and collaboration.
            </p>
          </div>
        </div>
        <div className="mx-auto grid max-w-screen-lg gap-28 py-10 md:grid-cols-2">
          <div>
            <h2 className="mb-5 text-4xl font-semibold">What You Can Do</h2>
            <p className="text-xl leading-8 font-medium text-muted-foreground">
              <strong>Teachers:</strong> Launch hands‑on demos, track progress, and curate lesson modules.
              <br /><br />
              <strong>Students:</strong> Run models through no‑code guides, share projects, and get AI‑powered help.
              <br /><br />
              <strong>University Partners:</strong> Contribute tutorials and research, and access real‑world adoption analytics.
            </p>
          </div>
          <div>
            <h2 className="mb-5 text-4xl font-semibold">Our Technology Partners</h2>
            <p className="text-xl leading-8 font-medium text-muted-foreground">
              In partnership with Microsoft, IBM and Intel, we optimise model performance, ensure cross‑platform compatibility, and tap into world‑class research. Their expertise keeps Minimis at the forefront of accessible, classroom‑friendly AI.
            </p>
          </div>
        </div>
        <div className="mx-auto flex max-w-screen-lg flex-col items-center justify-between gap-8 rounded-2xl bg-muted/50 p-14 text-center md:flex-row md:text-left">
          <h3 className="text-3xl font-semibold">
            Ready to Contribute?
            <br />
            <span className="text-lg font-normal text-muted-foreground mt-2 block">
              invite educators, developers and institutions to share tutorials, models and ideas.
            </span>
          </h3>
          <Button asChild className="shrink-0">
              <Link href="/signup">
                  Join the Community
              </Link>
          </Button>
        </div>
      </div>
    </section>
  );
};

export { About4 };
