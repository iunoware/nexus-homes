"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import plotsImage from "../../../public/images/category-plots.webp";
import villasImage from "../../../public/images/category-villas.webp";
import apartmentsImage from "../../../public/images/category-apartments.webp";

const categories = [
  { name: "Plots", type: "plots", line: "A place to build your own future.", image: plotsImage },
  { name: "Villas", type: "villas", line: "A home designed around you.", image: villasImage },
  { name: "Apartments", type: "apartments", line: "A new perspective on everyday living.", image: apartmentsImage },
];

function drawCover(context: CanvasRenderingContext2D, image: HTMLImageElement, width: number, height: number) {
  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
  const imageWidth = image.naturalWidth * scale;
  const imageHeight = image.naturalHeight * scale;
  context.drawImage(image, (width - imageWidth) / 2, (height - imageHeight) / 2, imageWidth, imageHeight);
}

function drawPixelSweep(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement,
  pixels: Uint8ClampedArray,
  sampleWidth: number,
  sampleHeight: number,
  progress: number,
  direction: 1 | -1,
  seed: number,
) {
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const ratio = window.devicePixelRatio || 1;
  if (canvas.width !== Math.round(rect.width * ratio) || canvas.height !== Math.round(rect.height * ratio)) {
    canvas.width = Math.round(rect.width * ratio);
    canvas.height = Math.round(rect.height * ratio);
  }

  const width = rect.width;
  const height = rect.height;
  const context = canvas.getContext("2d");
  if (!context) return;
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  context.clearRect(0, 0, width, height);

  const edge = progress * width;
  const edgeAt = (y: number) => {
    const wave = Math.sin(y * 0.031 + seed) * 7 + Math.sin(y * 0.012 + seed * 1.8) * 12;
    const grain = Math.sin((y + seed * 13) * 1.91) * 5;
    return Math.max(0, Math.min(width, edge + wave + grain));
  };

  context.save();
  context.beginPath();
  if (direction === 1) {
    context.moveTo(0, 0);
    context.lineTo(edgeAt(0), 0);
    for (let y = 8; y <= height; y += 8) context.lineTo(edgeAt(y), y);
    context.lineTo(0, height);
  } else {
    context.moveTo(width, 0);
    context.lineTo(edgeAt(0), 0);
    for (let y = 8; y <= height; y += 8) context.lineTo(edgeAt(y), y);
    context.lineTo(width, height);
  }
  context.closePath();
  context.clip();
  drawCover(context, image, width, height);
  context.restore();

  for (let y = 2; y < height; y += 12) {
    const front = edgeAt(y);
    for (let piece = 0; piece < 3; piece += 1) {
      const offset = Math.abs(Math.sin((y + seed * 17) * (piece + 1) * 0.037)) * 24 + piece * 5;
      const x = Math.max(0, Math.min(width - 1, front + direction * (offset - 10)));
      const px = Math.min(sampleWidth - 1, Math.floor(x));
      const py = Math.min(sampleHeight - 1, Math.floor(y));
      const pixel = (py * sampleWidth + px) * 4;
      const size = 3 + ((Math.floor(y + piece * 7 + seed) % 3 + 3) % 3);
      context.fillStyle = `rgba(${pixels[pixel]},${pixels[pixel + 1]},${pixels[pixel + 2]},0.9)`;
      context.fillRect(Math.round(x), Math.round(y), size, size);
    }
  }
}

