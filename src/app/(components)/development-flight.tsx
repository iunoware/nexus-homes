"use client";

import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const morning = {
  sunlight: 2.75,
  elevation: 27,
  sky: 3.4,
  fog: 0.0027,
  exposure: 0.8,
  wind: 0.22,
  warmth: 0.55,
};

type Climate = typeof morning;
type Flight = Awaited<
  ReturnType<typeof import("./development-scene").createFlight>
>;

export function DevelopmentFlight({
  children,
  climate = morning,
}: {
  children: ReactNode;
  climate?: Climate;
}) {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const intro = useRef<HTMLDivElement>(null);
  const controls = useRef<HTMLFormElement>(null);
  const flight = useRef<Flight | null>(null);

  useEffect(() => {
    const section = root.current!;
    const surface = canvas.current!;
    const panel = controls.current;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    gsap.registerPlugin(ScrollTrigger);

    function start() {
      if (
        motion.matches ||
        !window.DecompressionStream ||
        !surface.getContext("webgl2", {
          antialias: true,
          powerPreference: "high-performance",
        })
      )
        return;
      const controller = new AbortController();
      const { signal } = controller;
      let context: gsap.Context | undefined;

      function stop() {
        controller.abort();
        context?.revert();
        flight.current = null;
        section.removeAttribute("data-ready");
        if (panel) panel.hidden = true;
      }

      surface.addEventListener("webglcontextlost", stop, { signal });
      import("./development-scene")
        .then(({ createFlight }) =>
          createFlight(surface, { ...climate }, signal),
        )
        .then((scene) => {
          if (signal.aborted) return;
          flight.current = scene;
          const before = section.getBoundingClientRect().bottom;
          section.dataset.ready = "true";
          // Keep a reader who already passed the poster on the same content.
          if (before <= 0)
            window.scrollBy(0, section.getBoundingClientRect().bottom - before);
          if (panel && new URLSearchParams(location.search).has("scene"))
            panel.hidden = false;
          context = gsap.context(() => {
            const progress = { value: 0 };
            gsap
              .timeline({
                scrollTrigger: {
                  trigger: section,
                  start: "top top",
                  end: "bottom bottom",
                  scrub: 0.34,
                  invalidateOnRefresh: true,
                },
              })
              .to(
                progress,
                {
                  value: 1,
                  ease: "none",
                  duration: 1,
                  onUpdate: () => scene.seek(progress.value),
                },
                0,
              )
              .to(
                intro.current,
                {
                  autoAlpha: 0,
                  yPercent: -4,
                  duration: 0.12,
                  ease: "power1.out",
                },
                0,
              );
          }, section);
          ScrollTrigger.refresh();
        })
        .catch((error) => {
          if (signal.aborted) return;
          console.warn("Development preview unavailable", error);
          stop();
        });

      return stop;
    }

    let dispose = start();
    function changeMotion() {
      dispose?.();
      dispose = start();
      ScrollTrigger.refresh();
    }
    motion.addEventListener("change", changeMotion);
    return () => {
      motion.removeEventListener("change", changeMotion);
      dispose?.();
    };
  }, [climate]);

  return (
    <section
      ref={root}
      className="group/flight relative bg-navy text-white data-[ready]:h-[500svh]"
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
          className="pointer-events-none absolute inset-0 h-full w-full opacity-0 transition-opacity duration-1000 group-data-[ready]/flight:opacity-100"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-navy/60 to-transparent"
        />
        <div ref={intro} className="absolute inset-0 flex items-end">
          {children}
        </div>
        {process.env.NODE_ENV === "development" && (
          <form
            ref={controls}
            hidden
            className="absolute right-gutter top-24 z-20 max-h-[65svh] overflow-auto bg-navy p-4 text-small"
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
