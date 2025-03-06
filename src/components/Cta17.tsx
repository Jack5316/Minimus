import { Button } from "@/components/ui/button";
import Link from "next/link";

const Cta17 = () => {
  return (
    <section className="py-32">
      <div className='flex items-center justify-center border bg-[url("https://shadcnblocks.com/images/block/circles.svg")] bg-cover bg-center py-20 text-center md:p-20'>
        <div className="container">
          <div className="mx-auto max-w-screen-md">
            <h1 className="mb-4 text-3xl font-semibold text-balance md:text-5xl">
              Ready to Start Your AI Journey?
            </h1>
            <p className="md:text-lg">
              Join our community and explore pre-trained AI models that are ready to run on your computer.
              No complex setup required – just download and start creating!
            </p>
            <div className="mt-11 flex flex-col justify-center gap-2 sm:flex-row">
              <Button asChild size="lg">
                <Link href="/models">Explore Our Models</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/about">Learn More About Minimis</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export { Cta17 };
