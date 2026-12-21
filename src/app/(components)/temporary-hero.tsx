export function TemporaryHero() {
  return (
    <section className="relative flex min-h-svh items-end overflow-hidden bg-navy text-white" aria-label="Nexus Homes introduction">
      <div className="nh-hero__image absolute inset-0" />
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgb(7_21_47/.72),rgb(7_21_47/.12)_78%),linear-gradient(0deg,rgb(7_21_47/.48),transparent_55%)] max-sm:bg-[linear-gradient(0deg,rgb(7_21_47/.72),rgb(7_21_47/.1)_90%)]" />
      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-gutter pb-[clamp(6rem,12vh,9rem)] max-sm:pb-32">
        <p className="mb-7 text-[11px] uppercase tracking-[.17em]">Nexus Homes <span className="px-2 text-gold">—</span> Building better tomorrows</p>
        <h1 className="max-w-[1000px] text-[clamp(3.8rem,10vw,9rem)] font-normal leading-[.94] tracking-[-.055em]">Places for<br />what comes next.</h1>
        <p className="mt-8 text-sm text-white/80">A more considered way to find your place.</p>
      </div>
      <a className="absolute bottom-11 right-[var(--spacing-gutter)] z-10 flex items-center gap-3 text-[11px] tracking-[.08em] text-white no-underline max-sm:left-[var(--spacing-gutter)] max-sm:right-auto" href="#brand-story"><span className="h-px w-8 bg-gold" />Scroll to discover</a>
    </section>
  );
}
