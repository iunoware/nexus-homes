"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "../../../components/ui/button";
import { Container } from "../../../components/ui/container";
import {
  STATUS_BADGE_STYLES,
  formatPriceLakhs,
  getRatePerSqft,
  getWhatsAppUrl,
  type Property,
} from "./properties-data";

export function PropertyImage({
  src,
  alt,
  className = "",
  eager = false,
}: {
  src: string;
  alt: string;
  className?: string;
  eager?: boolean;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`bg-gradient-to-br from-royal-blue to-navy ${className}`}
      />
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

function PropertyMap({ nearby = false }: { nearby?: boolean }) {
  const [view, setView] = useState<"Map" | "Satellite">("Map");

  return (
    <div
      className={`relative isolate overflow-hidden rounded-sm border border-border ${
        nearby ? "aspect-[4/3]" : "aspect-[16/8]"
      } ${view === "Satellite" ? "bg-[#64735f]" : "bg-[#e9eaf0]"}`}
    >
      <div
        className={`absolute inset-0 transition-opacity duration-500 ${
          view === "Satellite" ? "opacity-40" : "opacity-100"
        }`}
        style={{
          backgroundImage:
            view === "Satellite"
              ? "repeating-linear-gradient(35deg, #64735f 0px, #64735f 25px, #7d896e 26px, #7d896e 45px)"
              : "linear-gradient(45deg, transparent 48%, #d9dce3 49%, #d9dce3 51%, transparent 52%)",
          backgroundSize: "70px 70px",
        }}
      />

      {/* Roads */}
      <div className="absolute left-[-10%] top-[46%] h-7 w-[120%] rotate-[-8deg] bg-white shadow-sm" />
      <div className="absolute left-[25%] top-[-30%] h-[160%] w-7 rotate-[13deg] bg-white shadow-sm" />
      <div className="absolute right-[25%] top-[-30%] h-[160%] w-6 rotate-[-10deg] bg-white shadow-sm" />

      {/* Nearby radius indicator */}
      <div className="absolute left-1/2 top-1/2 flex aspect-square w-[58%] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-dashed border-gold bg-gold/18">
        <div className="absolute left-[12%] top-[15%] size-2.5 rounded-full bg-navy ring-4 ring-white" />
        <div className="absolute right-[12%] top-[15%] size-2.5 rounded-full bg-navy ring-4 ring-white" />
        <div className="absolute bottom-[15%] left-[12%] size-2.5 rounded-full bg-navy ring-4 ring-white" />
        <div className="absolute bottom-[15%] right-[12%] size-2.5 rounded-full bg-navy ring-4 ring-white" />

        <div className="flex size-8 items-center justify-center rounded-full bg-navy ring-[6px] ring-white shadow-md">
          <div className="size-2 rounded-full bg-gold" />
        </div>
      </div>

      {/* View toggle */}
      <div className="absolute left-4 top-4 z-10 flex gap-1.5">
        {(["Map", "Satellite"] as const).map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={view === option}
            onClick={() => setView(option)}
            className={`min-h-9 rounded-sm px-3.5 py-1.5 text-eyebrow font-medium uppercase tracking-[0.12em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
              view === option
                ? "bg-navy text-white"
                : "bg-white text-navy hover:bg-background"
            }`}
          >
            {option}
          </button>
        ))}
      </div>

      <div className="absolute bottom-4 right-4 rounded-sm bg-white/95 px-3 py-1.5 text-eyebrow font-medium text-navy">
        {nearby ? "Nearby radius" : "Property location"}
      </div>
    </div>
  );
}

