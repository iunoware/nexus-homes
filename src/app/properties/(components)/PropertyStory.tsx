"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Container } from "../../../components/ui/container";
import type { Scene } from "./properties-data";

const STORY_DESCRIPTION =
  "Discover exceptional properties in prime locations, where thoughtful planning meets contemporary architecture. From carefully selected residential plots to beautifully designed villas and independent houses, every property represents an opportunity to build your future.";

// Seconds each property remains visible before auto-advancing
const HOLD_SECONDS = 6;

const STORY_CSS = `
@keyframes show-progress { from { transform:scaleX(0) } to { transform:scaleX(1) } }
@keyframes show-drift { from { transform:scale(1) } to { transform:scale(1.07) translate(-1%,-.8%) } }
@keyframes show-fade { from { opacity:0;transform:translateY(14px) } to { opacity:1;transform:none } }
@keyframes show-line { from { transform:scaleX(0) } to { transform:scaleX(1) } }
@property --beam { syntax:"<angle>"; initial-value:0deg; inherits:false }
@keyframes show-beam { to { --beam:360deg } }
@keyframes show-grow { from { clip-path:var(--from) } to { clip-path:inset(0px 0px 0px 0px round 0px) } }
@keyframes show-letter { from { opacity:0;transform:translateY(90%) rotateX(-65deg);filter:blur(8px) } to { opacity:1;transform:none;filter:blur(0) } }
@keyframes show-float { 0%,100% { translate:0 0 } 50% { translate:0 -8px } }
@keyframes show-aurora { 0% { transform:translate(0,0) scale(1) } 50% { transform:translate(25%,18%) scale(1.3) } 100% { transform:translate(-10%,30%) scale(.92) } }
@keyframes show-shine { from { transform:translateX(-160%) skewX(-18deg) } to { transform:translateX(420%) skewX(-18deg) } }

.show-grow { animation:show-grow 1.25s cubic-bezier(.83,0,.17,1) both }
.show-letter { display:inline-block;transform-origin:bottom;animation:show-letter .85s cubic-bezier(.16,1,.3,1) both }
.show-float { animation:show-float 6s ease-in-out infinite }
.show-aurora { animation:show-aurora 14s ease-in-out infinite alternate;mix-blend-mode:screen }
.show-beam {
  padding:1px;pointer-events:none;
  background:conic-gradient(from var(--beam),transparent 0 72%,#d4a64a 86%,#fff 91%,transparent 100%);
  -webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;
  mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude;
  animation:show-beam 6s linear infinite
}
.show-back { transform:translate(calc(var(--px,0) * -22px),calc(var(--py,0) * -22px));transition:transform .6s cubic-bezier(.2,.8,.2,1) }
.show-front { transform:translate(calc(var(--px,0) * 10px),calc(var(--py,0) * 10px));transition:transform .6s cubic-bezier(.2,.8,.2,1) }
.show-progress { transform-origin:left;animation:show-progress ${HOLD_SECONDS}s linear both }
.show-drift { animation:show-drift ${HOLD_SECONDS + 2}s ease-out both }
.show-fade { animation:show-fade .85s cubic-bezier(.16,1,.3,1) both }
.show-line { transform-origin:left;animation:show-line 1s cubic-bezier(.16,1,.3,1) both }
.show-shine { animation:show-shine 1.7s .45s cubic-bezier(.4,0,.2,1) both }

.show-glass {
  border:1px solid rgba(255,255,255,.16);
  background:linear-gradient(145deg,rgba(255,255,255,.12),rgba(7,21,47,.46) 45%,rgba(7,21,47,.68));
  -webkit-backdrop-filter:blur(18px) saturate(140%);backdrop-filter:blur(18px) saturate(140%);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.22),0 20px 50px rgba(7,21,47,.32);
}
.show-glare { background:radial-gradient(340px circle at var(--mx,20%) var(--my,0%),rgba(255,255,255,.12),transparent 65%) }

@media(prefers-reduced-motion:reduce) {
  .show-progress,.show-grow,.show-drift,.show-letter,.show-fade,.show-line,.show-float,.show-aurora,.show-beam { animation:none }
  .show-back,.show-front { transform:none }
  .show-shine { display:none }
}
`;

