import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";
import Image from "next/image";

const About4 = () => {
  return (
    <section className="py-32">
      <div className="container">
        <div className="mx-auto flex max-w-screen-md flex-col gap-8 pb-28 text-center">
          <h1 className="text-4xl font-semibold md:text-7xl">
            About Minimis
          </h1>
          <p className="text-xl font-medium text-muted-foreground">
            An open, free, and easy‑to‑use AI platform built for UK schools and students (ages 7–18) by UCL students.
          </p>
        </div>
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          <div className="flex items-center justify-center bg-white/5 p-8 rounded-md">
            <div
              className="flex items-center justify-center w-full max-h-80 rounded-md"
              style={{ backgroundColor: "#4FC3F7", aspectRatio: "1/1" }}
            >
              <div className="flex flex-col items-center">
                <span className="text-7xl mb-4">👩‍🏫</span>
                <span className="text-xl font-medium text-white">Teachers</span>
              </div>
            </div>
          </div>
          <div className="flex items-center justify-center bg-white/5 p-8 rounded-md">
            <Image
              src="/University_College_London_logo.svg.png"
              alt="UCL"

              width={800} // Set a specific width
              height={200} // Set a specific height

              className="max-h-80 w-full object-cover"
            />
            {/* <img
              src="/University_College_London_logo.svg.png"
              alt="UCL"
              className="max-h-80 w-full object-cover"
            /> */}
          </div>
          <div className="flex items-center justify-center bg-white/5 p-8 rounded-md">
            <div
              className="flex items-center justify-center w-full max-h-80 rounded-md"
              style={{ backgroundColor: "#81C784", aspectRatio: "1/1" }}
            >
              <div className="flex flex-col items-center">
                <span className="text-7xl mb-4">👨‍🎓</span>
                <span className="text-xl font-medium text-white">Students</span>
              </div>
            </div>
          </div>
          <div className="flex items-center justify-center bg-white/5 p-8 rounded-md">
            <Image

                src="/IBM_logo.svg.png"
                alt="IBM"
                width={800} // Set a specific width
                height={200} // Set a specific height
                className="max-h-80 w-full object-cover"
              />
            {/* <img

              src="/IBM_logo.svg.png"
              alt="IBM"
              width={400}
              height={400}
              className="max-h-80 w-full object-cover"
            /> */}
          </div>
          <div className="flex items-center justify-center bg-white/5 p-8 rounded-md">
            <div
              className="flex items-center justify-center w-full max-h-80 rounded-md"
              style={{ backgroundColor: "#9575CD", aspectRatio: "1/1" }}
            >
              <div className="flex flex-col items-center">
                <span className="text-7xl mb-4">🌐</span>
                <span className="text-xl font-medium text-white">Community</span>
              </div>
            </div>
          </div>
          <div className="flex items-center justify-center bg-white/5 p-8 rounded-md">
            <Image

              src="/Intel_logo_2023.svg.png"
              alt="Intel"
              width={800} // Set a specific width
              height={200} // Set a specific height
              className="max-h-80 w-full object-cover"
              />
            {/* <img

              src="/Intel_logo_2023.svg.png"
              alt="Intel"
              width={400}
              height={400}
              className="max-h-80 w-full object-cover"
            /> */}
          </div>
        </div>
        <div className="mx-auto grid max-w-screen-lg gap-28 py-28 md:grid-cols-2">
          <div>
            <h2 className="mb-5 text-4xl font-semibold">Why Minimis</h2>
            <p className="text-xl leading-8 font-medium text-muted-foreground">
              Across the UK, many schools lack funding or infrastructure for AI. Minimis bridges the computing divide by removing fees and complexity—so that everyone can benefit from AI. Our built‑in community moderation ensures a safe space for sharing, feedback and collaboration.
            </p>
          </div>
          <div>
            <h2 className="mb-5 text-4xl font-semibold">Our Mission</h2>
            <p className="text-xl leading-8 font-medium text-muted-foreground">
              Minimis makes AI education free, local and simple. We host lightweight, pre‑compiled models that run on any standard PC—no costly APIs or high‑end hardware needed. Backed by UCL and partners IBM and Intel, we empower students (7–18) and teachers across the UK to explore, teach and build with AI, regardless of technical background.
            </p>
          </div>
        </div>
        <div className="mx-auto grid max-w-screen-lg gap-28 py-10 md:grid-cols-2">
          <div>
            <h2 className="mb-5 text-4xl font-semibold">What You Can Do</h2>
            <p className="text-xl leading-8 font-medium text-muted-foreground">
              <strong>Teachers:</strong> Incorporate models into the classroom or experiment with community creations.
              <br /><br />
              <strong>Students:</strong> Download and run pre‑compiled models, share your creations, and get help from the community.
              <br /><br />
              <strong>University Partners:</strong> Contribute tutorials and research, and contribute to the development of Minimis.
            </p>
          </div>
          <div>
            <h2 className="mb-5 text-4xl font-semibold">Our Partners</h2>
            <p className="text-xl leading-8 font-medium text-muted-foreground">
              In partnership with IBM and Intel, we optimise model performance, ensure cross‑platform compatibility, and tap into world‑class research. Their expertise keeps Minimis at the forefront of accessible, classroom‑friendly AI.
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