function PropertyGallery({ property }: { property: Property }) {
  const [selected, setSelected] = useState(0);
  const [videoSelected, setVideoSelected] = useState(false);

  return (
    <div>
      <div className="relative aspect-[16/10] overflow-hidden rounded-sm bg-navy">
        {videoSelected ? (
          <div className="flex h-full flex-col items-center justify-center bg-navy px-6 text-center text-white">
            <span className="flex size-14 items-center justify-center rounded-full bg-gold text-navy">
              <svg className="ml-0.5 size-5" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                <path d="M4 2.5l9 5.5-9 5.5V2.5z" />
              </svg>
            </span>
            <p className="mt-4 font-heading text-h4 font-normal">
              Video walkthrough
            </p>
            <p className="mt-2 text-small text-white/65">
              Video preview will be available soon.
            </p>
            <button
              type="button"
              onClick={() => setVideoSelected(false)}
              className="mt-5 min-h-10 rounded-sm border border-white/30 px-4 py-2 text-small text-white transition-colors hover:border-white hover:bg-white hover:text-navy"
            >
              Back to photos
            </button>
          </div>
        ) : (
          <PropertyImage
            src={property.gallery[selected]}
            alt={property.name}
            eager
            className="h-full w-full object-cover"
          />
        )}

        {!videoSelected && (
          <div className="absolute bottom-4 left-4 rounded-sm bg-navy/80 px-3 py-1.5 text-eyebrow font-medium tracking-[0.08em] text-white backdrop-blur-sm tabular-nums">
            {selected + 1} / {property.gallery.length} Photos
          </div>
        )}
      </div>

      {/* Thumbnail strip */}
      <div className="mt-3 grid grid-cols-4 gap-3">
        {property.gallery.slice(0, 3).map((imgSrc, index) => (
          <button
            key={imgSrc}
            type="button"
            onClick={() => {
              setSelected(index);
              setVideoSelected(false);
            }}
            aria-label={`View photo ${index + 1}`}
            aria-pressed={selected === index && !videoSelected}
            className={`relative aspect-[4/3] overflow-hidden rounded-sm border-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
              selected === index && !videoSelected
                ? "border-gold"
                : "border-transparent opacity-80 hover:opacity-100"
            }`}
          >
            <PropertyImage
              src={imgSrc}
              alt={`Property photo ${index + 1}`}
              className="h-full w-full object-cover"
            />
          </button>
        ))}

        <button
          type="button"
          onClick={() => setVideoSelected(true)}
          aria-pressed={videoSelected}
          className="flex aspect-[4/3] flex-col items-center justify-center gap-1.5 rounded-sm bg-navy text-white transition-colors hover:bg-royal-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          <span className="flex size-8 items-center justify-center rounded-full bg-gold text-navy">
            <svg className="ml-0.5 size-3.5" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M4 2.5l9 5.5-9 5.5V2.5z" />
            </svg>
          </span>
          <span className="text-eyebrow uppercase tracking-[0.14em]">Video</span>
        </button>
      </div>
    </div>
  );
}

function PropertyInformation({ property }: { property: Property }) {
  const rows: [string, string][] = [
    ["Property", `${property.name} · ${property.id}`],
    ["Category", property.category],
    [
      "Total area",
      `${property.sqft.toLocaleString("en-IN")} sq.ft · ${property.dimensions}`,
    ],
    [
      "Price",
      `${formatPriceLakhs(property.priceLakhs)} · ₹ ${getRatePerSqft(property).toLocaleString("en-IN")} / sq.ft`,
    ],
    ["Address", property.address],
    ["Facing", property.facing],
    ["Road access", property.road],
  ];

  const enquiryMessage = `Hi, I am interested in ${property.name} (${property.id}).`;
  const visitMessage = `I would like to book a site visit for ${property.name} (${property.id}).`;

  return (
    <div className="rounded-sm border border-border bg-white p-6 sm:p-8">
      <div className="flex items-center justify-between gap-3">
        <span
          className={`rounded-sm px-3 py-1 text-eyebrow font-medium uppercase tracking-[0.12em] ${STATUS_BADGE_STYLES[property.status]}`}
        >
          {property.status}
        </span>
        <span className="text-eyebrow uppercase tracking-[0.16em] text-muted">
          {property.id}
        </span>
      </div>

      <dl className="mt-5">
        {rows.map(([key, value]) => (
          <div
            key={key}
            className="flex flex-col justify-between gap-1 border-b border-border py-3.5 sm:flex-row sm:items-baseline sm:gap-5"
          >
            <dt className="shrink-0 text-eyebrow uppercase tracking-[0.12em] text-muted">
              {key}
            </dt>
            <dd className="m-0 text-left text-small leading-relaxed text-navy sm:max-w-[65%] sm:text-right tabular-nums">
              {value}
            </dd>
          </div>
        ))}
      </dl>

      {/* Legal information */}
      <div className="mt-6">
        <p className="text-eyebrow uppercase tracking-[0.16em] text-muted">
          Legal Information
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {property.legal.map((item) => (
            <span
              key={item}
              className="rounded-sm border border-gold/60 bg-gold/10 px-3 py-1.5 text-eyebrow font-medium text-navy"
            >
              {item}
            </span>
          ))}
        </div>
      </div>

      {/* Amenities */}
      <div className="mt-6">
        <p className="text-eyebrow uppercase tracking-[0.16em] text-muted">
          Amenities Nearby
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {property.amenities.map((item) => (
            <span
              key={item}
              className="rounded-sm bg-background px-3 py-1.5 text-eyebrow text-foreground"
            >
              {item}
            </span>
          ))}
        </div>
      </div>

      <p className="mt-6 text-small leading-[1.7] text-muted">
        {property.description}
      </p>

      <div className="mt-7 grid gap-3">
        <Button
          href={getWhatsAppUrl(enquiryMessage)}
          target="_blank"
          rel="noreferrer"
          variant="primary"
          className="w-full justify-between"
        >
          Enquire now
        </Button>

        <Button
          href={getWhatsAppUrl(visitMessage)}
          target="_blank"
          rel="noreferrer"
          variant="inverse"
          className="w-full justify-between"
        >
          Book a site visit
        </Button>

        <a
          href={getWhatsAppUrl(enquiryMessage)}
          target="_blank"
          rel="noreferrer"
          className="flex min-h-12 items-center justify-center rounded-sm border border-navy text-small font-medium text-navy transition-colors duration-300 ease-smooth hover:bg-navy hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          Chat on WhatsApp
        </a>
      </div>
    </div>
  );
}

