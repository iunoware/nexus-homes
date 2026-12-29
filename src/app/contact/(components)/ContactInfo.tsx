"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Container } from "../../../components/ui/container";
import { contactMapUrl, contactSite } from "./contact-config";

function PinIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <path
        data-draw
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={0}
        d="M24 42s14-11.2 14-22a14 14 0 1 0-28 0c0 10.8 14 22 14 22Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        data-draw
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={0}
        cx="24"
        cy="20"
        r="5"
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </svg>
  );
}

function PhoneIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <path
        data-draw
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={0}
        d="M14.5 9h5.2l3.1 8-3.8 3.2a25.6 25.6 0 0 0 8.8 8.8l3.2-3.8 8 3.1v5.2A3.5 3.5 0 0 1 35.5 37C21.4 37 11 26.6 11 12.5A3.5 3.5 0 0 1 14.5 9Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MailIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <rect
        data-draw
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={0}
        x="7"
        y="12"
        width="34"
        height="24"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        data-draw
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={0}
        d="m8 14 16 12L40 14"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const BLOCKS = [
  {
    title: "Visit Us",
    text: "Come in and talk through your plans with our team.",
    value: contactSite.address,
    href: contactMapUrl,
    action: "Open map",
    Icon: PinIcon,
    from: { x: -60, y: 0 },
  },
  {
    title: "Call Us",
    text: "Speak to someone who knows our properties.",
    value: contactSite.phoneDisplay,
    href: contactSite.phoneHref,
    action: "Call now",
    Icon: PhoneIcon,
    from: { x: 0, y: 64 },
  },
  {
    title: "Email Us",
    text: "Write to us and we’ll reply with the details you need.",
    value: contactSite.email,
    href: `mailto:${contactSite.email}`,
    action: "Send email",
    Icon: MailIcon,
    from: { x: 60, y: 0 },
  },
] as const;

export default function ContactInfo() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();

    media.add("(prefers-reduced-motion: no-preference)", () => {
      const context = gsap.context(() => {
        gsap.utils.toArray<HTMLElement>("[data-block]").forEach((block, i) => {
          const q = gsap.utils.selector(block);
          const dividers = q("[data-divider]");
          const draws = q("[data-draw]");
          const masks = q("[data-mask]");
          const softs = q("[data-soft]");

          const tl = gsap.timeline({
            delay: i * 0.08,
            scrollTrigger: {
              trigger: block,
              start: "top 92%",
              once: true,
            },
          });

          tl.from(block, {
            x: BLOCKS[i].from.x,
            y: BLOCKS[i].from.y,
            autoAlpha: 0,
            duration: 0.7,
            ease: "power3.out",
            clearProps: "transform,opacity,visibility",
          });

          if (dividers.length > 0) {
            tl.from(
              dividers,
              { scaleY: 0, duration: 0.65, ease: "power2.inOut" },
              0,
            );
          }

          if (draws.length > 0) {
            tl.fromTo(
              draws,
              { strokeDashoffset: 1 },
              { strokeDashoffset: 0, duration: 1.0, ease: "power2.inOut" },
              0.1,
            );
          }

          if (masks.length > 0) {
            tl.from(
              masks,
              { yPercent: 110, duration: 0.6, ease: "power4.out" },
              0.2,
            );
          }

          if (softs.length > 0) {
            tl.from(
              softs,
              {
                autoAlpha: 0,
                y: 12,
                stagger: 0.06,
                duration: 0.5,
                clearProps: "transform,opacity,visibility",
              },
              0.3,
            );
          }
        });
      }, root);

      return () => context.revert();
    });

    return () => media.revert();
  }, []);

  return (
    <section
      ref={root}
      className="relative overflow-x-clip bg-background py-section"
      aria-label="Contact details"
    >
      <div
        className="pointer-events-none absolute left-1/2 top-0 h-64 w-[60%] -translate-x-1/2 rounded-full bg-gold/10 blur-3xl"
        aria-hidden="true"
      />

      <Container className="relative">
        <div className="grid gap-6 md:grid-cols-3 md:gap-0">
          {BLOCKS.map(({ title, text, value, href, action, Icon }, i) => (
            <div key={title} data-block className="relative">
              {i > 0 && (
                <span
                  data-divider
                  aria-hidden="true"
                  className="absolute left-0 top-[10%] hidden h-[80%] w-px bg-border md:block"
                />
              )}
              <a
                href={href}
                target={href.startsWith("http") ? "_blank" : undefined}
                rel={href.startsWith("http") ? "noreferrer" : undefined}
                className="group relative flex h-full flex-col items-center rounded-sm px-6 py-10 text-center transition-[transform,background-color,box-shadow] duration-500 ease-smooth hover:-translate-y-1.5 hover:bg-white hover:shadow-[0_24px_50px_rgba(7,21,47,0.08)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold md:mx-3"
              >
                <span className="absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-gold transition-transform duration-500 ease-smooth group-hover:scale-x-100" />
                <span className="flex size-20 items-center justify-center rounded-full border border-gold/45 text-navy transition-colors duration-500 ease-smooth group-hover:border-navy group-hover:bg-navy group-hover:text-gold">
                  <Icon className="size-10 transition-transform duration-500 ease-smooth group-hover:scale-105" />
                </span>
                <span className="mt-7 block overflow-hidden">
                  <span
                    data-mask
                    role="heading"
                    aria-level={2}
                    className="block font-heading text-h4 font-normal uppercase tracking-[0.16em] text-navy"
                  >
                    {title}
                  </span>
                </span>
                <span
                  data-soft
                  className="mt-3 block max-w-[24ch] text-small leading-[1.7] text-muted"
                >
                  {text}
                </span>
                <span
                  data-soft
                  className="mt-5 block break-words font-heading text-body-lg font-normal text-navy"
                >
                  {value}
                </span>
                <span
                  data-soft
                  className="mt-4 inline-flex items-center gap-2 text-small font-medium text-royal-blue"
                >
                  <span>{action}</span>
                  <svg
                    className="size-4 transition-transform duration-300 ease-smooth group-hover:translate-x-1"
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
                </span>
              </a>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
