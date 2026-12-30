import { DevelopmentFlight } from "./development-flight";

const properties = [
  {
    label: "Plots",
    name: "Residential Plots",
    start: 0.15,
    headline: "Find the space to build your future.",
    description:
      "Thoughtfully planned residential plots that give you the freedom to create a place of your own.",
  },
  {
    label: "Villas",
    name: "Ready-to-Move Villas",
    start: 0.35,
    headline: "Your dream home, already waiting.",
    description:
      "Beautifully designed homes, ready for the next chapter of your life.",
  },
  {
    label: "Apartments",
    name: "Apartments",
    start: 0.55,
    headline: "More room for life’s possibilities.",
    description:
      "Modern living spaces designed around comfort, convenience and community.",
  },
  {
    label: "Commercial",
    name: "Commercial Spaces",
    start: 0.75,
    headline: "Spaces where businesses grow.",
    description:
      "Thoughtfully considered commercial spaces for businesses with ambitions.",
  },
];

const labelStyle =
  "mb-5 flex items-center gap-3 text-eyebrow font-medium uppercase tracking-[.16em] max-sm:mb-4 max-sm:text-[11px]";
const headingStyle =
  "max-w-[13ch] text-h2 font-normal leading-[1.05] tracking-[-.04em] text-balance";
const descriptionStyle =
  "mt-5 max-w-[26rem] text-body leading-relaxed text-white/90 max-sm:mt-4 max-sm:text-small";
const chapterStyle =
  "invisible col-start-1 row-start-1 opacity-0 transition-[opacity,visibility,translate] duration-300 ease-smooth data-active:visible data-active:opacity-100 motion-safe:not-data-active:translate-y-2 motion-reduce:transition-none";

export function CinematicHero() {
  return (
    <DevelopmentFlight
      categories={properties.map(({ label, start }) => ({ label, start }))}
    >
      <div data-chapter data-active="" className={chapterStyle}>
        <p className={labelStyle}>
          <span className="h-px w-8 bg-gold" />
          Welcome to Nexus Homes
        </p>
        <h1 className="text-[min(var(--text-display),13svh)] font-normal leading-[.96] tracking-[-.04em] max-sm:text-[min(14vw,11svh)]">
          {["Places for", "what comes", "next."].map((line) => (
            <span key={line} className="-mb-[.09em] block overflow-hidden pb-[.09em]">
              <span data-line className="block">
                {line}{" "}
              </span>
            </span>
          ))}
        </h1>
        <p className={`${descriptionStyle} text-balance`}>
          More than properties. Places where possibilities take shape.
        </p>
      </div>
      {properties.map(({ name, headline, description }, index) => (
        <div key={name} data-chapter className={chapterStyle}>
          <p className={labelStyle}>
            <span className="tabular-nums">0{index + 1}</span>
            <span className="text-gold">/</span>
            {name}
          </p>
          <h2 className={headingStyle}>{headline}</h2>
          <p className={descriptionStyle}>{description}</p>
        </div>
      ))}
      <div data-chapter className={chapterStyle}>
        <h2 className={headingStyle}>Every great beginning has a place.</h2>
        <a
          href="#brand-story"
          className="group mt-5 inline-flex min-h-11 items-center gap-3 border-b border-gold text-small font-medium"
        >
          Discover the Nexus Homes difference
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="size-5 shrink-0 stroke-current transition-transform ease-smooth motion-safe:group-hover:translate-x-1"
            fill="none"
            strokeWidth="1.5"
          >
            <path d="M2 12h19m-7-7 7 7-7 7" />
          </svg>
        </a>
      </div>
    </DevelopmentFlight>
  );
}
