"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

/** Full-screen brand introduction overlay. Calls onDone as the hero is uncovered. */
export default function HeroIntro({
  name,
  onDone,
}: {
  name: string;
  onDone: () => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const onDoneRef = useRef(onDone);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    onDoneRef.current = onDone;
  }, [onDone]);

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    // Skip for reduced motion, deep links (#listings), or filtered entries (?type=...)
    if (reduced || window.location.hash || window.location.search) {
      const frame = window.requestAnimationFrame(() => {
        onDoneRef.current();
        setGone(true);
      });
      return () => window.cancelAnimationFrame(frame);
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const context = gsap.context(() => {
      gsap
        .timeline({
          onComplete: () => {
            document.body.style.overflow = previousOverflow;
            setGone(true);
          },
        })
        .fromTo(
          "[data-char]",
          { opacity: 0, x: 72 },
          {
            opacity: 1,
            x: 0,
            duration: 0.78,
            ease: "power3.out",
            stagger: 0.04,
          },
          0.15,
        )
        .fromTo(
          "[data-rule]",
          { scaleX: 0 },
          { scaleX: 1, duration: 0.7, ease: "power2.inOut" },
          "-=0.45",
        )
        .to(
          "[data-name]",
          { x: -110, opacity: 0, duration: 0.55, ease: "power2.in" },
          "+=0.4",
        )
        .to(
          root.current,
          { xPercent: -100, duration: 0.9, ease: "power4.inOut" },
          "-=0.18",
        )
        .call(() => onDoneRef.current(), [], "-=0.45");
    }, root);

    return () => {
      context.revert();
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  if (gone) return null;

  return (
    <div
      ref={root}
      data-hero-intro
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy px-gutter text-center text-white motion-reduce:hidden"
    >
      <noscript>
        <style>{`[data-hero-intro]{display:none}.intro-wait *{animation-play-state:running!important}`}</style>
      </noscript>

      <div data-name>
        <p className="sr-only">{name}</p>
        <p
          aria-hidden="true"
          className="font-heading text-[clamp(2.25rem,5.5vw,4.5rem)] font-normal uppercase leading-tight tracking-[0.14em]"
        >
          {name.split(" ").map((word, wordIndex) => (
            <span
              key={wordIndex}
              className="mx-[0.22em] inline-block whitespace-nowrap"
            >
              {Array.from(word).map((char, charIndex) => (
                <span key={charIndex} data-char className="inline-block opacity-0">
                  {char}
                </span>
              ))}
            </span>
          ))}
        </p>
        <div
          data-rule
          className="mx-auto mt-8 h-px w-36 bg-gold"
          style={{ transform: "scaleX(0)", transformOrigin: "right" }}
        />
      </div>
    </div>
  );
}
