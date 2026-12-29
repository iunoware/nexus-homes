"use client";

import Image from "next/image";
import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const featuredWork = [
  {
    number: "01",
    title: "Land Plots",
    description:
      "Discover residential plots in promising locations, perfect for building your dream home or securing a future investment.",
    image: "/images/about-04.jpg",
    alt: "Open land plots in a developing Indian landscape",
    position: "center",
  },
  {
    number: "02",
    title: "Villas",
    description:
      "Explore elegant independent villas that combine spacious living, modern comforts and privacy.",
    image: "/images/about-01.jpg",
    alt: "Modern independent villa surrounded by greenery",
    position: "center",
  },
  {
    number: "03",
    title: "Apartments",
    description:
      "Find thoughtfully designed apartments offering comfortable living spaces for individuals and families.",
    image: "/images/about-03.jpg",
    alt: "Contemporary residential apartment building",
    position: "center",
  },
  {
    number: "04",
    title: "Farm Houses",
    description:
      "Experience peaceful countryside living with beautiful farm houses surrounded by nature and open spaces.",
    image: "/images/about-02.jpg",
    alt: "Contemporary home set among lush greenery",
    position: "center",
  },
  {
    number: "05",
    title: "Commercial Plots",
    description:
      "Explore strategically located commercial plots with opportunities for business development and expansion.",
    image: "/images/about-04.jpg",
    alt: "Expansive land suitable for future development",
    position: "center",
  },
  {
    number: "06",
    title: "Commercial Complexes",
    description:
      "Discover commercial spaces designed to accommodate retail, office and business requirements.",
    image: "/images/about-03.jpg",
    alt: "Modern multi-storey building with commercial potential",
    position: "center",
  },
  {
    number: "07",
    title: "Farm Lands",
    description:
      "Find agricultural land opportunities suitable for farming, cultivation and long-term land ownership.",
    image: "/images/about-06.jpg",
    alt: "Cultivated farm land with green fields",
    position: "center",
  },
];

export default function FeaturedWork() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<HTMLElement[]>([]);

  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const media = gsap.matchMedia();
    let refreshFrame: number | undefined;
    const context = gsap.context(() => {
      media.add(
        "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
        () => {
          const stage = stageRef.current;
          const cards = cardRefs.current.filter(Boolean);

          if (!stage || cards.length !== featuredWork.length) return;

          gsap.set(cards, {
            scale: 1,
            transformOrigin: "center top",
            yPercent: 115, // was 105
          });
          gsap.set(cards[0], { yPercent: 0 });

          const timeline = gsap.timeline({
            scrollTrigger: {
              trigger: stage,
              start: "top top",
              end: () => `+=${window.innerHeight * 1.25 * (cards.length - 1)}`,
              pin: true,
              pinSpacing: true,
              scrub: 1,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          });

          cards.slice(1).forEach((card, index) => {
            timeline
              .to(card, { duration: 1, ease: "none", yPercent: 0 }, index)
              .to(
                cards[index],
                { duration: 1, ease: "none", scale: 0.94 },
                index,
              );
          });

          refreshFrame = requestAnimationFrame(() => ScrollTrigger.refresh());
        },
      );
    }, sectionRef);

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh, { once: true });

    return () => {
      window.removeEventListener("load", refresh);
      if (refreshFrame !== undefined) cancelAnimationFrame(refreshFrame);
      media.revert();
      context.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="featured-work-heading"
      className="relative w-full bg-background pt-[var(--spacing-section)] pb-0"
    >
      <div className="w-full">
        <h2
          id="featured-work-heading"
          className="text-center text-body font-body uppercase tracking-[0.16em] text-navy"
        >
          Featured Work
        </h2>

        <div
          ref={stageRef}
          className="relative mt-[clamp(3.5rem,8vw,7.5rem)] w-full md:h-svh md:min-h-[44rem] md:overflow-hidden motion-reduce:md:h-auto motion-reduce:md:min-h-0 motion-reduce:md:overflow-visible"
        >
          {featuredWork.map((work, index) => (
            <article
              key={work.number}
              ref={(element) => {
                if (element) cardRefs.current[index] = element;
              }}
              className={`relative grid w-full grid-cols-[minmax(4.5rem,0.38fr)_minmax(0,1fr)] gap-x-[clamp(1.5rem,5vw,6rem)] bg-background px-[var(--spacing-gutter)] pt-20 pb-8 sm:pt-24 sm:pb-10 md:absolute md:inset-0 md:h-full md:min-h-[44rem] lg:pt-28 lg:pb-14 motion-reduce:md:static motion-reduce:md:min-h-0 ${
                index === 0
                  ? ""
                  : "shadow-[0_-1.5rem_2.5rem_rgb(17_19_24_/_0.05)]"
              }`}
              style={{ zIndex: index + 1 }}
            >
              <p
                aria-hidden="true"
                className="font-heading text-[clamp(4.75rem,13vw,12rem)] font-normal leading-[0.72] tracking-[-0.09em] text-navy"
              >
                {work.number}
              </p>

              <div className="min-w-0">
                <h3 className="text-h3 font-normal tracking-[-0.05em] text-navy">
                  {work.title}
                </h3>

                <div className="relative mt-[clamp(1.5rem,3vw,2.75rem)] aspect-[16/9] w-full max-w-[780px] overflow-hidden bg-border">
                  <Image
                    src={work.image}
                    alt={work.alt}
                    fill
                    sizes="(max-width: 640px) 72vw, (max-width: 1024px) 76vw, 68vw"
                    className="object-cover transition-transform duration-700 ease-out hover:scale-110"
                    style={{ objectPosition: work.position }}
                  />
                </div>

                <p className="mt-5 max-w-[60ch] text-base leading-[1.8] text-muted sm:mt-6 lg:text-xl">
                  {work.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
