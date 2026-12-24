"use client";

import Image from "next/image";
import Link from "next/link";
import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import aerialImage from "../../../public/images/pa-brothers-nagar-aerial.webp";
import entranceImage from "../../../public/images/pa-brothers-nagar-entrance.webp";
import communityImage from "../../../public/images/pa-brothers-nagar-community.webp";
import { Button } from "../../components/ui/button";

export function FeaturedDevelopment() {
  const section = useRef<HTMLElement>(null);
  const mainPhoto = useRef<HTMLDivElement>(null);
  const rightPhotos = useRef<HTMLDivElement>(null);
  const aerial = useRef<HTMLImageElement>(null);
  const entrance = useRef<HTMLImageElement>(null);
  const community = useRef<HTMLImageElement>(null);

  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const media = gsap.matchMedia();
    media.add(
      "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
      () => {
        gsap.set(mainPhoto.current, { width: "100%" });
        gsap.set(rightPhotos.current, { clipPath: "inset(0 0 0 100%)" });
        gsap.set([aerial.current, entrance.current, community.current], {
          scale: 1.045,
          transformOrigin: "center center",
        });

        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: section.current,
            start: "top 72%",
            end: "bottom 24%",
            scrub: 0.7,
            invalidateOnRefresh: true,
          },
        });

        timeline
          .to(mainPhoto.current, { width: "65%", ease: "none" }, 0)
          .to(
            rightPhotos.current,
            { clipPath: "inset(0 0 0 0%)", ease: "none" },
            0,
          )
          .to(
            [aerial.current, entrance.current, community.current],
            { scale: 1, ease: "none" },
            0,
          );
      },
    );

    return () => media.revert();
  }, []);

  return (
    <section
      ref={section}
      aria-labelledby="featured-development-title"
      className="relative min-h-svh overflow-hidden bg-navy text-white lg:h-svh"
    >
      <div className="mx-auto flex min-h-svh max-w-site flex-col px-gutter pb-8 pt-24 lg:h-full lg:min-h-0 lg:justify-center lg:pb-6 lg:pt-[max(5.5rem,11svh)]">
        <header className="mb-5 flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
          <div className="min-w-0 flex-1">
            <p className="mb-2 text-xs uppercase tracking-[.17em] text-gold">
              Featured Development
            </p>
            <h2
              id="featured-development-title"
              className="m-0 text-[clamp(2.5rem,5.2vw,4.5rem)] font-normal leading-[.98] tracking-[-.045em] text-white"
            >
              PA Brothers Nagar
            </h2>
          </div>

          <dl className="grid w-full gap-x-7 gap-y-3 sm:grid-cols-2 lg:w-auto lg:max-w-[39rem] lg:grid-cols-3">
            <div>
              <dt className="mb-1 text-[10px] uppercase tracking-[.14em] text-white/60">
                Location
              </dt>
              <dd className="m-0 text-sm leading-snug text-white">
                Tirunelveli, Tamil Nadu
              </dd>
            </div>
            <div>
              <dt className="mb-1 text-[10px] uppercase tracking-[.14em] text-white/60">
                Property type
              </dt>
              <dd className="m-0 text-sm leading-snug text-white">
                Residential plotted development
              </dd>
            </div>
            <div>
              <dt className="mb-1 text-[10px] uppercase tracking-[.14em] text-white/60">
                Status
              </dt>
              <dd className="m-0 flex items-center gap-2 text-sm leading-snug text-white">
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-gold"
                />
                Ongoing
              </dd>
            </div>
          </dl>
        </header>

        <div className="nh-development__composition relative isolate aspect-[1.38] w-full overflow-hidden bg-white/10 lg:h-[min(42svh,28rem)] lg:aspect-auto">
          <div
            ref={mainPhoto}
            className="absolute inset-y-0 left-0 z-10 w-[65%] overflow-hidden"
          >
            <Image
              ref={aerial}
              src={aerialImage}
              alt="Aerial view of the PA Brothers Nagar residential development"
              fill
              priority
              sizes="(max-width: 1023px) 65vw, 65vw"
              className="object-cover"
            />
          </div>

          <div
            ref={rightPhotos}
            className="absolute inset-y-0 left-[65%] right-0 z-20 flex flex-col gap-2 pl-2"
          >
            <div className="relative min-h-0 flex-1 overflow-hidden">
              <Image
                ref={entrance}
                src={entranceImage}
                alt="Entrance to PA Brothers Nagar"
                fill
                sizes="(max-width: 1023px) 35vw, 35vw"
                className="object-cover"
              />
            </div>
            <div className="relative min-h-0 flex-1 overflow-hidden">
              <Image
                ref={community}
                src={communityImage}
                alt="Internal view of the PA Brothers Nagar development"
                fill
                sizes="(max-width: 1023px) 35vw, 35vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>

        <div className="mt-3 flex flex-col gap-4 border-t border-white/20 pt-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-[58ch]">
            <p className="mb-2 text-[10px] uppercase tracking-[.14em] text-white/60">
              Conceptual imagery
            </p>
            <p className="m-0 text-sm leading-[1.65] text-white/80">
              A new beginning awaits in Tirunelveli. Discover PA Brothers Nagar,
              a residential plotted development by Nexus Homes.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-x-7 gap-y-4">
            <Link
              href="/properties?type=plots"
              className="inline-flex min-h-11 items-center gap-3 text-sm text-white underline decoration-gold underline-offset-[7px] transition-colors hover:text-gold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold motion-reduce:transition-none"
            >
              Explore Project
              <svg
                className="size-4"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M3 13 13 3M5 3h8v8"
                  stroke="currentColor"
                  strokeWidth="1.25"
                />
              </svg>
            </Link>
            <Button href="/contact" variant="inverse" className="min-h-13">
              Book a Site Visit
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