const SUMMARY_FACTS = ["Price", "Land area", "Facing", "Documents"];

/** Animates the first numeric figure in a formatted value from zero. */
function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    const found = value.match(/\d[\d,]*/);
    if (
      !el ||
      !found ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const target = Number(found[0].replace(/,/g, ""));
    const counter = { n: 0 };
    const tween = gsap.to(counter, {
      n: target,
      duration: 1.4,
      delay: 0.4,
      ease: "power3.out",
      onUpdate: () => {
        el.textContent = value.replace(
          found[0],
          Math.round(counter.n).toLocaleString("en-IN"),
        );
      },
    });
    return () => {
      tween.kill();
    };
  }, [value]);

  return (
    <span ref={ref} className="tabular-nums">
      {value}
    </span>
  );
}

export default function PropertyStory({
  scenes,
  opening,
  onSelect,
  refreshKey,
}: {
  scenes: Scene[];
  opening: { src: string; alt: string };
  onSelect: (id: string) => void;
  /** Change this when content above the section changes height. */
  refreshKey?: string | number;
}) {
  const root = useRef<HTMLElement>(null);
  const panels = useRef<HTMLDivElement>(null);
  const thumbs = useRef<(HTMLButtonElement | null)[]>([]);
  const mountedRef = useRef(false);

  const [{ active, previous, from }, setSlide] = useState({
    active: 0,
    previous: -1,
    from: "inset(32% 32% 32% 32% round 8px)",
  });
  const [held, setHeld] = useState(false);
  const [inView, setInView] = useState(false);

  const select = (index: number) => {
    if (index === active) return;
    let origin = "inset(32% 32% 32% 32% round 8px)";
    const thumb = thumbs.current[index]?.getBoundingClientRect();
    const stageBox = panels.current
      ?.querySelector("[data-stage]")
      ?.getBoundingClientRect();
    if (thumb && stageBox) {
      const bleed = 16;
      origin = `inset(${thumb.top - stageBox.top + bleed}px ${
        stageBox.right - thumb.right + bleed
      }px ${stageBox.bottom - thumb.bottom + bleed}px ${
        thumb.left - stageBox.left + bleed
      }px round 4px)`;
    }
    setSlide({ active: index, previous: active, from: origin });
  };

  useEffect(() => {
    const el = panels.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.35 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();

    media.add("(prefers-reduced-motion: no-preference)", () => {
      const scopeEl = root.current;
      if (!scopeEl) return;

      const context = gsap.context(() => {
        const q = gsap.utils.selector(scopeEl);
        const art = q("[data-art]")[0];

        if (art) {
          gsap
            .timeline({
              scrollTrigger: {
                trigger: art,
                start: "clamp(top 85%)",
                end: "clamp(center 45%)",
                scrub: 0.8,
              },
            })
            .fromTo(
              q("[data-cover]"),
              { opacity: 0 },
              { opacity: 1, ease: "power1.in" },
              0,
            )
            .fromTo(
              q("[data-tint]"),
              { opacity: 0 },
              { opacity: 0.4 },
              0,
            )
            .fromTo(
              q("[data-letters]"),
              { scale: 1.35, svgOrigin: "300 180" },
              { scale: 1, ease: "power2.out" },
              0,
            );
        }

        const copy = q("[data-copy]")[0];
        if (copy) {
          gsap.fromTo(
            q("[data-word]"),
            { opacity: 0.14, y: 12 },
            {
              opacity: 1,
              y: 0,
              stagger: 0.04,
              ease: "none",
              scrollTrigger: {
                trigger: copy,
                start: "clamp(top 90%)",
                end: "clamp(bottom 60%)",
                scrub: 0.7,
              },
            },
          );
        }

        if (panels.current) {
          gsap.fromTo(
            q("[data-stage]"),
            { clipPath: "inset(8% 12% 8% 12% round 8px)", scale: 0.94 },
            {
              clipPath: "inset(0% 0% 0% 0% round 6px)",
              scale: 1,
              ease: "none",
              scrollTrigger: {
                trigger: panels.current,
                start: "clamp(top 95%)",
                end: "clamp(top 32%)",
                scrub: 0.8,
              },
            },
          );

          gsap.fromTo(
            q("[data-thumb]"),
            { opacity: 0, y: 28 },
            {
              opacity: 1,
              y: 0,
              stagger: 0.08,
              duration: 0.7,
              ease: "power3.out",
              scrollTrigger: {
                trigger: panels.current,
                start: "top 65%",
                toggleActions: "play none none reverse",
              },
            },
          );
        }
      }, root);

      return () => context.revert();
    });

    return () => media.revert();
  }, []);

  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }
    ScrollTrigger.refresh();
  }, [refreshKey]);

  const scene = scenes[active];
  const price = scene.facts.find(([key]) => key === "Price")?.[1];

  return (
    <section
      ref={root}
      className="overflow-x-clip bg-white py-section"
      aria-label="Plots and villas showcase"
    >
      <style>{STORY_CSS}</style>

      <Container>
        {/* Story headline mask and supporting narrative */}
        <div className="grid items-center gap-8 md:grid-cols-2 md:gap-12 lg:gap-16">
          <h2 className="sr-only">From Vision to Reality.</h2>
          <div
            data-art
            className="relative aspect-[5/3] overflow-hidden bg-navy"
            aria-hidden="true"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={opening.src}
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div data-tint className="absolute inset-0 bg-navy opacity-40" />
            <svg
              data-cover
              className="absolute -inset-px h-[calc(100%+2px)] w-[calc(100%+2px)]"
              viewBox="0 0 600 360"
            >
              <mask
                id="headline-cut"
                maskUnits="userSpaceOnUse"
                x="-1000"
                y="-1000"
                width="2600"
                height="2400"
              >
                <rect x="-1000" y="-1000" width="2600" height="2400" fill="white" />
                <g
                  data-letters
                  className="font-heading font-medium"
                  fill="black"
                  fontSize="106"
                >
                  <text x="10" y="155" textLength="580" lengthAdjust="spacingAndGlyphs">
                    From Vision
                  </text>
                  <text x="10" y="275" textLength="510" lengthAdjust="spacingAndGlyphs">
                    to Reality.
                  </text>
                </g>
              </mask>
              <rect
                x="-1000"
                y="-1000"
                width="2600"
                height="2400"
                fill="white"
                mask="url(#headline-cut)"
              />
            </svg>
          </div>

          <div data-copy>
            <h3 className="font-heading text-h3 font-normal tracking-[-0.03em] text-navy">
              Designed for Living. Created for Generations.
            </h3>
            <p className="mt-4 max-w-[54ch] text-body leading-[1.75] text-muted">
              {STORY_DESCRIPTION.split(" ").map((word, index) => (
                <span key={index}>
                  <span data-word className="inline-block">
                    {word}
                  </span>{" "}
                </span>
              ))}
            </p>
          </div>
        </div>

        {/* Interactive architectural showcase stage */}
        <div ref={panels} className="mt-12 lg:mt-14">
          <div
            data-stage
            onPointerMove={(event) => {
              if (event.pointerType !== "mouse") return;
              const box = event.currentTarget.getBoundingClientRect();
              event.currentTarget.style.setProperty(
                "--px",
                String((event.clientX - box.left) / box.width - 0.5),
              );
              event.currentTarget.style.setProperty(
                "--py",
                String((event.clientY - box.top) / box.height - 0.5),
              );
            }}
            onPointerLeave={(event) => {
              event.currentTarget.style.setProperty("--px", "0");
              event.currentTarget.style.setProperty("--py", "0");
            }}
            className="relative h-[700px] overflow-hidden rounded-md bg-navy text-white lg:h-[620px]"
          >
            {/* Expanding image transition from active thumbnail */}
            <div className="show-back absolute -inset-4">
              {previous >= 0 && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={scenes[previous].image}
                  alt=""
                  className="absolute inset-0 h-full w-full scale-[1.06] object-cover"
                />
              )}
              <div
                key={active}
                className="show-grow absolute inset-0"
                style={{ "--from": from } as CSSProperties}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={scene.image}
                  alt={scene.alt}
                  className="show-drift h-full w-full object-cover"
                />
              </div>
            </div>
            <div className="absolute inset-0 bg-[linear-gradient(0deg,rgb(7_21_47/.72)_0%,transparent_55%,rgb(7_21_47/.25)_100%)]" />

            {/* Ambient light accents */}
            <div
              aria-hidden="true"
              className="show-aurora pointer-events-none absolute -left-20 -top-24 size-80 rounded-full bg-gold/25 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="show-aurora pointer-events-none absolute -bottom-32 right-10 size-96 rounded-full bg-royal-blue/45 blur-3xl"
              style={{ animationDelay: "-7s" }}
            />

            {/* Floating price callout */}
            {price && (
              <div className="show-front absolute right-6 top-20 hidden lg:block">
                <div className="show-float">
                  <div
                    key={`price-${active}`}
                    className="show-fade"
                    style={{ animationDelay: "650ms" }}
                  >
                    <div className="show-glass relative rounded-sm px-6 py-4">
                      <div className="show-beam absolute inset-0 rounded-sm" />
                      <p className="text-[11px] uppercase tracking-[0.2em] text-white/65">
                        Price
                      </p>
                      <p className="mt-1 font-heading text-2xl font-normal tracking-[-0.02em]">
                        <CountUp value={price} />
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Scene counter */}
            <p className="show-glass absolute right-4 top-4 rounded-sm px-4 py-2 font-heading text-small tracking-[0.18em] tabular-nums lg:right-6 lg:top-6">
              <span className="text-gold">
                {String(active + 1).padStart(2, "0")}
              </span>
              <span className="text-white/60">
                {" "}
                / {String(scenes.length).padStart(2, "0")}
              </span>
            </p>

            {/* Scene details glass panel */}
            <div
              className="show-front show-glass absolute inset-x-3 bottom-[100px] overflow-hidden rounded-sm lg:bottom-6 lg:left-6 lg:right-auto lg:top-6 lg:w-[420px]"
              onPointerMove={(event) => {
                const box = event.currentTarget.getBoundingClientRect();
                event.currentTarget.style.setProperty(
                  "--mx",
                  `${event.clientX - box.left}px`,
                );
                event.currentTarget.style.setProperty(
                  "--my",
                  `${event.clientY - box.top}px`,
                );
              }}
            >
              <div className="show-beam absolute inset-0 rounded-sm" />
              <div className="show-glare pointer-events-none absolute inset-0" />
              <div
                key={`shine-${active}`}
                className="show-shine pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/12 to-transparent"
              />

              <div
                key={`info-${active}`}
                className="relative flex h-full flex-col justify-center p-5 lg:p-8"
              >
                <p className="show-fade flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.22em] text-gold">
                  <span className="show-line h-px w-7 bg-gold" />
                  {scene.kicker}
                </p>

                <h3
                  aria-label={scene.title}
                  className="mt-3 font-heading text-2xl font-normal leading-[1.1] tracking-[-0.03em] lg:mt-4 lg:text-[2.15rem]"
                >
                  {scene.title.split(" ").map((word, wordIndex, words) => {
                    const before = words.slice(0, wordIndex).join("").length;
                    return (
                      <span key={wordIndex} aria-hidden="true">
                        <span className="inline-block whitespace-nowrap">
                          {Array.from(word).map((char, charIndex) => (
                            <span
                              key={charIndex}
                              className="show-letter"
                              style={{
                                animationDelay: `${300 + (before + charIndex) * 26}ms`,
                              }}
                            >
                              {char}
                            </span>
                          ))}
                        </span>{" "}
                      </span>
                    );
                  })}
                </h3>

                {scene.facts.length > 0 ? (
                  <dl className="mt-4 lg:mt-6">
                    {scene.facts
                      .filter(([key]) => SUMMARY_FACTS.includes(key))
                      .map(([key, value], rowIndex) => (
                        <div
                          key={key}
                          className="relative flex items-baseline justify-between gap-4 py-2 lg:py-2.5"
                        >
                          <span
                            className="show-line absolute inset-x-0 top-0 h-px bg-white/20"
                            style={{ animationDelay: `${400 + rowIndex * 90}ms` }}
                          />
                          <dt
                            className="show-fade text-[11px] uppercase tracking-[0.16em] text-white/60"
                            style={{ animationDelay: `${450 + rowIndex * 90}ms` }}
                          >
                            {key}
                          </dt>
                          <dd
                            className="show-fade text-right font-heading text-small font-normal text-white lg:text-body"
                            style={{ animationDelay: `${500 + rowIndex * 90}ms` }}
                          >
                            {key === "Price" || key === "Land area" ? (
                              <CountUp value={value} />
                            ) : (
                              value
                            )}
                          </dd>
                        </div>
                      ))}
                  </dl>
                ) : (
                  <p
                    className="show-fade mt-4 text-small leading-[1.7] text-white/85 lg:text-body"
                    style={{ animationDelay: "500ms" }}
                  >
                    {scene.text}
                  </p>
                )}

                {scene.id && (
                  <div
                    className="show-fade mt-4 lg:mt-6"
                    style={{ animationDelay: "820ms" }}
                  >
                    <button
                      type="button"
                      onClick={() => onSelect(scene.id!)}
                      className="group inline-flex min-h-11 items-center gap-3.5 rounded-sm bg-white px-5 py-2.5 text-small font-medium text-navy transition-colors duration-300 ease-smooth hover:bg-gold focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-gold motion-reduce:transition-none"
                    >
                      <span>View details</span>
                      <svg
                        className="size-4 transition-transform duration-300 ease-smooth group-hover:translate-x-1 motion-reduce:transition-none"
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
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Thumbnail dock with progress bar */}
            <div
              className="show-glass absolute inset-x-3 bottom-3 grid grid-cols-5 gap-2 rounded-sm p-2 lg:bottom-6 lg:left-[466px] lg:right-6 lg:gap-3 lg:p-2.5"
              onMouseEnter={() => setHeld(true)}
              onMouseLeave={() => setHeld(false)}
            >
              {scenes.map((item, index) => (
                <button
                  key={item.title}
                  data-thumb
                  ref={(el) => {
                    thumbs.current[index] = el;
                  }}
                  type="button"
                  onClick={() => select(index)}
                  aria-pressed={index === active}
                  aria-label={item.title}
                  className="group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                >
                  <span
                    className={`block h-13 overflow-hidden rounded-[2px] transition-opacity duration-300 lg:h-15 ${
                      index === active
                        ? "opacity-100"
                        : "opacity-50 group-hover:opacity-90"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.image}
                      alt=""
                      className="h-full w-full object-cover transition-transform duration-700 ease-smooth group-hover:scale-105"
                    />
                  </span>
                  <span className="mt-1.5 block h-0.5 overflow-hidden bg-white/25">
                    {index === active && (
                      <span
                        className="show-progress block h-full bg-gold"
                        style={{
                          animationPlayState:
                            held || !inView ? "paused" : "running",
                        }}
                        onAnimationEnd={() =>
                          select((index + 1) % scenes.length)
                        }
                      />
                    )}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
