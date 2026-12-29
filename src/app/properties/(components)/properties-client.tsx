"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "../../../components/ui/button";
import { Container } from "../../../components/ui/container";
import HeroIntro from "./HeroIntro";
import PropertyStory from "./PropertyStory";
import { PropertyDetailsModal, PropertyImage } from "./property-details-modal";
import {
  COMPANY_NAME,
  HERO_WALL_ROWS,
  HERO_WALL_SPEEDS,
  PROPERTIES,
  PROPERTY_CATEGORIES,
  PROPERTY_FACINGS,
  PROPERTY_STATUSES,
  SHOWCASE_MEDIA,
  SHOWCASE_SCENES,
  STATUS_BADGE_STYLES,
  WIKIMEDIA_CREDITS,
  formatPriceLakhs,
  getPropertyPhotoUrl,
  getRatePerSqft,
  getWhatsAppUrl,
  mapTypeParamToCategory,
  type Property,
  type PropertyCategory,
  type PropertyFacing,
  type PropertyStatus,
  type SortOption,
} from "./properties-data";

const PAGE_CSS = `
@keyframes wall {
  from { transform:translateX(0) }
  to { transform:translateX(-50%) }
}
@keyframes rise {
  from { opacity:0;transform:translateY(24px) }
  to { opacity:1;transform:none }
}
@keyframes line {
  from { transform:scaleX(0) }
  to { transform:scaleX(1) }
}

.anim-wall { animation:wall 18s linear infinite;will-change:transform }
.anim-rise { animation:rise .85s cubic-bezier(.22,1,.36,1) both }
.anim-line { transform-origin:left;animation:line .95s .45s cubic-bezier(.22,1,.36,1) both }
.intro-wait .anim-rise,.intro-wait .anim-line { animation-play-state:paused }

@media(prefers-reduced-motion:reduce) {
  .anim-wall,.anim-rise,.anim-line { animation:none }
}
`;

function ScrollProgress() {
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (bar.current) {
        bar.current.style.transform = `scaleX(${
          max > 0 ? window.scrollY / max : 0
        })`;
      }
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <div
      ref={bar}
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[45] h-[2px] origin-left bg-gold"
      style={{ transform: "scaleX(0)" }}
    />
  );
}