export function PropertyExploration() {
  const section = useRef<HTMLElement>(null);
  const drawing = useRef<SVGSVGElement>(null);
  const aperture = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const imageCache = useRef<HTMLImageElement[]>([]);
  const imageReady = useRef<Promise<void>[]>([]);
  const photoLines = useRef<SVGSVGElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const detailRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(0);
  const displayedRef = useRef(0);
  const [active, setActive] = useState(0);
  const [displayed, setDisplayed] = useState(0);
  const [incoming, setIncoming] = useState<number | null>(null);
  const [visible, setVisible] = useState(false);
  const [interacting, setInteracting] = useState(false);

  useEffect(() => {
    imageCache.current = categories.map((category) => {
      const image = new window.Image();
      image.decoding = "async";
      imageReady.current.push(new Promise((resolve) => {
        image.onload = () => resolve();
        image.onerror = () => resolve();
        image.src = category.image.src;
        if (image.complete) resolve();
      }));
      return image;
    });
  }, []);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const context = gsap.context(() => {
      const paths = drawing.current?.querySelectorAll("path");
      paths?.forEach((path) => {
        const length = path.getTotalLength();
        gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
      });
      gsap.set(aperture.current, { clipPath: "inset(36% 35% 36% 35%)" });
      gsap.timeline({ scrollTrigger: { trigger: section.current, start: "top 80%", once: true } })
        .to(paths ?? [], { strokeDashoffset: 0, duration: 0.9, stagger: 0.02, ease: "power2.out" }, 0)
        .fromTo(titleRef.current, { y: 16, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.55, ease: "power2.out" }, 0.12)
        .to(aperture.current, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.9, ease: "power3.inOut" }, 0.32);
    }, section);
    return () => context.revert();
  }, []);

  useEffect(() => {
    const node = section.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.2 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const selectCategory = useCallback((index: number) => {
    if (index === activeRef.current) return;
    activeRef.current = index;
    setActive(index);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDisplayed(index);
      setIncoming(null);
    } else {
      setIncoming(null);
      void imageReady.current[index]?.then(() => {
        if (activeRef.current === index && imageCache.current[index]?.naturalWidth) setIncoming(index);
      });
    }
  }, []);

  useEffect(() => {
    if (!visible || interacting) return;
    const timer = window.setInterval(() => selectCategory((activeRef.current + 1) % categories.length), 3000);
    return () => window.clearInterval(timer);
  }, [interacting, selectCategory, visible]);

  useEffect(() => {
    if (incoming === null) return;
    const transitionCanvas = canvas.current;
    if (!transitionCanvas) return;
    const incomingImage = imageCache.current[incoming];
    if (!incomingImage?.complete || !incomingImage.naturalWidth) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const progress = { value: 0 };
    const direction = incoming > displayedRef.current ? 1 : -1;
    const rect = transitionCanvas.getBoundingClientRect();
    const sampleWidth = Math.max(1, Math.ceil(rect.width));
    const sampleHeight = Math.max(1, Math.ceil(rect.height));
    const sampleCanvas = document.createElement("canvas");
    sampleCanvas.width = sampleWidth;
    sampleCanvas.height = sampleHeight;
    const sampleContext = sampleCanvas.getContext("2d", { willReadFrequently: true });
    if (!sampleContext) return;
    drawCover(sampleContext, incomingImage, sampleWidth, sampleHeight);
    const pixels = sampleContext.getImageData(0, 0, sampleWidth, sampleHeight).data;
    const timeline = gsap.timeline({
      onComplete: () => {
        setDisplayed(activeRef.current);
        displayedRef.current = activeRef.current;
        setIncoming(null);
      },
    });
    timelineRef.current?.kill();
    timelineRef.current = timeline;
    timeline
      .to(progress, { value: 1, duration: reduceMotion ? 0 : 1.2, ease: "power2.inOut", onUpdate: () => drawPixelSweep(transitionCanvas, incomingImage, pixels, sampleWidth, sampleHeight, progress.value, direction, incoming + 1) }, 0)
      .fromTo(titleRef.current, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: reduceMotion ? 0 : 0.62, ease: "power3.out" }, 0.12)
      .fromTo(detailRef.current, { y: 10, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: reduceMotion ? 0 : 0.42, ease: "power2.out" }, 0.28)
      .fromTo(photoLines.current, { autoAlpha: 0.2 }, { autoAlpha: 0.08, duration: reduceMotion ? 0 : 0.9, ease: "power2.out" }, 0);
    return () => {
      timeline.kill();
      if (timelineRef.current === timeline) timelineRef.current = null;
      const context = transitionCanvas.getContext("2d");
      context?.clearRect(0, 0, transitionCanvas.width, transitionCanvas.height);
    };
  }, [incoming]);

  const current = categories[active];
  const stopInteraction = (nextTarget: EventTarget | null) => {
    if (nextTarget instanceof Node && section.current?.contains(nextTarget)) return;
    setInteracting(false);
  };

  return (
    <section
      ref={section}
      id="property-exploration"
      onPointerEnter={() => setInteracting(true)}
      onPointerLeave={() => setInteracting(false)}
      onFocusCapture={() => setInteracting(true)}
      onBlurCapture={(event) => stopInteraction(event.relatedTarget)}
      className="relative overflow-hidden bg-background px-gutter pt-[clamp(5.5rem,10svh,7rem)] pb-[clamp(.75rem,1.5svh,1.25rem)] md:h-svh md:min-h-[42rem]"
    >
      <div className="relative mx-auto flex h-full max-w-site flex-col">
        <svg ref={drawing} className="pointer-events-none absolute -inset-x-gutter -top-10 h-[clamp(14rem,29svh,22rem)] w-[calc(100%+2*var(--spacing-gutter))] text-gold/[.13]" viewBox="0 0 1440 400" fill="none" aria-hidden="true">
          <path d="M40 64H1400M40 336H1400M130 24V376M1310 24V376M130 112H1310V288H130zM250 112V288M370 112V288M490 112V288M610 112V288M730 112V288M850 112V288M970 112V288M1090 112V288M1210 112V288" stroke="currentColor" strokeWidth="1" />
          <path d="M40 64 130 112M1400 64 1310 112M40 336 130 288M1400 336 1310 288M130 200H1310" stroke="currentColor" strokeWidth="1" />
        </svg>

        <div className="relative z-[1] mb-[clamp(.5rem,1.5svh,1.25rem)]">
          <h2 ref={titleRef} className="nh-explore__title max-w-[20ch] py-[.04em] text-[clamp(2.65rem,6.4svh,4.8rem)] font-normal leading-[1.06] tracking-[-.05em] text-navy">
            Every future takes a different shape.
          </h2>
        </div>

        <div ref={aperture} className="relative flex-1 min-h-[clamp(22rem,48svh,38rem)] overflow-hidden bg-navy text-white max-md:h-[62svh] max-md:min-h-[30rem] max-md:flex-none max-sm:h-[66svh] max-sm:min-h-[34rem]">
          <Image src={categories[displayed].image} alt="" fill priority className="object-cover object-center" sizes="100vw" />
          {incoming !== null && <canvas ref={canvas} className="absolute inset-0 size-full" aria-hidden="true" />}
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgb(7_21_47/.78),rgb(7_21_47/.24)_60%,rgb(7_21_47/.08)),linear-gradient(0deg,rgb(7_21_47/.52),transparent_58%)]" />
          <svg ref={photoLines} className="pointer-events-none absolute inset-0 h-full w-full text-white/[.08]" viewBox="0 0 1440 800" fill="none" aria-hidden="true">
            <path d="M0 112H1440M0 688H1440M120 0V800M1320 0V800M120 200H1320V600H120z" stroke="currentColor" strokeWidth="1" />
          </svg>
          <div className="relative z-[1] flex h-full flex-col justify-between p-[clamp(1.25rem,4svh,3rem)] max-sm:p-6">
            <nav aria-label="Explore property types" className="flex flex-wrap gap-x-8 gap-y-1 self-end text-sm text-white/75 max-sm:self-start">
              {categories.map((category, index) => (
                <Link
                  key={category.type}
                  href={`/properties?type=${category.type}`}
                  onMouseEnter={() => selectCategory(index)}
                  onFocus={() => selectCategory(index)}
                  onTouchStart={() => { setInteracting(true); selectCategory(index); }}
                  aria-current={active === index ? "location" : undefined}
                  className={`relative inline-flex min-h-11 items-center transition-colors duration-300 hover:text-white focus-visible:text-white ${active === index ? "text-white" : ""}`}
                >
                  {category.name}
                  <span className={`absolute inset-x-0 bottom-1 h-px origin-left bg-gold transition-transform duration-300 ${active === index ? "scale-x-100" : "scale-x-0"}`} />
                </Link>
              ))}
            </nav>

            <div ref={detailRef} aria-live="polite" className="max-w-[850px]">
              <p className="mb-2 text-[11px] uppercase tracking-[.18em] text-white/75">{current.name}</p>
              <h3 className="max-w-[11ch] text-[clamp(4rem,12svh,8.5rem)] font-normal leading-[.86] tracking-[-.07em] text-white max-sm:text-[clamp(4.1rem,12svh,6.2rem)]">
                {current.name}
              </h3>
              <div className="mt-[clamp(.75rem,2.5svh,1.5rem)] flex flex-wrap items-end justify-between gap-x-8 gap-y-2 border-t border-white/35 pt-3">
                <p className="max-w-[28ch] text-[clamp(1rem,2svh,1.35rem)] leading-[1.3] text-white">{current.line}</p>
                <Link href={`/properties?type=${current.type}`} className="group inline-flex min-h-11 items-center gap-4 text-sm text-white">
                  Explore {current.name}
                  <span aria-hidden="true" className="text-lg text-gold transition-transform duration-300 group-hover:translate-x-1">↗</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
