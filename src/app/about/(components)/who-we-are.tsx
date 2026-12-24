"use client";

import { useEffect, useRef, useState } from "react";

const introduction =
  "We help individuals, families and businesses find the right property opportunities, offering residential, commercial and agricultural solutions with expert guidance, transparency and a commitment to making every property journey simple and rewarding.";

const introductionWords = introduction.split(" ");

const statistics = [
  { value: 13, label: "Years of Experience" },
  { value: 200, label: "Properties Sold" },
  { value: 500, label: "Happy Customers" },
  { value: 50, label: "Projects Associated" },
];

function clamp(value: number) {
  return Math.min(Math.max(value, 0), 1);
}

export default function WhoWeAre() {
  const statisticsRef = useRef<HTMLDivElement>(null);
  const paragraphRef = useRef<HTMLParagraphElement>(null);
  const wordRefs = useRef<HTMLSpanElement[]>([]);
  const revealFrame = useRef<number | null>(null);
  const countFrame = useRef<number | null>(null);
  const hasCounted = useRef(false);

  const [counts, setCounts] = useState(() => statistics.map(() => 0));

  // Scroll-based paragraph text reveal

  useEffect(() => {
    const paragraph = paragraphRef.current;
    if (!paragraph) return;

    const updateReveal = () => {
      const rect = paragraph.getBoundingClientRect();
      const viewportHeight = window.innerHeight;

      // 0 when the paragraph is below the reveal area.
      // 1 when the paragraph reaches the upper reveal boundary.
      const start = viewportHeight * 0.85;
      const end = viewportHeight * 0.15 - rect.height;

      const progress = clamp((start - rect.top) / Math.max(start - end, 1));

      wordRefs.current.forEach((word, index) => {
        if (!word) return;

        const wordProgress = clamp(progress * introductionWords.length - index);

        const grey = 146;
        const black = 17;

        const channel = Math.round(grey + (black - grey) * wordProgress);

        word.style.color = `rgb(${channel}, ${channel}, ${channel})`;
      });
    };

    let frame: number | null = null;

    const handleScroll = () => {
      if (frame !== null) return;

      frame = requestAnimationFrame(() => {
        updateReveal();
        frame = null;
      });
    };

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });
    window.addEventListener("resize", handleScroll);

    updateReveal();

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);

      if (frame !== null) {
        cancelAnimationFrame(frame);
      }
    };
  }, []);

  // Statistics count-up animation
  useEffect(() => {
    const section = statisticsRef.current;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    if (!section) return;

    function startCounters() {
      if (hasCounted.current) return;

      hasCounted.current = true;

      if (reduceMotion.matches) {
        setCounts(statistics.map((statistic) => statistic.value));
        return;
      }

      const startTime = performance.now();
      const duration = 2000;

      function updateCounters(currentTime: number) {
        const progress = clamp((currentTime - startTime) / duration);

        const easedProgress = 1 - (1 - progress) ** 3;

        setCounts(
          statistics.map((statistic) =>
            Math.round(statistic.value * easedProgress),
          ),
        );

        if (progress < 1) {
          countFrame.current = window.requestAnimationFrame(updateCounters);
        }
      }

      countFrame.current = window.requestAnimationFrame(updateCounters);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          startCounters();
          observer.disconnect();
        }
      },
      { threshold: 0.35 },
    );

    observer.observe(section);

    return () => {
      observer.disconnect();

      if (countFrame.current !== null) {
        window.cancelAnimationFrame(countFrame.current);
      }
    };
  }, []);

  return (
    <section className="mt-[clamp(18rem,12vw,12rem)] bg-background px-[var(--spacing-gutter)] pt-[clamp(3rem,5vw,5rem)] pb-[clamp(5rem,8vw,8rem)] text-center">
      <div className="mx-auto max-w-[90rem]">
        <p className="font-body text-normal font-medium uppercase tracking-[0.16em] text-muted">
          About Us
        </p>

        <p
          ref={paragraphRef}
          className="mx-auto mt-8 max-w-[1350px] font-heading text-[clamp(2rem,4.2vw,4rem)] font-medium leading-[1.25] tracking-[-0.045em]"
        >
          {introductionWords.map((word, index) => (
            <span
              key={`${word}-${index}`}
              ref={(element) => {
                if (element) wordRefs.current[index] = element;
              }}
              style={{ color: "rgb(146, 146, 146)" }}
            >
              {word}
              {index < introductionWords.length - 1 ? " " : ""}
            </span>
          ))}
        </p>

        <div className="grid place-items-center">
          <div
            ref={statisticsRef}
            className="mt-[clamp(5rem,8vw,7rem)] grid w-fit grid-cols-2 gap-x-75 gap-y-[clamp(3rem,5vw,4.5rem)]"
          >
            {statistics.map((statistic, index) => (
              <div
                key={statistic.label}
                // className={index % 2 === 0 ? "text-left" : "text-right"}
                className="text-center"
              >
                <p
                  aria-label={`${statistic.value}+ ${statistic.label}`}
                  className="font-heading text-[clamp(3.5rem,7vw,6.5rem)] font-bold leading-none tracking-[-0.07em] text-foreground"
                >
                  {counts[index]}+
                </p>

                <p className="mt-3 font-body text-base font-light text-foreground sm:text-xl">
                  {statistic.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
