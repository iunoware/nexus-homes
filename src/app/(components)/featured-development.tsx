"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import aerialImage from "../../../public/images/pa-brothers-nagar-aerial.webp";
import { Container } from "../../components/ui/container";

const featuredProject = {
  label: "Featured Project",
  title: "PA Brothers Nagar",
  description:
    "A new beginning awaits in Tirunelveli. Discover PA Brothers Nagar, a residential plotted development by Nexus Homes.",
  href: "/properties?type=plots",
  image: {
    src: aerialImage,
    alt: "Aerial view of the PA Brothers Nagar residential plotted development in Tirunelveli",
  },
  details: [
    { label: "Category", value: "Residential plotted development" },
    { label: "Date", value: "Ongoing · 2026" },
    { label: "Photos", value: "3 photos" },
  ],
} as const;

export function FeaturedDevelopment() {
  const sectionRef = useRef<HTMLElement>(null);
  const imageRevealRef = useRef<HTMLDivElement>(null);
  const imageScaleRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLParagraphElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const descriptionRef = useRef<HTMLParagraphElement>(null);
  const detailsRef = useRef<HTMLDListElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const section = sectionRef.current;
      const imageReveal = imageRevealRef.current;
      const imageScale = imageScaleRef.current;
      const label = labelRef.current;
      const title = titleRef.current;
      const description = descriptionRef.current;
      const rows = detailsRef.current
        ? Array.from(detailsRef.current.children)
        : [];
      const cta = ctaRef.current;

      if (!section || !imageReveal || !imageScale) return;

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top 82%",
          once: true,
        },
        defaults: { ease: "power3.out" },
      });

      timeline
        .from(
          imageReveal,
          {
            clipPath: "inset(0 100% 0 0)",
            duration: 1,
            ease: "power3.inOut",
            clearProps: "clipPath",
          },
          0,
        )
        .from(
          imageScale,
          {
            scale: 1.07,
            duration: 1.2,
            transformOrigin: "center center",
            clearProps: "transform",
          },
          0,
        );

      if (label) {
        timeline.from(
          label,
          {
            autoAlpha: 0,
            duration: 0.5,
            clearProps: "opacity,visibility",
          },
          0.18,
        );
      }

      if (title) {
        timeline.from(
          title,
          {
            y: 22,
            autoAlpha: 0,
            duration: 0.7,
            clearProps: "transform,opacity,visibility",
          },
          0.26,
        );
      }

      if (description) {
        timeline.from(
          description,
          {
            y: 14,
            autoAlpha: 0,
            duration: 0.6,
            clearProps: "transform,opacity,visibility",
          },
          0.4,
        );
      }

      if (rows.length > 0) {
        timeline.from(
          rows,
          {
            y: 10,
            autoAlpha: 0,
            duration: 0.5,
            stagger: 0.08,
            clearProps: "transform,opacity,visibility",
          },
          0.5,
        );
      }

      if (cta) {
        timeline.from(
          cta,
          {
            y: 8,
            autoAlpha: 0,
            duration: 0.5,
            clearProps: "transform,opacity,visibility",
          },
          0.74,
        );
      }
    });

    return () => media.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="featured-project"
      aria-labelledby="featured-project-title"
      className="overflow-x-clip bg-background py-section text-navy"
    >
      <Container>
        <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] md:gap-10 lg:grid-cols-[minmax(0,65fr)_minmax(0,35fr)] lg:gap-14 xl:gap-16">
          <div ref={imageRevealRef} className="w-full overflow-hidden">
            <Link
              href={featuredProject.href}
              aria-label={`View ${featuredProject.title} project`}
              className="group relative block aspect-[4/3] w-full overflow-hidden bg-border focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold sm:aspect-[16/10]"
            >
              <div ref={imageScaleRef} className="relative size-full">
                <Image
                  src={featuredProject.image.src}
                  alt={featuredProject.image.alt}
                  fill
                  sizes="(max-width: 767px) calc(100vw - 40px), (max-width: 1023px) 58vw, (max-width: 1440px) 60vw, 811px"
                  className="object-cover transition-transform duration-700 ease-smooth group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                />
              </div>
            </Link>
          </div>

          <div className="flex flex-col justify-center">
            <p
              ref={labelRef}
              className="mb-4 text-eyebrow font-medium uppercase tracking-[0.18em] text-muted"
            >
              {featuredProject.label}
            </p>

            <h2
              ref={titleRef}
              id="featured-project-title"
              className="text-balance font-heading text-[clamp(2rem,3.3vw,3rem)] font-normal leading-[1.08] tracking-[-0.03em] text-navy"
            >
              {featuredProject.title}
            </h2>

            <p
              ref={descriptionRef}
              className="mt-5 max-w-[38ch] text-body leading-[1.7] text-muted"
            >
              {featuredProject.description}
            </p>

            <dl ref={detailsRef} className="mt-8">
              {featuredProject.details.map((detail) => (
                <div
                  key={detail.label}
                  className="flex items-baseline justify-between gap-4 border-t border-border py-3.5"
                >
                  <dt className="shrink-0 text-eyebrow uppercase tracking-[0.14em] text-muted">
                    {detail.label}
                  </dt>
                  <dd className="m-0 text-right text-small leading-snug text-navy tabular-nums">
                    {detail.value}
                  </dd>
                </div>
              ))}
            </dl>

            <div ref={ctaRef} className="mt-7">
              <Link
                href={featuredProject.href}
                className="group inline-flex min-h-11 items-center gap-2.5 text-small font-medium tracking-[0.01em] text-navy transition-colors duration-300 ease-smooth hover:text-royal-blue focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold motion-reduce:transition-none"
              >
                <span>View the project</span>
                <svg
                  className="size-4 transition-transform duration-300 ease-smooth group-hover:translate-x-1.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                  viewBox="0 0 16 16"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M2.5 8h10.5M9 4l4 4-4 4"
                    stroke="currentColor"
                    strokeWidth="1.25"
                  />
                </svg>
              </Link>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
