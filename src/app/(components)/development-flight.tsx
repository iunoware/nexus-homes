"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const TIME_PRESETS = ["morning", "evening", "night"] as const;
type TimeOfDay = (typeof TIME_PRESETS)[number];

const morningClimate = {
  sunlight: 5.15,
  elevation: 32,
  sky: 1.9,
  fog: 0.00125,
  exposure: 0.94,
  wind: 0.22,
  warmth: 0.08,
};

type Climate = typeof morningClimate;
type Flight = Awaited<
  ReturnType<typeof import("./development-scene").createFlight>
>;

const finale = 0.9;

export function DevelopmentFlight({
  children,
  categories,
  climate = morningClimate,
}: {
  children: ReactNode;
  categories: { label: string; start: number }[];
  climate?: Climate;
}) {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const controls = useRef<HTMLFormElement>(null);
  const flight = useRef<Flight | null>(null);
  const trigger = useRef<ScrollTrigger | null>(null);
  const timeOfDayRef = useRef<TimeOfDay>("morning");
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>("morning");

  function handleTimeOfDay(preset: TimeOfDay) {
    timeOfDayRef.current = preset;
    setTimeOfDay(preset);
    flight.current?.setTimeOfDay(preset);
  }

  function goTo(index: number) {
    const scroll = trigger.current;
    if (!scroll) return;
    const end = categories[index + 1]?.start ?? finale;
    const target = (categories[index].start + end) / 2;
    window.scrollTo({
      top: scroll.start + target * (scroll.end - scroll.start),
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }

  useEffect(() => {
    const section = root.current!;
    const surface = canvas.current!;
    const panel = controls.current;
    const chapters = section.querySelectorAll<HTMLElement>("[data-chapter]");
    const buttons = section.querySelectorAll("nav button");
    const starts = [0, ...categories.map(({ start }) => start), finale];
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();

    const conditions = { reduce: "(prefers-reduced-motion: reduce)", all: "all" };
    media.add(conditions, (context) => {
      const reduced = context.conditions!.reduce;
      const progress = { value: 0 };
      let current = -1;

      function update() {
        const index = starts.findLastIndex((start) => progress.value >= start);
        if (index !== current) {
          current = index;
          section.toggleAttribute("data-exploring", index > 0);
          chapters.forEach((chapter, i) => {
            chapter.toggleAttribute("data-active", i === index);
            chapter.inert = i !== index;
          });
          buttons.forEach((button, i) => {
            if (i + 1 === index) button.setAttribute("aria-current", "step");
            else button.removeAttribute("aria-current");
          });
        }
        flight.current?.seek(progress.value);
      }

      const tween = gsap.to(progress, {
        value: 1,
        ease: "none",
        onUpdate: update,
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => "+=" + (section.offsetHeight - surface.clientHeight),
          scrub: reduced ? true : 0.22,
        },
      });
      trigger.current = tween.scrollTrigger!;
      update();

      if (reduced) return;
      gsap.from(section.querySelectorAll("[data-line]"), {
        yPercent: 105,
        duration: 0.8,
        stagger: 0.08,
        ease: "power3.out",
      });
      gsap.from(chapters[0].lastElementChild!, {
        opacity: 0,
        duration: 0.55,
        delay: 0.45,
      });

      const controller = new AbortController();
      const { signal } = controller;
      function stop() {
        controller.abort();
        flight.current = null;
        section.removeAttribute("data-ready");
        if (panel) panel.hidden = true;
      }

      async function start() {
        if (
          !window.DecompressionStream ||
          !surface.getContext("webgl2", {
            antialias: surface.clientWidth > 700,
            powerPreference: "high-performance",
          })
        )
          return;

        surface.addEventListener("webglcontextlost", stop, { signal });
        const { createFlight, LIGHTING_PRESETS } = await import(
          "./development-scene"
        );
        signal.throwIfAborted();
        const initialPreset =
          timeOfDayRef.current === "morning"
            ? { ...LIGHTING_PRESETS.morning, ...climate }
            : LIGHTING_PRESETS[timeOfDayRef.current];
        const scene = await createFlight(surface, initialPreset, signal);
        if (signal.aborted) return;
        flight.current = scene;
        scene.seek(progress.value);
        section.dataset.ready = "true";
        if (panel && new URLSearchParams(location.search).has("scene"))
          panel.hidden = false;
      }

      start().catch((error) => {
        if (signal.aborted) return;
        console.warn("Development preview unavailable", error);
        stop();
      });
      return stop;
    }, section);

    return () => {
      media.revert();
      trigger.current = null;
    };
  }, [categories, climate]);

  return (
    <section
      ref={root}
      className="group/flight relative h-[600svh] bg-navy text-white max-sm:h-[500svh]"
      aria-label="Nexus Homes introduction"
    >
      <div className="sticky top-0 isolate h-svh overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 animate-nh-image-in bg-[url('/images/hero-plotted-development.webp')] bg-cover bg-position-[center_54%] motion-reduce:animate-none"
        />
        <canvas
          ref={canvas}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-0 transition-opacity duration-700 group-data-[ready]/flight:not-data-missing:opacity-100 motion-reduce:transition-none"
        />
        <div className="relative isolate mx-auto flex h-full max-w-site flex-col justify-end px-gutter pb-[clamp(1rem,4svh,3rem)] [text-shadow:0_1px_3px_rgb(0_0_0/.4),0_3px_12px_rgb(0_0_0/.24)] max-sm:pb-3">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 right-[calc(var(--spacing-gutter)-10rem)] -z-10 h-68 w-96 bg-[radial-gradient(ellipse_closest-side,rgb(0_0_0/.48),transparent)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 -left-[32%] -z-10 w-[95%] bg-[radial-gradient(ellipse_50%_64%_at_50%_82%,rgb(0_0_0/.42),transparent)] max-sm:-left-[55%] max-sm:w-[185%] max-sm:bg-[radial-gradient(ellipse_50%_47%_at_50%_87%,rgb(0_0_0/.48),transparent)]"
          />
          <div className="mb-[clamp(2rem,8svh,6rem)] grid items-end sm:max-w-[52%] max-sm:mb-6 [@media(max-height:500px)]:mb-2">
            {children}
          </div>
          <div className="flex items-center gap-[6vw] max-md:flex-col max-md:items-start max-md:gap-4 max-sm:gap-7">
            <button
              type="button"
              className="group md:order-last flex min-h-11 items-center gap-3 text-eyebrow tracking-wide transition-opacity group-data-[exploring]/flight:invisible group-data-[exploring]/flight:opacity-0 motion-reduce:transition-none"
              onClick={() => goTo(0)}
            >
              <svg
                className="h-6 w-3 stroke-gold transition-transform ease-smooth motion-safe:group-hover:translate-y-1"
                viewBox="0 0 12 24"
                fill="none"
                aria-hidden="true"
              >
                <path d="M6 1v21m-5-5 5 5 5-5" />
              </svg>
              <span>
                Scroll<span className="max-[360px]:hidden"> to discover</span>
              </span>
            </button>
            <nav
              aria-label="Explore property types"
              className="flex items-center justify-between gap-7 max-sm:w-[calc(100%-3.5rem)] max-sm:gap-0"
            >
              {categories.map(({ label }, index) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => goTo(index)}
                  className="relative min-h-11 text-[11px] font-semibold uppercase tracking-[.15em] text-white/80 transition-colors after:absolute after:inset-x-0 after:bottom-1.5 after:h-px after:origin-left after:scale-x-0 after:bg-gold after:transition-transform after:duration-300 after:ease-smooth hover:text-white aria-[current=step]:text-white aria-[current=step]:after:scale-x-100 motion-reduce:after:transition-none max-sm:text-[clamp(9px,2.65vw,11px)] max-sm:tracking-[.06em]"
                >
                  {label}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Minimal time-of-day lighting controls (aligned right below fixed navbar menu) */}
        <div className="pointer-events-none absolute inset-x-0 top-[5.5rem] z-20 mx-auto flex max-w-site justify-end px-gutter max-md:top-[4.5rem]">
          <div
            role="group"
            aria-label="Time of day lighting"
            className="flex items-center gap-3 opacity-0 transition-opacity duration-500 ease-smooth [text-shadow:0_1px_3px_rgb(0_0_0/.48)] group-data-[ready]/flight:pointer-events-auto group-data-[ready]/flight:opacity-100 max-sm:gap-2.5"
          >
            {TIME_PRESETS.map((preset, index) => {
              const active = timeOfDay === preset;
              return (
                <span
                  key={preset}
                  className="flex items-center gap-3 max-sm:gap-2.5"
                >
                  {index > 0 && (
                    <span aria-hidden="true" className="h-2.5 w-px bg-white/30" />
                  )}
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleTimeOfDay(preset)}
                    className="inline-flex min-h-9 items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.2em] text-white/60 transition-colors duration-300 ease-smooth hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold aria-pressed:text-white max-sm:text-[9.5px] max-sm:tracking-[0.15em]"
                  >
                    <span
                      aria-hidden="true"
                      className={`size-1 rounded-full bg-gold transition-all duration-300 ease-smooth ${
                        active ? "scale-100 opacity-100" : "scale-0 opacity-0"
                      }`}
                    />
                    {preset}
                  </button>
                </span>
              );
            })}
          </div>
        </div>

        {process.env.NODE_ENV === "development" && (
          <form
            ref={controls}
            hidden
            className="absolute right-gutter top-36 z-20 max-h-[60svh] overflow-auto bg-navy p-4 text-small"
            onSubmit={(event) => event.preventDefault()}
          >
            {(
              [
                ["sunlight", 0, 6, 0.1],
                ["elevation", 8, 75, 1],
                ["sky", 1, 18, 0.5],
                ["fog", 0.0002, 0.009, 0.0001],
                ["exposure", 0.6, 1.6, 0.01],
                ["wind", 0, 1, 0.02],
                ["warmth", 0, 1, 0.05],
              ] as const
            ).map(([key, min, max, step]) => (
              <label
                key={key}
                className="flex min-h-10 items-center justify-between gap-4 capitalize"
              >
                {key}
                <input
                  type="range"
                  min={min}
                  max={max}
                  step={step}
                  defaultValue={climate[key]}
                  onChange={(e) =>
                    flight.current?.configure(
                      key,
                      e.currentTarget.valueAsNumber,
                    )
                  }
                />
              </label>
            ))}
          </form>
        )}
      </div>
    </section>
  );
}