export function PropertyDetailsModal({
  property,
  onClose,
}: {
  property: Property;
  onClose: () => void;
}) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement as HTMLElement | null;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      previousFocus?.focus?.();
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-navy/75 p-3 backdrop-blur-sm sm:p-6"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="property-modal-title"
        onClick={(event) => event.stopPropagation()}
        className="mx-auto my-4 w-full max-w-site overflow-hidden rounded-md bg-background sm:my-6"
      >
        {/* Sticky Modal Header */}
        <div className="sticky top-0 z-20 flex items-center justify-between border-b border-border bg-white px-5 py-4 sm:px-8">
          <div className="min-w-0 pr-4">
            <p className="text-eyebrow uppercase tracking-[0.18em] text-muted">
              Property Details
            </p>
            <p className="mt-0.5 truncate font-heading text-body-lg font-normal text-navy">
              {property.name}
            </p>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close property details"
            className="flex size-11 shrink-0 items-center justify-center rounded-sm border border-border bg-background text-navy transition-colors hover:border-navy hover:bg-navy hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
          >
            <svg className="size-4" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M3 3l10 10M13 3L3 13"
                stroke="currentColor"
                strokeWidth="1.5"
              />
            </svg>
          </button>
        </div>

        {/* Overview, Gallery, Map, and Specs */}
        <section className="py-12 sm:py-16">
          <Container>
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-eyebrow uppercase tracking-[0.16em] text-gold-hover">
                  {property.id} · {property.category}
                </p>
                <h2
                  id="property-modal-title"
                  className="mt-2 font-heading text-h2 font-normal tracking-[-0.035em] text-navy"
                >
                  {property.name}
                </h2>
              </div>

              <span
                className={`rounded-sm px-3.5 py-1.5 text-eyebrow font-medium uppercase tracking-[0.12em] ${STATUS_BADGE_STYLES[property.status]}`}
              >
                {property.status}
              </span>
            </div>

            <div className="grid items-start gap-8 lg:grid-cols-[1.15fr_0.85fr] xl:gap-12">
              <div>
                <PropertyGallery key={property.id} property={property} />
                <div className="mt-6">
                  <PropertyMap />
                </div>
              </div>

              <PropertyInformation property={property} />
            </div>
          </Container>
        </section>

        {/* Nearby Locations */}
        <section className="border-t border-border bg-white py-14 sm:py-20">
          <Container>
            <div className="grid items-center gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
              <div>
                <p className="text-eyebrow uppercase tracking-[0.18em] text-muted">
                  Nearby locations
                </p>
                <h3 className="mt-4 max-w-[14ch] font-heading text-h2 font-normal tracking-[-0.035em] text-navy">
                  Life around your plot
                </h3>
                <p className="mt-4 max-w-[40ch] text-body leading-[1.7] text-muted">
                  Explore the important places and everyday conveniences located
                  around this property.
                </p>

                <dl className="mt-8">
                  {property.nearby.map((place) => (
                    <div
                      key={place.name}
                      className="flex items-center justify-between border-b border-border py-4"
                    >
                      <dt className="font-heading text-body font-normal text-navy">
                        {place.name}
                      </dt>
                      <dd className="m-0 text-small text-muted tabular-nums">
                        {place.distance}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              <PropertyMap nearby />
            </div>
          </Container>
        </section>

        {/* Modal Footer */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-navy px-6 py-6 text-white sm:px-10">
          <div>
            <p className="font-heading text-h4 font-normal">
              Interested in this property?
            </p>
            <p className="mt-1 text-small text-white/70">
              Contact us to arrange your property visit.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="min-h-11 rounded-sm bg-gold px-6 py-2.5 text-small font-medium text-navy transition-colors hover:bg-gold-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
          >
            Close details
          </button>
        </div>
      </div>
    </div>
  );
}
