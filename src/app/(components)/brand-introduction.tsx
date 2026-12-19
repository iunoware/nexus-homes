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
        .fromTo(".nh-years", { y: 36, autoAlpha: 0 }, { y: 0, autoAlpha: 1, ease: "none" }, 0.16)
        .to(".nh-years", { y: -24, autoAlpha: 0, ease: "none" }, 0.47)
        .to(".nh-story__photo", { scale: 1.06, ease: "none" }, 0.48)
        .fromTo(".nh-editorial", { yPercent: 18, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, ease: "none" }, 0.54)
        .to(".nh-editorial", { yPercent: -4, ease: "none" }, 0.94);
    }, root);
    return () => context.revert();
  }, []);

  return (
    <section id="brand-story" ref={root} className="nh-brand">
      <div className="mx-auto flex min-h-[92svh] max-w-[1440px] flex-col justify-center px-gutter py-[clamp(6rem,12vw,11rem)] max-sm:min-h-[80svh]">
        <p className="mb-7 text-xs uppercase tracking-[.17em] text-muted">A story of place, possibility and perspective</p>
        <h2 className="max-w-[1160px] text-[clamp(3.2rem,8.4vw,7.8rem)] font-normal leading-[1.08] tracking-[-.05em] text-navy"><span className="block">Every great beginning</span><span className="block">has a story behind it.</span></h2>
        <p className="mt-12 self-end mr-[8%] text-sm leading-[1.8] text-muted max-sm:mr-0 max-sm:self-start">The experience to see what matters.<br />The clarity to begin again.</p>
      </div>
      <div className="nh-story">
        <div className="nh-story__photo" role="img" aria-label="Planned residential development with landscaped plots" />
        <div className="nh-story__veil" />
        <div className="nh-story__curtain nh-story__curtain--left" />
        <div className="nh-story__curtain nh-story__curtain--right" />
        <div className="nh-years"><strong>13<span>+</span></strong><p>Years of real estate<br />experience.</p></div>
        <article className="nh-editorial">
          <div className="nh-editorial__copy">
            <p className="nh-kicker nh-kicker--dark">NEXUS HOMES <span>—</span> EST. 2026</p>
            <h2>A New Beginning.<br />Built on Experience.</h2>
            <p>Established in 2026, Nexus Homes is backed by a team with over 13 years of real estate experience. With a primary focus on thoughtfully planned plotted developments, alongside villas and apartments, we envision spaces where people can build their futures and communities can grow.</p>
            <div className="nh-editorial__foot"><p><strong>13+</strong><span> years of real estate experience</span></p><Link href="/about">More About Us <span aria-hidden="true">↗</span></Link></div>
          </div>
          <div className="nh-editorial__image" role="img" aria-label="Landscaped avenue through a residential community" />
        </article>
      </div>
    </section>
  );
}
