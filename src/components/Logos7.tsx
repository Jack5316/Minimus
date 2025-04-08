"use client";

import Image from "next/image";

const ITEMS = [
  {
    name: "IBM",
    src: "/IBM_logo.svg.png",
    width: 144,
    height: 64,
    href: "https://www.ibm.com",
  },
  {
    name: "Intel",
    src: "/Intel_logo_2023.svg.png",
    width: 144,
    height: 64,
    href: "https://www.intel.com",
  },
  {
    name: "UCL",
    src: "/University_College_London_logo.svg.png",
    width: 144,
    height: 64,
    href: "https://www.ucl.ac.uk",
  },
  // Repeat the logos to fill the space
  {
    name: "IBM",
    src: "/IBM_logo.svg.png",
    width: 144,
    height: 64,
    href: "https://www.ibm.com",
  },
  {
    name: "Intel",
    src: "/Intel_logo_2023.svg.png",
    width: 144,
    height: 64,
    href: "https://www.intel.com",
  },
  {
    name: "UCL",
    src: "/University_College_London_logo.svg.png",
    width: 144,
    height: 64,
    href: "https://www.ucl.ac.uk",
  },
];

const Logos7 = () => {
  return (
    <div className="relative w-screen left-[50%] right-[50%] -ml-[50vw] -mr-[50vw]">
      <section className="overflow-hidden bg-muted py-32 dark:bg-muted">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-xl font-semibold tracking-tight text-balance lg:text-3xl">
            In Collaboration With
            <br />
            <span className="text-muted-foreground">
              Our Industry Partners
            </span>
          </h2>
        </div>

        <div className="relative mt-10">
          <div className="flex w-full">
            {/* First marquee group */}
            <div className="flex shrink-0 animate-marquee items-center gap-12">
              {ITEMS.map((logo, index) => (
                <a href={logo.href} target="_blank" key={index} className="p-6">
                  <div className="relative" style={{ width: logo.width, height: logo.height }}>
                    <Image
                      src={logo.src}
                      alt={logo.name}
                      fill
                      className="object-contain transition-opacity hover:opacity-70"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    />
                  </div>
                </a>
              ))}
            </div>
            {/* Second marquee group */}
            <div className="flex shrink-0 animate-marquee items-center gap-12">
              {ITEMS.map((logo, index) => (
                <a href={logo.href} target="_blank" key={`second-${index}`} className="p-6">
                  <div className="relative" style={{ width: logo.width, height: logo.height }}>
                    <Image
                      src={logo.src}
                      alt={logo.name}
                      fill
                      className="object-contain transition-opacity hover:opacity-70"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    />
                  </div>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export { Logos7 };
