import { DevelopmentFlight } from "./development-flight";

export function CinematicHero() {
  return (
    <DevelopmentFlight>
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgb(7_21_47/.72),rgb(7_21_47/.12)_78%),linear-gradient(0deg,rgb(7_21_47/.48),transparent_55%)] max-sm:bg-[linear-gradient(0deg,rgb(7_21_47/.72),rgb(7_21_47/.1)_90%)]" />
      <div className="relative z-10 mx-auto w-full max-w-site px-gutter pb-[clamp(6rem,12vh,9rem)] max-sm:pb-32">
        <p className="mb-7 text-[11px] uppercase tracking-[.17em]">
          Nexus Homes <span className="px-2 text-gold">—</span> Building better
          tomorrows
        </p>
        <h1 className="m-0 max-w-250 text-[clamp(3.8rem,10vw,9rem)] font-normal leading-[.94] tracking-[-.065em]">
          Places for
          <br />
          what comes next.
        </h1>
        <p className="mt-8 text-sm text-white/80">
          A more considered way to find your place.
        </p>
      </div>
      <a
        className="absolute bottom-[2.7rem] left-gutter z-10 flex items-center gap-3 text-[11px] tracking-[.08em] text-white no-underline max-sm:bottom-[2.4rem]"
        href="#brand-story"
      >
        <span className="h-px w-8 bg-gold" />
        Scroll to discover
      </a>
    </DevelopmentFlight>
  );
}
