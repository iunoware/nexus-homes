"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export function BrandIntroduction() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const context = gsap.context(() => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: ".nh-story",
          start: "top top",
          end: () => `+=${Math.round(window.innerHeight * 2.5)}`,
          scrub: 0.6,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      timeline
        .to(".nh-story__curtain--left", { xPercent: -100, ease: "none" }, 0)
        .to(".nh-story__curtain--right", { xPercent: 100, ease: "none" }, 0)
        .fromTo(
          ".nh-years",
          { y: 36, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, ease: "none" },
          0.16,
        )
        .to(".nh-years", { y: -24, autoAlpha: 0, ease: "none" }, 0.47)
        .to(".nh-story__photo", { scale: 1.06, ease: "none" }, 0.48)
        .fromTo(
          ".nh-editorial",
          { yPercent: 18, autoAlpha: 0 },
          { yPercent: 0, autoAlpha: 1, ease: "none" },
          0.54,
        )
        .to(".nh-editorial", { yPercent: -4, ease: "none" }, 0.94);
    }, root);
    return () => context.revert();
  }, []);

  return (
    <section id="brand-story" ref={root} className="bg-background">
      <div className="mx-auto flex min-h-[92svh] max-w-site flex-col justify-center px-gutter py-[clamp(6rem,12vw,11rem)] max-sm:min-h-[80svh]">
        <p className="mb-7 text-xs uppercase tracking-[.17em] text-muted">
          A story of place, possibility and perspective
        </p>
        <h2 className="m-0 max-w-290 text-[clamp(3.2rem,8.4vw,7.8rem)] font-normal leading-[1.08] tracking-tighter text-navy">
          <span className="block overflow-visible py-[.025em_.09em]">
            Every great beginning
          </span>
          <span className="block overflow-visible py-[.025em_.09em]">
            has a story behind it.
          </span>
        </h2>
        <p className="mr-[8%] mt-12 self-end text-sm leading-[1.8] text-muted max-sm:mr-0 max-sm:self-start">
          The experience to see what matters.
          <br />
          The clarity to begin again.
        </p>
      </div>

      <div className="nh-story relative h-svh overflow-hidden bg-navy text-white">
        <div
          className="nh-story__photo absolute inset-0 scale-[1.01] bg-[url('/images/brand-experience.webp')] bg-cover bg-center will-change-transform motion-reduce:scale-100"
          role="img"
          aria-label="Planned residential development with landscaped plots"
        />
        <div className="absolute inset-0 z-1 bg-[linear-gradient(90deg,rgb(7_21_47/.62),rgb(7_21_47/.08)_80%)]" />
        <div className="nh-story__curtain--left absolute inset-y-0 left-0 z-2 w-1/2 bg-navy will-change-transform" />
        <div className="nh-story__curtain--right absolute inset-y-0 right-0 z-2 w-1/2 bg-navy will-change-transform" />
        <div className="nh-years absolute left-[12%] top-1/2 z-3 -translate-y-1/2 max-sm:left-[7%] max-sm:top-[32%]">
          <strong className="block text-[clamp(8rem,22vw,19rem)] font-normal leading-[.95] tracking-[-.09em] max-sm:text-[clamp(7rem,33vw,11rem)]">
            13<span className="align-top text-[.45em] text-gold">+</span>
          </strong>
          <p className="ml-[.6rem] mt-4 text-[15px] leading-[1.6] max-sm:text-xs">
            Years of real estate
            <br />
            experience.
          </p>
        </div>
        <article className="nh-editorial h-full invisible absolute inset-0 z-4 grid grid-cols-[1.04fr_.96fr] items-stretch bg-background text-foreground opacity-0 will-change-[transform,opacity] max-[760px]:grid-cols-1 max-[760px]:grid-rows-[1fr_34%] max-[760px]:overflow-y-auto">
          <div className="max-w-190 self-center p-[clamp(2rem,7vw,7rem)] max-[760px]:px-gutter max-[760px]:pb-6 max-[760px]:pt-18 [@media(max-height:650px)_and_(min-width:761px)]:py-6">
            <p className="mb-7 text-[11px] uppercase tracking-[.17em] text-muted">
              NEXUS HOMES <span className="px-2 text-gold">—</span> EST. 2026
            </p>
            <h2 className="mb-7 text-[clamp(2.8rem,5.3vw,5.5rem)] font-normal leading-[.98] tracking-[-.055em] text-navy max-[760px]:text-[clamp(2.5rem,9vw,4rem)] [@media(max-height:650px)_and_(min-width:761px)]:mb-4 [@media(max-height:650px)_and_(min-width:761px)]:text-[clamp(2.4rem,5vh,3.5rem)]">
              A New Beginning.
              <br />
              Built on Experience.
            </h2>
            <p className="mb-4 max-w-[52ch] text-[clamp(.9rem,1.1vw,1rem)] leading-[1.8] text-muted [@media(max-height:650px)_and_(min-width:761px)]:mb-2 [@media(max-height:650px)_and_(min-width:761px)]:text-xs [@media(max-height:650px)_and_(min-width:761px)]:leading-[1.55]">
              Established in 2026, Nexus Homes is backed by a team with over 13
              years of real estate experience. With a primary focus on
              thoughtfully planned plotted developments, alongside villas and
              apartments, we envision spaces where people can build their
              futures and communities can grow.
            </p>
            <div className="mt-8 flex flex-wrap items-baseline justify-between gap-4 border-t border-border pt-5 [@media(max-height:650px)_and_(min-width:761px)]:mt-4 [@media(max-height:650px)_and_(min-width:761px)]:pt-3">
              <p className="m-0 text-xs text-muted">
                <strong className="mr-1 font-heading text-[2rem] font-normal leading-none text-navy">
                  13+
                </strong>
                <span> years of real estate experience</span>
              </p>
              <Link
                className="text-xs text-navy decoration-gold underline-offset-[5px]"
                href="/about"
              >
                More About Us{" "}
                <span className="text-gold-hover" aria-hidden="true">
                  ↗
                </span>
              </Link>
            </div>
          </div>
          <div
            className="min-h-full bg-[url('/images/brand-community.webp')] bg-cover bg-center max-[760px]:min-h-0"
            role="img"
            aria-label="Landscaped avenue through a residential community"
          />
        </article>
      </div>
    </section>
  );
}
