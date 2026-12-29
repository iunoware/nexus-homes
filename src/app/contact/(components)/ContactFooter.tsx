"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import logo from "../../../../public/images/logo.png";
import { Container } from "../../../components/ui/container";
import { contactMapUrl, contactSite } from "./contact-config";

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
    </svg>
  );
}

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v5h4v-5h3l1-4h-4V8a1 1 0 0 1 1-1Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const STATEMENT = [
  "Building Trust.",
  "Creating Possibilities.",
  "Connecting You to Your Future.",
];

const NAV = [
  ["Home", "/"],
  ["Properties", "/properties"],
  ["About Us", "/about"],
  ["Contact Us", "/contact"],
] as const;

const SOCIAL = [
  ["Instagram", contactSite.social.instagram, InstagramIcon],
  ["Facebook", contactSite.social.facebook, FacebookIcon],
] as const;

export default function ContactFooter() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();

    media.add("(prefers-reduced-motion: no-preference)", () => {
      const context = gsap.context(() => {
        gsap.from("[data-word]", {
          opacity: 0.18,
          yPercent: 45,
          stagger: 0.05,
          duration: 0.55,
          ease: "power2.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: "[data-statement]",
            start: "top 95%",
            once: true,
          },
        });

        gsap.from("[data-item]", {
          y: 20,
          autoAlpha: 0,
          stagger: 0.06,
          duration: 0.6,
          ease: "power3.out",
          clearProps: "transform,opacity,visibility",
          scrollTrigger: {
            trigger: "[data-columns]",
            start: "top 95%",
            once: true,
          },
        });

        gsap.from("[data-social]", {
          scale: 0.8,
          autoAlpha: 0,
          stagger: 0.06,
          duration: 0.45,
          ease: "back.out(1.6)",
          clearProps: "transform,opacity,visibility",
          scrollTrigger: {
            trigger: "[data-columns]",
            start: "top 95%",
            once: true,
          },
        });
      }, root);

      return () => context.revert();
    });

    return () => media.revert();
  }, []);

  const linkClass =
    "bg-gradient-to-r from-gold to-gold bg-[length:0%_1px] bg-left-bottom bg-no-repeat pb-0.5 transition-[background-size,color] duration-500 ease-smooth hover:bg-[length:100%_1px] hover:text-gold focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-gold";
  const headingClass =
    "text-eyebrow font-medium uppercase tracking-[0.2em] text-gold";

  return (
    <footer
      ref={root}
      className="relative overflow-hidden bg-navy pt-14 text-white"
    >
      <div
        className="pointer-events-none absolute -top-32 left-1/4 size-96 rounded-full bg-royal-blue/35 blur-3xl"
        aria-hidden="true"
      />

      <Container className="relative">
        <p
          data-statement
          className="font-heading text-h3 font-normal leading-snug tracking-[-0.03em]"
        >
          {STATEMENT.map((line, lineIndex) => (
            <span
              key={line}
              className={`inline-block pr-2 ${lineIndex === 2 ? "text-gold" : ""}`}
            >
              {line.split(" ").map((word, wordIndex) => (
                <span key={wordIndex}>
                  <span data-word className="inline-block">
                    {word}
                  </span>{" "}
                </span>
              ))}
            </span>
          ))}
        </p>

        <div
          data-columns
          className="mt-10 grid gap-8 border-t border-white/15 pt-10 text-small md:grid-cols-[1.4fr_0.8fr_1.2fr]"
        >
          {/* Company information */}
          <div data-item>
            <div className="flex items-center gap-3">
              <span className="inline-flex size-11 shrink-0 overflow-hidden rounded-full bg-white/5">
                <Image
                  src={logo}
                  alt="Nexus Homes"
                  loading="eager"
                  sizes="44px"
                  className="size-full object-contain"
                />
              </span>
              <span className="font-heading text-body-lg font-normal text-white">
                {contactSite.name}
              </span>
            </div>

            <p className="mt-4 max-w-[36ch] leading-[1.7] text-white/65">
              {contactSite.description}
            </p>
          </div>

          {/* Navigation */}
          <nav data-item aria-label="Footer">
            <p className={headingClass}>Explore</p>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5">
              {NAV.map(([name, href]) => (
                <li key={href}>
                  <Link href={href} className={linkClass}>
                    {name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact information */}
          <div data-item>
            <p className={headingClass}>Contact</p>
            <ul className="mt-4 space-y-2.5 text-white/85">
              <li>
                <a
                  href={contactMapUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={linkClass}
                >
                  {contactSite.address}
                </a>
              </li>
              <li>
                <a href={contactSite.phoneHref} className={linkClass}>
                  {contactSite.phoneDisplay}
                </a>
              </li>
              <li>
                <a href={`mailto:${contactSite.email}`} className={linkClass}>
                  {contactSite.email}
                </a>
              </li>
            </ul>

            <div className="mt-5 flex gap-3">
              {SOCIAL.map(([name, href, Icon]) => (
                <span key={name} data-social className="inline-block">
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={name}
                    className="flex size-10 items-center justify-center rounded-full border border-white/25 transition-all duration-300 ease-smooth hover:-translate-y-1 hover:border-gold hover:bg-gold hover:text-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                  >
                    <Icon className="size-4" />
                  </a>
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 py-6 text-eyebrow text-white/55">
          <p suppressHydrationWarning>
            © {new Date().getFullYear()} {contactSite.name}. All rights reserved.
          </p>
          <p>Building Better Tomorrows</p>
        </div>
      </Container>
    </footer>
  );
}
