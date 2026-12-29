"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import entranceImage from "../../../public/images/pa-brothers-nagar-entrance.webp";
import plotsImage from "../../../public/images/category-plots.webp";
import communityAvenueImage from "../../../public/images/brand-community.webp";
import villasImage from "../../../public/images/category-villas.webp";
import closingCommunityImage from "../../../public/images/pa-brothers-nagar-community.webp";
import { Container } from "../../components/ui/container";

const sectionIntro = {
  label: "Why Nexus Homes",
  headlineLines: [
    "Not just places.",
    "A foundation for",
    "everything ahead.",
  ],
  supportingText:
    "Every development begins with a vision. At Nexus Homes, we bring experience, thoughtful planning and a commitment to creating places that hold lasting value.",
} as const;

const principles = [
  {
    number: "01",
    title: "Experience That Matters",
    description:
      "With over 13 years of experience in real estate, we understand the importance of choosing the right place and making informed decisions.",
    caption: "Architectural permanence, built over 13+ years",
    image: {
      src: entranceImage,
      alt: "Stone and timber entrance gateway of PA Brothers Nagar in warm daylight",
    },
    desktopIndentClass: "lg:pl-0",
    headingSizeClass: "text-[clamp(1.65rem,2.75vw,2.6rem)]",
    stageFrameClass: "w-full aspect-[4/3]",
    mobileAspectClass: "aspect-[4/3]",
    tabletLayout: "image-right",
  },
  {
    number: "02",
    title: "Thoughtfully Planned",
    description:
      "Every development is approached with careful consideration of location, planning and the possibilities it creates for the future.",
    caption: "Deliberate geometry, roads and green corridors",
    image: {
      src: plotsImage,
      alt: "Curved paved avenue through landscaped residential plots at golden hour",
    },
    desktopIndentClass: "lg:pl-[10%]",
    headingSizeClass: "text-[clamp(1.5rem,2.3vw,2.15rem)]",
    stageFrameClass: "w-[96%] aspect-[16/10]",
    mobileAspectClass: "aspect-[16/10]",
    tabletLayout: "image-left",
  },
  {
    number: "03",
    title: "Built on Transparency",
    description:
      "We believe strong relationships begin with honest communication, clarity and a straightforward approach at every stage.",
    caption: "Open communication and clear sightlines at every stage",
    image: {
      src: communityAvenueImage,
      alt: "Sunlit stone walkway bordered by mature trees along a quiet residential avenue",
    },
    desktopIndentClass: "lg:pl-[2%]",
    headingSizeClass: "text-[clamp(1.6rem,2.55vw,2.4rem)]",
    stageFrameClass: "w-[78%] aspect-[4/5]",
    mobileAspectClass: "aspect-[4/5]",
    tabletLayout: "image-right",
  },
  {
    number: "04",
    title: "Beyond the Investment",
    description:
      "We look beyond the present value of a property to the opportunities, experiences and possibilities it can create over time.",
    caption: "Spaces crafted for everyday living and lasting value",
    image: {
      src: villasImage,
      alt: "Contemporary stone and timber residence surrounded by lush garden greenery at dusk",
    },
    desktopIndentClass: "lg:pl-[12%]",
    headingSizeClass: "text-[clamp(1.5rem,2.35vw,2.2rem)]",
    stageFrameClass: "w-full aspect-[3/2]",
    mobileAspectClass: "aspect-[3/2]",
    tabletLayout: "image-left",
  },
] as const;

const closingStatement = {
  headline: "Great places begin with great vision.",
  ctaLabel: "Discover the Nexus approach",
  ctaHref: "/about",
  image: {
    src: closingCommunityImage,
    alt: "Tree-lined residential avenue leading toward distant hills under a golden sunset sky",
  },
} as const;

