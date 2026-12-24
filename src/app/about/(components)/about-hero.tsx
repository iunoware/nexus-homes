"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const imageTransitionDuration = 1400;

const upperImages = [
  "/images/about-01.jpg",
  "/images/about-02.jpg",
  "/images/about-03.jpg",
];

const lowerImages = [
  "/images/about-04.jpg",
  "/images/about-05.jpg",
  "/images/about-06.jpg",
];

function FloatingImage({
  images,
  interval = 4500,
  className,
  height,
  sizes,
}: {
  images: string[];
  interval?: number;
  className: string;
  height: string;
  sizes: string;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [previousIndex, setPreviousIndex] = useState<number | null>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const isTransitioning = useRef(false);
  const transitionTimeout = useRef<number | undefined>(undefined);

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (isTransitioning.current) return;

      isTransitioning.current = true;

      setActiveIndex((current) => {
        setPreviousIndex(current);
        return (current + 1) % images.length;
      });

      transitionTimeout.current = window.setTimeout(() => {
        setPreviousIndex(null);
        isTransitioning.current = false;
      }, imageTransitionDuration);
    }, interval);

    return () => {
      window.clearInterval(timer);
      window.clearTimeout(transitionTimeout.current);
      isTransitioning.current = false;
    };
  }, [images.length, interval]);

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "touch") return;

    const rect = event.currentTarget.getBoundingClientRect();

    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;

    setPosition({
      x: x * 12,
      y: y * 12,
    });
  }

  function handlePointerLeave() {
    setPosition({ x: 0, y: 0 });
  }

  return (
    <div
      className={`absolute overflow-hidden bg-border transition-transform duration-700 ease-[var(--ease-smooth)] will-change-transform motion-reduce:transition-none ${className}`}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{
        height,
        transform: `translate3d(${position.x}px, ${position.y}px, 0)`,
      }}
    >
      {previousIndex !== null && (
        <Image
          src={images[previousIndex]}
          alt=""
          aria-hidden="true"
          fill
          sizes={sizes}
          className="about-hero-image about-hero-image--outgoing object-cover"
        />
      )}

      <Image
        key={activeIndex}
        src={images[activeIndex]}
        alt=""
        fill
        sizes={sizes}
        className={`about-hero-image object-cover ${previousIndex !== null ? "about-hero-image--incoming" : ""}`}
      />
    </div>
  );
}

export default function AboutHero() {
  return (
    <section className="relative h-[calc(100svh-88px)] min-h-[480px] w-full overflow-visible bg-background text-foreground">
      {/* Heading */}
      <div className="absolute left-[3%] top-[33.5%] z-10 w-[94%]">
        <h1 className="max-w-[950px] font-heading text-[clamp(24px,2.4vw,42px)] font-medium leading-[1.3] tracking-[0.01em]">
          Redefining Property Experiences Through
          <br className="hidden sm:block" />
          Trust and Expertise.
        </h1>
      </div>

      {/* Oversized NEXUS typography */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-[53%] z-0 w-full overflow-visible"
      >
        <span className="block w-max whitespace-nowrap font-heading text-[clamp(220px,42vw,684px)] font-bold leading-[0.85] tracking-[-0.095em] text-black">
          NEXUS
        </span>
      </div>

      {/* Upper image */}
      <FloatingImage
        images={upperImages}
        interval={5000}
        height="24vh"
        sizes="28vw"
        className="left-[64.5%] top-[40.8%] z-20 w-[28%]"
      />

      {/* Lower image */}
      <FloatingImage
        images={lowerImages}
        interval={6000}
        height="32vh"
        sizes="15vw"
        className="left-[12.5%] top-[90%] z-20 w-[15%]"
      />

      <style jsx>{`
        .about-hero-image {
          will-change: opacity, transform;
        }

        .about-hero-image--incoming {
          animation: aboutImageFadeIn ${imageTransitionDuration}ms
            cubic-bezier(0.22, 1, 0.36, 1) both;
        }

        .about-hero-image--outgoing {
          animation: aboutImageFadeOut ${imageTransitionDuration}ms
            cubic-bezier(0.22, 1, 0.36, 1) both;
        }

        @keyframes aboutImageFadeIn {
          from {
            opacity: 0;
            transform: scale(1.04);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        @keyframes aboutImageFadeOut {
          from {
            opacity: 1;
            transform: scale(1);
          }
          to {
            opacity: 0;
            transform: scale(1.02);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .about-hero-image {
            animation: none;
          }
        }
      `}</style>
    </section>
  );
}