function HeroWall() {
  return (
    <div
      className="absolute inset-0 -z-20 flex flex-col gap-3 overflow-hidden"
      aria-hidden="true"
    >
      {HERO_WALL_ROWS.map((row, rowIndex) => (
        <div key={rowIndex} className="min-h-0 flex-1">
          <div
            className="anim-wall flex h-full w-max"
            style={{ animationDuration: `${HERO_WALL_SPEEDS[rowIndex]}s` }}
          >
            {[...row, ...row].map((photoIndex, itemIndex) => (
              <div key={itemIndex} className="aspect-[4/3] h-full shrink-0 pr-3">
                <PropertyImage
                  src={getPropertyPhotoUrl(photoIndex, 960)}
                  alt=""
                  eager
                  className="h-full w-full rounded-sm object-cover"
                />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`min-h-9 rounded-sm border px-3.5 py-1.5 text-small transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
        active
          ? "border-navy bg-navy text-white"
          : "border-border bg-white text-foreground hover:border-navy"
      }`}
    >
      {children}
    </button>
  );
}

function PropertiesCatalog({
  initialCategory,
  introDone,
  onOpenProperty,
}: {
  initialCategory: PropertyCategory | "All";
  introDone: boolean;
  onOpenProperty: (property: Property) => void;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<PropertyCategory | "All">(
    initialCategory,
  );
  const [budget, setBudget] = useState<number>(0);
  const [facing, setFacing] = useState<PropertyFacing | "All">("All");
  const [status, setStatus] = useState<PropertyStatus | "All">("All");
  const [sort, setSort] = useState<SortOption>("default");

  const results = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    const filtered = PROPERTIES.filter((property) => {
      const matchesQuery =
        !normalized ||
        property.name.toLowerCase().includes(normalized) ||
        property.location.toLowerCase().includes(normalized) ||
        property.id.toLowerCase().includes(normalized) ||
        property.category.toLowerCase().includes(normalized);

      return (
        matchesQuery &&
        (category === "All" || property.category === category) &&
        (budget === 0 || property.priceLakhs <= budget) &&
        (facing === "All" || property.facing === facing) &&
        (status === "All" || property.status === status)
      );
    });

    if (sort === "price") {
      filtered.sort((a, b) => a.priceLakhs - b.priceLakhs);
    } else if (sort === "size") {
      filtered.sort((a, b) => a.sqft - b.sqft);
    }

    return filtered;
  }, [query, category, budget, facing, status, sort]);

  const resetFilters = () => {
    setQuery("");
    setCategory("All");
    setBudget(0);
    setFacing("All");
    setStatus("All");
    setSort("default");
  };

  const fieldClass =
    "mt-2 h-11 w-full rounded-sm border border-border bg-white px-3.5 text-small text-foreground transition-colors focus:border-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";
  const labelClass =
    "block text-eyebrow font-medium uppercase tracking-[0.14em] text-muted";

  return (
    <>
      {/* Search & Filter Panel */}
      <section
        className="relative z-10 -mt-24 bg-transparent pb-8 lg:-mt-28"
        aria-label="Search properties"
      >
        <Container>
          <div
            className={`transition-all delay-200 duration-700 ease-smooth motion-reduce:transition-none ${
              introDone
                ? "translate-y-0 opacity-100"
                : "translate-y-6 opacity-0"
            }`}
          >
            <form
              onSubmit={(event) => event.preventDefault()}
              className="rounded-md border border-border bg-white p-5 shadow-[0_24px_60px_rgba(7,21,47,0.12)] sm:p-7"
            >
              <div className="grid items-end gap-4 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_auto]">
                <div>
                  <label className={labelClass} htmlFor="property-search">
                    Search
                  </label>
                  <input
                    id="property-search"
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Plot name, location, or ID"
                    className={fieldClass}
                  />
                </div>

                <div>
                  <label className={labelClass} htmlFor="property-category">
                    Category
                  </label>
                  <select
                    id="property-category"
                    className={fieldClass}
                    value={category}
                    onChange={(event) =>
                      setCategory(
                        event.target.value as PropertyCategory | "All",
                      )
                    }
                  >
                    <option value="All">All categories</option>
                    {PROPERTY_CATEGORIES.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelClass} htmlFor="property-budget">
                    Max budget
                  </label>
                  <select
                    id="property-budget"
                    className={fieldClass}
                    value={budget}
                    onChange={(event) => setBudget(Number(event.target.value))}
                  >
                    <option value={0}>Any budget</option>
                    <option value={30}>Up to ₹ 30 Lakhs</option>
                    <option value={50}>Up to ₹ 50 Lakhs</option>
                    <option value={100}>Up to ₹ 100 Lakhs</option>
                  </select>
                </div>

                <a
                  href="#listings"
                  className="flex h-11 items-center justify-center rounded-sm bg-navy px-7 text-small font-medium text-white transition-colors duration-300 ease-smooth hover:bg-royal-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                >
                  Show {results.length}{" "}
                  {results.length === 1 ? "property" : "properties"}
                </a>
              </div>

              <div className="mt-6 grid gap-4 border-t border-border pt-5 lg:grid-cols-[auto_auto_1fr] lg:items-center lg:gap-6">
                <div
                  className="flex flex-wrap items-center gap-2"
                  role="group"
                  aria-label="Filter by facing"
                >
                  <span className="mr-1 text-eyebrow font-medium uppercase tracking-[0.14em] text-muted">
                    Facing
                  </span>
                  <FilterChip
                    active={facing === "All"}
                    onClick={() => setFacing("All")}
                  >
                    Any
                  </FilterChip>
                  {PROPERTY_FACINGS.map((item) => (
                    <FilterChip
                      key={item}
                      active={facing === item}
                      onClick={() => setFacing(item)}
                    >
                      {item}
                    </FilterChip>
                  ))}
                </div>

                <div
                  className="flex flex-wrap items-center gap-2"
                  role="group"
                  aria-label="Filter by status"
                >
                  <span className="mr-1 text-eyebrow font-medium uppercase tracking-[0.14em] text-muted">
                    Status
                  </span>
                  <FilterChip
                    active={status === "All"}
                    onClick={() => setStatus("All")}
                  >
                    Any
                  </FilterChip>
                  {PROPERTY_STATUSES.map((item) => (
                    <FilterChip
                      key={item}
                      active={status === item}
                      onClick={() => setStatus(item)}
                    >
                      {item}
                    </FilterChip>
                  ))}
                </div>

                <div className="flex items-center gap-3 lg:justify-end">
                  <label
                    className="shrink-0 text-eyebrow font-medium uppercase tracking-[0.14em] text-muted"
                    htmlFor="property-sort"
                  >
                    Sort
                  </label>
                  <select
                    id="property-sort"
                    className="h-9 rounded-sm border border-border bg-white px-3 text-small text-foreground focus:border-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                    value={sort}
                    onChange={(event) =>
                      setSort(event.target.value as SortOption)
                    }
                  >
                    <option value="default">Featured</option>
                    <option value="price">Price, low to high</option>
                    <option value="size">Size, small to large</option>
                  </select>
                </div>
              </div>
            </form>
          </div>
        </Container>
      </section>

      {/* Interactive Property Story */}
      <PropertyStory
        scenes={SHOWCASE_SCENES}
        opening={SHOWCASE_MEDIA[0]}
        onSelect={(id) => {
          const found = PROPERTIES.find((item) => item.id === id);
          if (found) onOpenProperty(found);
        }}
        refreshKey={results.length}
      />

      {/* Property Listings Grid */}
      <section id="listings" className="scroll-mt-24 bg-background py-section">
        <Container>
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
            <div>
              <p className="text-eyebrow font-medium uppercase tracking-[0.18em] text-muted">
                Available listings
              </p>
              <h2 className="mt-2 font-heading text-h2 font-normal tracking-[-0.035em] text-navy">
                Plots available now
              </h2>
              <p className="mt-2 text-small text-muted tabular-nums">
                Showing {results.length} of {PROPERTIES.length} properties
              </p>
            </div>

            <button
              type="button"
              onClick={resetFilters}
              className="min-h-10 text-small font-medium text-navy underline decoration-gold underline-offset-[6px] transition-colors hover:text-royal-blue focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
            >
              Clear all filters
            </button>
          </div>

          {results.length === 0 ? (
            <div className="rounded-sm border border-dashed border-border bg-white p-14 text-center">
              <p className="font-heading text-h3 font-normal text-navy">
                No properties match these filters
              </p>
              <p className="mt-2 text-small text-muted">
                Try a different search term, higher budget, or clear the active
                filters.
              </p>
              <div className="mt-7 flex justify-center">
                <Button onClick={resetFilters} variant="inverse">
                  Clear filters
                </Button>
              </div>
            </div>
          ) : (
            <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">
              {results.map((property) => (
                <article
                  key={property.id}
                  className="group flex h-full flex-col overflow-hidden rounded-sm border border-border bg-white transition-shadow duration-500 ease-smooth hover:shadow-[0_18px_40px_rgba(7,21,47,0.08)]"
                >
                  <button
                    type="button"
                    onClick={() => onOpenProperty(property)}
                    aria-label={`View details for ${property.name}`}
                    className="relative aspect-[4/3] w-full overflow-hidden bg-navy text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-gold"
                  >
                    <PropertyImage
                      src={property.image}
                      alt={`${property.category} property: ${property.name}`}
                      className="h-full w-full object-cover transition-transform duration-700 ease-smooth group-hover:scale-[1.04]"
                    />
                    <div className="absolute inset-0 bg-[linear-gradient(0deg,rgb(7_21_47/.72)_0%,transparent_55%)]" />

                    <span
                      className={`absolute left-4 top-4 rounded-sm px-3 py-1 text-eyebrow font-medium uppercase tracking-[0.12em] ${STATUS_BADGE_STYLES[property.status]}`}
                    >
                      {property.status}
                    </span>

                    <span className="absolute right-4 top-4 rounded-sm bg-navy/80 px-2.5 py-1 text-eyebrow text-white backdrop-blur-sm">
                      {property.category}
                    </span>

                    <p className="absolute bottom-4 left-4 font-heading text-2xl font-normal tracking-[-0.02em] text-white tabular-nums">
                      {formatPriceLakhs(property.priceLakhs)}
                    </p>
                  </button>

                  <div className="flex flex-1 flex-col p-6">
                    <div className="mb-5">
                      <h3 className="font-heading text-h4 font-normal leading-snug tracking-[-0.02em] text-navy">
                        {property.name}
                      </h3>
                      <p className="mt-1.5 text-small text-muted">
                        {property.location} · {property.id}
                      </p>
                    </div>

                    <dl className="mt-auto grid grid-cols-2 gap-x-4 gap-y-4 border-y border-border py-4 text-small">
                      <div>
                        <dt className="text-eyebrow uppercase tracking-[0.12em] text-muted">
                          Area
                        </dt>
                        <dd className="mt-0.5 text-navy tabular-nums">
                          {property.sqft.toLocaleString("en-IN")} sq.ft
                        </dd>
                      </div>
                      <div>
                        <dt className="text-eyebrow uppercase tracking-[0.12em] text-muted">
                          Dimensions
                        </dt>
                        <dd className="mt-0.5 text-navy">
                          {property.dimensions}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-eyebrow uppercase tracking-[0.12em] text-muted">
                          Facing
                        </dt>
                        <dd className="mt-0.5 text-navy">{property.facing}</dd>
                      </div>
                      <div>
                        <dt className="text-eyebrow uppercase tracking-[0.12em] text-muted">
                          Rate
                        </dt>
                        <dd className="mt-0.5 text-navy tabular-nums">
                          ₹ {getRatePerSqft(property).toLocaleString("en-IN")} /
                          sq.ft
                        </dd>
                      </div>
                    </dl>

                    <div className="flex gap-3 pt-5">
                      <button
                        type="button"
                        onClick={() => onOpenProperty(property)}
                        className="flex-1 min-h-11 rounded-sm bg-navy px-4 text-small font-medium text-white transition-colors duration-300 ease-smooth hover:bg-royal-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                      >
                        View details
                      </button>

                      <a
                        href={getWhatsAppUrl(
                          `Hi, I am interested in ${property.name} (${property.id}).`,
                        )}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex min-h-11 items-center justify-center rounded-sm bg-gold px-5 text-small font-medium text-navy transition-colors duration-300 ease-smooth hover:bg-gold-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                      >
                        Enquire
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </Container>
      </section>
    </>
  );
}

export function PropertiesClient() {
  const searchParams = useSearchParams();
  const typeParam = searchParams.get("type");
  const initialCategory = mapTypeParamToCategory(typeParam);

  const [introDone, setIntroDone] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(
    null,
  );

  return (
    <main className="min-h-screen overflow-x-clip bg-background text-foreground">
      <style>{PAGE_CSS}</style>

      <ScrollProgress />
      <HeroIntro name={COMPANY_NAME} onDone={() => setIntroDone(true)} />

      {/* Full-Bleed Dark Hero (slides cleanly behind transparent fixed navbar) */}
      <div className="-mt-22 max-md:-mt-18">
        <section
          className={`relative isolate flex min-h-[100svh] items-center overflow-hidden bg-navy text-white ${
            introDone ? "" : "intro-wait"
          }`}
        >
          <HeroWall />

          <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(7_21_47/.92)_0%,rgb(7_21_47/.72)_58%,rgb(7_21_47/.35)_100%)] max-md:bg-[rgb(7_21_47/.68)]" />
          <div className="absolute inset-x-0 bottom-0 -z-10 h-44 bg-gradient-to-t from-navy/75 to-transparent" />

          <Container className="pb-36 pt-28">
            <p
              className="anim-rise text-eyebrow font-medium uppercase tracking-[0.2em] text-gold"
              style={{ animationDelay: "80ms" }}
            >
              Verified plots and properties
            </p>

            <h1 className="mt-5 font-heading text-h1 font-normal leading-[1.02] tracking-[-0.04em]">
              <span
                className="anim-rise block"
                style={{ animationDelay: "180ms" }}
              >
                Land you can trust.
              </span>
              <span
                className="anim-rise block text-gold"
                style={{ animationDelay: "320ms" }}
              >
                Plots worth building on.
              </span>
            </h1>

            <div className="anim-line mt-7 h-px w-24 bg-gold" />

            <p
              className="anim-rise mt-6 max-w-[46ch] text-body-lg leading-[1.6] text-white/85"
              style={{ animationDelay: "480ms" }}
            >
              Browse residential, commercial and agricultural land with clear
              titles, road access and nearby amenities shown up front.
            </p>

            <div
              className="anim-rise mt-9 flex flex-wrap items-center gap-4"
              style={{ animationDelay: "620ms" }}
            >
              <Button href="#listings" variant="inverse">
                View properties
              </Button>

              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[60px] items-center rounded-sm border border-white/40 px-7 text-small font-medium text-white transition-colors duration-300 ease-smooth hover:border-white hover:bg-white hover:text-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
              >
                Chat on WhatsApp
              </a>
            </div>
          </Container>
        </section>
      </div>

      {/* Filters, Story, and Listings (keyed to URL ?type= for clean navigation sync) */}
      <PropertiesCatalog
        key={typeParam ?? "all"}
        initialCategory={initialCategory}
        introDone={introDone}
        onOpenProperty={setSelectedProperty}
      />

      {/* Closing Site Visit CTA */}
      <section className="bg-background pb-section">
        <Container>
          <div className="flex flex-wrap items-center justify-between gap-8 rounded-sm bg-navy p-8 text-white sm:p-12 lg:p-16">
            <div>
              <p className="text-eyebrow uppercase tracking-[0.2em] text-gold">
                Visit in person
              </p>
              <h2 className="mt-3 font-heading text-h2 font-normal tracking-[-0.035em] text-white">
                See the land before you decide.
              </h2>
              <p className="mt-3 max-w-[46ch] text-body text-white/75">
                Book a free site visit with our team. No registration needed.
              </p>
            </div>

            <Button href="/contact" variant="inverse">
              Book a site visit
            </Button>
          </div>
        </Container>
      </section>

      {/* Wikimedia Commons licence attribution */}
      {WIKIMEDIA_CREDITS.length > 0 && (
        <p className="bg-background px-gutter pb-10 text-center text-eyebrow leading-6 text-muted">
          Photos from Wikimedia Commons:{" "}
          {WIKIMEDIA_CREDITS.map((file, index) => (
            <a
              key={file}
              href={`https://commons.wikimedia.org/wiki/File:${encodeURIComponent(
                file.replace(/ /g, "_"),
              )}`}
              target="_blank"
              rel="noreferrer"
              className="mx-1 underline underline-offset-2 hover:text-navy"
            >
              {index + 1}
            </a>
          ))}
        </p>
      )}

      {selectedProperty && (
        <PropertyDetailsModal
          property={selectedProperty}
          onClose={() => setSelectedProperty(null)}
        />
      )}
    </main>
  );
}