export function WhyNexusHomes() {
  const sectionRef = useRef<HTMLElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const introLabelRef = useRef<HTMLParagraphElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const introCopyRef = useRef<HTMLParagraphElement>(null);
  const principlesListRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const layerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const closingRef = useRef<HTMLDivElement>(null);
  const closingMaskRef = useRef<HTMLDivElement>(null);
  const closingParallaxRef = useRef<HTMLDivElement>(null);
  const closingTextRef = useRef<HTMLDivElement>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isInteracting, setIsInteracting] = useState(false);
  const previousActiveRef = useRef(0);
  const zCounterRef = useRef(10);

  // Desktop interactive clip-path image transition
  useEffect(() => {
    const nextIndex = activeIndex;
    const prevIndex = previousActiveRef.current;
    if (nextIndex === prevIndex) return;
    previousActiveRef.current = nextIndex;

    const nextLayer = layerRefs.current[nextIndex];
    const prevLayer = layerRefs.current[prevIndex];
    if (!nextLayer) return;

    const nextImg = nextLayer.querySelector("img");
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    zCounterRef.current += 1;
    const nextZ = zCounterRef.current;

    gsap.killTweensOf(nextLayer);
    if (nextImg) gsap.killTweensOf(nextImg);

    if (reduceMotion) {
      layerRefs.current.forEach((layer, idx) => {
        if (!layer) return;
        gsap.set(layer, {
          zIndex: idx === nextIndex ? nextZ : 1,
          autoAlpha: idx === nextIndex ? 1 : 0,
          clipPath: "inset(0% 0% 0% 0%)",
        });
      });
      if (nextImg) gsap.set(nextImg, { scale: 1 });
      return;
    }

    gsap.set(nextLayer, {
      zIndex: nextZ,
      autoAlpha: 1,
      clipPath: "inset(100% 0% 0% 0%)",
    });

    const timeline = gsap.timeline({
      onComplete: () => {
        if (prevLayer && prevLayer !== nextLayer) {
          gsap.set(prevLayer, { autoAlpha: 0 });
        }
      },
    });

    timeline.to(
      nextLayer,
      {
        clipPath: "inset(0% 0% 0% 0%)",
        duration: 0.78,
        ease: "power3.inOut",
      },
      0,
    );

    if (nextImg) {
      timeline.fromTo(
        nextImg,
        { scale: 1.07 },
        { scale: 1, duration: 1.05, ease: "power3.out" },
        0,
      );
    }

    return () => {
      timeline.kill();
    };
  }, [activeIndex]);

  // Scroll-triggered entrance & closing parallax animations
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const media = gsap.matchMedia();

    // Shared animations for all viewports when motion is allowed
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const intro = introRef.current;
      const introLabel = introLabelRef.current;
      const headline = headlineRef.current;
      const introCopy = introCopyRef.current;

      if (intro) {
        const lines = headline
          ? Array.from(headline.querySelectorAll("[data-headline-line]"))
          : [];

        const introTl = gsap.timeline({
          scrollTrigger: {
            trigger: intro,
            start: "top 90%",
            once: true,
          },
          defaults: { ease: "power3.out" },
        });

        if (introLabel) {
          introTl.from(
            introLabel,
            {
              autoAlpha: 0,
              y: 8,
              duration: 0.45,
              clearProps: "transform,opacity,visibility",
            },
            0,
          );
        }

        if (lines.length > 0) {
          introTl.from(
            lines,
            {
              yPercent: 105,
              duration: 0.72,
              stagger: 0.08,
              ease: "power4.out",
              clearProps: "transform",
            },
            0.08,
          );
        }

        if (introCopy) {
          introTl.from(
            introCopy,
            {
              y: 16,
              autoAlpha: 0,
              duration: 0.6,
              clearProps: "transform,opacity,visibility",
            },
            0.22,
          );
        }
      }

      // Staggered principle rows reveal
      const list = principlesListRef.current;
      if (list) {
        const items = Array.from(list.querySelectorAll("[data-principle-item]"));
        items.forEach((item) => {
          const num = item.querySelector("[data-principle-num]");
          const content = item.querySelector("[data-principle-copy]");
          const photo = item.querySelector("[data-principle-photo]");

          const rowTl = gsap.timeline({
            scrollTrigger: {
              trigger: item,
              start: "top 92%",
              once: true,
            },
            defaults: { ease: "power3.out" },
          });

          if (num) {
            rowTl.from(
              num,
              {
                y: 16,
                autoAlpha: 0,
                duration: 0.55,
                clearProps: "transform,opacity,visibility",
              },
              0,
            );
          }

          if (content) {
            rowTl.from(
              content,
              {
                y: 14,
                autoAlpha: 0,
                duration: 0.58,
                clearProps: "transform,opacity,visibility",
              },
              0.06,
            );
          }

          if (photo) {
            rowTl.from(
              photo,
              {
                clipPath: "inset(0 100% 0 0)",
                duration: 0.72,
                ease: "power3.inOut",
                clearProps: "clipPath",
              },
              0.08,
            );
          }
        });
      }

      // Closing architectural photograph reveal
      const closing = closingRef.current;
      const closingMask = closingMaskRef.current;
      const closingText = closingTextRef.current;

      if (closing && closingMask) {
        const closingTl = gsap.timeline({
          scrollTrigger: {
            trigger: closing,
            start: "top 92%",
            once: true,
          },
          defaults: { ease: "power3.out" },
        });

        closingTl.from(
          closingMask,
          {
            clipPath: "inset(7% 3% 7% 3%)",
            duration: 0.85,
            ease: "power3.inOut",
            clearProps: "clipPath",
          },
          0,
        );

        if (closingText) {
          closingTl.from(
            Array.from(closingText.children),
            {
              y: 20,
              autoAlpha: 0,
              duration: 0.65,
              stagger: 0.08,
              clearProps: "transform,opacity,visibility",
            },
            0.18,
          );
        }
      }
    });

    // Desktop-only stage reveal & subtle parallax (no parallax on mobile)
    media.add(
      "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
      () => {
        if (stageRef.current) {
          gsap.from(stageRef.current, {
            clipPath: "inset(0 0 100% 0)",
            duration: 0.8,
            ease: "power3.inOut",
            clearProps: "clipPath",
            scrollTrigger: {
              trigger: stageRef.current,
              start: "top 92%",
              once: true,
            },
          });
        }

        if (closingRef.current && closingParallaxRef.current) {
          gsap.fromTo(
            closingParallaxRef.current,
            { yPercent: -6, scale: 1.14 },
            {
              yPercent: 6,
              scale: 1.06,
              ease: "none",
              scrollTrigger: {
                trigger: closingRef.current,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            },
          );
        }
      },
    );

    return () => media.revert();
  }, []);

  const activePrinciple = principles[activeIndex];

  return (
    <section
      ref={sectionRef}
      id="why-nexus-homes"
      aria-labelledby="why-nexus-title"
      className="overflow-x-clip bg-background text-navy"
    >
      {/* Editorial Introduction */}
      <Container>
        <div
          ref={introRef}
          className="pt-[clamp(5.5rem,11vw,9.5rem)] pb-[clamp(3.5rem,6.5vw,5.5rem)]"
        >
          <p
            ref={introLabelRef}
            className="mb-[clamp(1.75rem,3vw,2.75rem)] text-eyebrow font-medium uppercase tracking-[0.2em] text-muted"
          >
            {sectionIntro.label}
          </p>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end lg:gap-x-10">
            <h2
              ref={headlineRef}
              id="why-nexus-title"
              className="font-heading text-[clamp(2.55rem,6.4vw,5.6rem)] font-normal leading-[0.98] tracking-[-0.04em] text-navy lg:col-span-8"
            >
              {sectionIntro.headlineLines.map((line) => (
                <span
                  key={line}
                  className="-mb-[0.08em] block overflow-hidden pb-[0.08em]"
                >
                  <span data-headline-line className="block">
                    {line}
                  </span>
                </span>
              ))}
            </h2>

            <p
              ref={introCopyRef}
              className="max-w-[36ch] text-body leading-[1.72] text-muted lg:col-span-4 lg:justify-self-end lg:pb-2"
            >
              {sectionIntro.supportingText}
            </p>
          </div>
        </div>
      </Container>

      {/* Four Core Principles — Asymmetric Editorial Composition */}
      <Container>
        <div className="border-t border-border pb-[clamp(5rem,10vw,9rem)]">
          <div className="grid grid-cols-1 lg:grid-cols-12 lg:items-start lg:gap-x-12 xl:gap-x-16">
            {/* Editorial Principle Sequence */}
            <div
              ref={principlesListRef}
              onMouseLeave={() => setIsInteracting(false)}
              className="lg:col-span-7"
            >
              {principles.map((principle, index) => {
                const isActive = activeIndex === index;
                const isDimmed = isInteracting && !isActive;

                return (
                  <article
                    key={principle.number}
                    data-principle-item
                    className={`border-b border-border py-[clamp(2.25rem,4.5vw,3.75rem)] transition-opacity duration-500 ease-smooth motion-reduce:transition-none ${
                      isDimmed ? "lg:opacity-40" : "lg:opacity-100"
                    }`}
                  >
                    {/* Desktop & Mobile Header Trigger */}
                    <div
                      className={`grid grid-cols-1 gap-7 md:grid-cols-12 md:items-center md:gap-8 lg:block ${principle.desktopIndentClass}`}
                    >
                      {/* Text column (alternates on tablet, unified on desktop/mobile) */}
                      <div
                        className={`md:col-span-6 ${
                          principle.tabletLayout === "image-left"
                            ? "md:order-2"
                            : "md:order-1"
                        }`}
                      >
                        <button
                          type="button"
                          onMouseEnter={() => {
                            setActiveIndex(index);
                            setIsInteracting(true);
                          }}
                          onFocus={() => {
                            setActiveIndex(index);
                            setIsInteracting(true);
                          }}
                          onBlur={() => setIsInteracting(false)}
                          onClick={() => setActiveIndex(index)}
                          aria-pressed={isActive}
                          className="group flex w-full flex-col items-start text-left focus-visible:outline-2 focus-visible:outline-offset-6 focus-visible:outline-gold lg:cursor-pointer"
                        >
                          <div className="flex w-full items-baseline gap-5 sm:gap-7">
                            <span
                              data-principle-num
                              className={`shrink-0 font-heading text-[clamp(2.2rem,4vw,3.85rem)] font-normal leading-none tracking-[-0.04em] tabular-nums text-navy transition-colors duration-500 ease-smooth motion-reduce:transition-none ${
                                isActive ? "lg:text-navy" : "lg:text-navy/35"
                              }`}
                            >
                              {principle.number}
                            </span>

                            <div data-principle-copy className="min-w-0 flex-1">
                              <div className="flex items-center gap-3">
                                <span
                                  aria-hidden="true"
                                  className={`hidden h-px bg-gold transition-all duration-500 ease-smooth motion-reduce:transition-none lg:inline-block ${
                                    isActive ? "w-8 opacity-100" : "w-0 opacity-0"
                                  }`}
                                />
                                <h3
                                  className={`font-heading font-normal leading-[1.1] tracking-[-0.03em] text-navy transition-transform duration-500 ease-smooth motion-reduce:transition-none ${principle.headingSizeClass} ${
                                    isActive ? "lg:translate-x-1" : "lg:translate-x-0"
                                  }`}
                                >
                                  {principle.title}
                                </h3>
                              </div>

                              <p className="mt-4 max-w-[44ch] text-body leading-[1.7] text-muted">
                                {principle.description}
                              </p>
                            </div>
                          </div>
                        </button>
                      </div>

                      {/* Visible inline image on mobile & tablet (no hover dependency) */}
                      <div
                        className={`md:col-span-6 lg:hidden ${
                          principle.tabletLayout === "image-left"
                            ? "md:order-1"
                            : "md:order-2"
                        }`}
                      >
                        <div
                          data-principle-photo
                          className={`relative w-full overflow-hidden bg-border ${principle.mobileAspectClass}`}
                        >
                          <Image
                            src={principle.image.src}
                            alt={principle.image.alt}
                            fill
                            sizes="(max-width: 767px) calc(100vw - 40px), 44vw"
                            className="object-cover"
                          />
                        </div>
                        <p className="mt-2.5 text-eyebrow tracking-[0.06em] text-muted">
                          {principle.caption}
                        </p>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Desktop Sticky Art-Directed Image Stage */}
            <div className="hidden lg:sticky lg:top-[clamp(5.5rem,13vh,8rem)] lg:col-span-5 lg:block lg:pt-[clamp(2.25rem,4.5vw,3.75rem)]">
              <div ref={stageRef} className="relative">
                <div className="relative flex min-h-[24rem] w-full items-end justify-end xl:min-h-[33rem]">
                  {principles.map((principle, index) => {
                    const isInitial = index === 0;
                    return (
                      <div
                        key={principle.number}
                        ref={(element) => {
                          layerRefs.current[index] = element;
                        }}
                        aria-hidden={activeIndex !== index}
                        className={`pointer-events-none absolute bottom-0 right-0 overflow-hidden bg-border ${principle.stageFrameClass}`}
                        style={{
                          zIndex: isInitial ? 10 : 1,
                          opacity: isInitial ? 1 : 0,
                          visibility: isInitial ? "visible" : "hidden",
                        }}
                      >
                        <Image
                          src={principle.image.src}
                          alt={principle.image.alt}
                          fill
                          sizes="(max-width: 1440px) 38vw, 520px"
                          className="object-cover will-change-transform"
                        />
                      </div>
                    );
                  })}
                </div>

                {/* Active principle caption strip */}
                <div className="mt-5 flex items-baseline justify-between gap-4 border-t border-border pt-3.5">
                  <span className="text-eyebrow font-medium uppercase tracking-[0.16em] text-navy tabular-nums">
                    {activePrinciple.number} / 0{principles.length}
                  </span>
                  <p className="m-0 text-right text-small leading-snug text-muted">
                    {activePrinciple.caption}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Container>

      {/* Full-Width Architectural Closing Statement */}
      <div
        ref={closingRef}
        className="relative h-[clamp(28rem,68svh,44rem)] w-full overflow-hidden bg-background"
      >
        <div
          ref={closingMaskRef}
          className="relative size-full overflow-hidden bg-navy"
        >
          <div
            ref={closingParallaxRef}
            className="absolute inset-x-0 -inset-y-[10%] will-change-transform"
          >
            <Image
              src={closingStatement.image.src}
              alt={closingStatement.image.alt}
              fill
              sizes="100vw"
              className="object-cover object-center"
            />
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgb(7_21_47/.12)_0%,rgb(7_21_47/.32)_52%,rgb(7_21_47/.82)_100%)]"
          />

          <Container className="relative z-10 flex h-full items-end pb-[clamp(2.5rem,6vw,5rem)]">
            <div ref={closingTextRef} className="max-w-220">
              <p className="font-heading text-[clamp(2.25rem,5.4vw,4.75rem)] font-normal leading-[1.02] tracking-[-0.035em] text-white text-balance">
                {closingStatement.headline}
              </p>

              <Link
                href={closingStatement.ctaHref}
                className="group mt-7 inline-flex min-h-11 items-center gap-3 text-small font-medium tracking-[0.02em] text-white transition-colors duration-300 ease-smooth hover:text-gold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold motion-reduce:transition-none"
              >
                <span>{closingStatement.ctaLabel}</span>
                <svg
                  className="size-4 text-gold transition-transform duration-300 ease-smooth group-hover:translate-x-1.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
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
          </Container>
        </div>
      </div>
    </section>
  );
}
