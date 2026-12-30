"use client";

import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import logo from "../../../public/images/logo.png";
import { Container } from "../ui/container";

const links = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  { label: "Properties", href: "/properties" },
  { label: "Contact Us", href: "/contact" },
];

type TransitionPhase = "covering" | "uncovering" | "resetting" | null;

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const [transition, setTransition] = useState<TransitionPhase>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const navbarRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const menuTimelineRef = useRef<gsap.core.Timeline | null>(null);
  const pendingNavigationRef = useRef<string | null>(null);
  const transitionTargetRef = useRef<string | null>(null);
  const navigationStartedRef = useRef(false);
  const previousPathnameRef = useRef(pathname);

  const closeMenu = useCallback(() => setMenuOpen(false), []);

  const navigateWithTransition = useCallback(
    (href: string) => {
      if (href === pathname) {
        closeMenu();
        return;
      }

      if (transition || transitionTargetRef.current) return;
      transitionTargetRef.current = href;
      navigationStartedRef.current = false;
      closeMenu();
      setTransition("covering");
    },
    [closeMenu, pathname, transition],
  );

  const handleLinkClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    href: string,
  ) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.currentTarget.target === "_blank"
    ) {
      return;
    }

    event.preventDefault();
    navigateWithTransition(href);
  };

  const handleTransitionEnd = (
    event: React.TransitionEvent<HTMLDivElement>,
  ) => {
    if (
      event.target !== event.currentTarget ||
      event.propertyName !== "transform"
    ) {
      return;
    }

    if (transition === "covering" && !navigationStartedRef.current) {
      navigationStartedRef.current = true;
      try {
        router.push(transitionTargetRef.current ?? "/");
      } catch {
        setTransition("uncovering");
      }
    } else if (transition === "uncovering") {
      transitionTargetRef.current = null;
      setTransition("resetting");
    }
  };

  useEffect(() => {
    const panel = panelRef.current;
    const backdrop = backdropRef.current;
    const close = closeButtonRef.current;
    if (!panel || !backdrop || !close) return;

    const context = gsap.context(() => {
      const links = panel.querySelectorAll(".navigation-link");
      gsap.set(panel, { clipPath: "inset(0 0 0 100%)", visibility: "hidden" });
      gsap.set(backdrop, { autoAlpha: 0 });
      gsap.set([links, close], { x: -12, autoAlpha: 0 });

      menuTimelineRef.current = gsap
        .timeline({
          paused: true,
          onReverseComplete: () => {
            gsap.set(panel, { visibility: "hidden" });

            const href = pendingNavigationRef.current;

            if (href) {
              pendingNavigationRef.current = null;
              router.push(href);
            }
          },
        })
        .set(panel, { visibility: "visible" }, 0)
        .to(backdrop, { autoAlpha: 1, duration: 0.35 }, 0)
        .to(
          panel,
          { clipPath: "inset(0)", duration: 0.6, ease: "power3.out" },
          0.1,
        )
        .to(
          links,
          {
            x: 0,
            autoAlpha: 1,
            duration: 0.35,
            stagger: 0.05,
            ease: "power3.out",
          },
          0.35,
        )
        .to(
          close,
          { x: 0, autoAlpha: 1, duration: 0.35, ease: "power3.out" },
          0.4,
        );
    });

    return () => {
      context.revert();
      menuTimelineRef.current = null;
    };
  }, [router]);

  useEffect(() => {
    const timeline = menuTimelineRef.current;
    if (!timeline) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      timeline.progress(menuOpen ? 1 : 0);
      if (!menuOpen) gsap.set(panelRef.current, { visibility: "hidden" });
      return;
    }
    if (menuOpen) timeline.play();
    else timeline.reverse();
  }, [menuOpen]);

  useEffect(() => {
    const navbar = navbarRef.current;
    if (!navbar) return;

    let previousY = window.scrollY;
    let direction = 0;
    let distance = 0;
    let hidden = false;

    const setVisibility = (visible: boolean) => {
      if (visible === !hidden) return;
      hidden = !visible;
      gsap.to(navbar, {
        yPercent: visible ? 0 : -100,
        duration: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? 0
          : visible
            ? 0.45
            : 0.35,
        ease: "power3.out",
        overwrite: true,
      });
    };

    const onScroll = () => {
      const currentY = window.scrollY;
      const delta = currentY - previousY;
      previousY = currentY;

      if (currentY <= 32) {
        direction = 0;
        distance = 0;
        setVisibility(true);
        return;
      }

      if (menuOpen || transition) {
        direction = 0;
        distance = 0;
        setVisibility(true);
        return;
      }

      const nextDirection = Math.sign(delta);
      if (nextDirection !== direction) {
        direction = nextDirection;
        distance = 0;
      }
      distance += Math.abs(delta);
      if (distance < 10) return;

      setVisibility(direction < 0);
      distance = 0;
    };

    const onFocusIn = () => setVisibility(true);
    gsap.set(navbar, { yPercent: 0 });
    window.addEventListener("scroll", onScroll, { passive: true });
    navbar.addEventListener("focusin", onFocusIn);
    return () => {
      window.removeEventListener("scroll", onScroll);
      navbar.removeEventListener("focusin", onFocusIn);
      gsap.killTweensOf(navbar);
    };
  }, [menuOpen, transition]);

  useEffect(() => {
    const sections = document.querySelectorAll("main section");
    const observer = new IntersectionObserver(
      (entries) => {
        const section = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
          .at(-1)?.target;
        if (!section) return;

        const background = getComputedStyle(section).backgroundColor;
        setTheme(
          background === "rgb(7, 21, 47)" || background === "rgb(0, 59, 145)"
            ? "dark"
            : "light",
        );
      },
      { rootMargin: "-80px 0px -70% 0px" },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [pathname]);

  useEffect(() => {
    if (transition !== "resetting") return;
    const frame = window.requestAnimationFrame(() => setTransition(null));
    return () => window.cancelAnimationFrame(frame);
  }, [transition]);

  useEffect(() => {
    if (menuOpen) {
      closeButtonRef.current?.focus();
      const page = document.getElementById("page-content");
      const body = document.body;
      const previousOverflow = body.style.overflow;
      const scrollY = window.scrollY;
      if (page) page.inert = true;
      body.style.overflow = "hidden";

      return () => {
        if (page) page.inert = false;
        body.style.overflow = previousOverflow;
        window.scrollTo(0, scrollY);
      };
    }
  }, [menuOpen]);

  const wasMenuOpenRef = useRef(false);

  useEffect(() => {
    if (menuOpen) {
      wasMenuOpenRef.current = true;
    } else if (wasMenuOpenRef.current) {
      wasMenuOpenRef.current = false;
      menuButtonRef.current?.focus();
    }
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeMenu();
        return;
      }

      if (event.key !== "Tab") return;
      const panel = document.getElementById("navigation-panel");
      const focusable = panel?.querySelectorAll<HTMLElement>(
        "a[href], button:not([disabled])",
      );
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [closeMenu, menuOpen]);

  useEffect(() => {
    if (!transition) return;

    if (transition === "covering" && pathname !== previousPathnameRef.current) {
      previousPathnameRef.current = pathname;
      setTransition("uncovering");
    } else if (transition === "uncovering") {
      previousPathnameRef.current = pathname;
    }
  }, [pathname, transition]);

  useEffect(() => {
    if (transition !== "covering") return;

    // A watchdog only recovers a failed navigation; the pathname change above
    // is the signal that the destination route has committed.
    const recovery = window.setTimeout(() => {
      if (transitionTargetRef.current) setTransition("uncovering");
    }, 15000);
    return () => window.clearTimeout(recovery);
  }, [transition]);

  const activePath = pathname === "/" ? "/" : pathname.replace(/\/$/, "");
  const ctaClassName = `group relative inline-flex min-h-11 items-center justify-self-center gap-[7px] px-[15px] whitespace-nowrap font-body text-[13px] font-medium text-navy transition-colors duration-200 before:absolute before:inset-x-0 before:inset-y-1 before:z-0 before:rounded-full before:border before:bg-white before:transition-colors hover:before:border-background hover:before:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 max-md:gap-[5px] max-md:px-[11px] ${
    theme === "light"
      ? "before:border-navy focus-visible:outline-navy"
      : "before:border-transparent focus-visible:outline-white"
  }`;
  const transitionClassName = `fixed inset-0 z-[80] grid place-items-center bg-navy pointer-events-none transition-transform duration-[650ms] ease-smooth motion-reduce:duration-[1ms] motion-reduce:delay-0 ${
    transition === "covering"
      ? "translate-x-0 delay-[160ms]"
      : transition === "uncovering"
        ? "-translate-x-full"
        : transition === "resetting"
          ? "translate-x-full !transition-none"
          : "translate-x-full"
  }`;

  return (
    <>
      <header
        ref={navbarRef}
        id="site-navbar"
        data-theme={theme}
        className="fixed inset-x-0 top-0 z-40 h-22 border-0 bg-transparent text-navy shadow-none backdrop-blur-none transition-colors duration-300 data-[theme=dark]:text-white max-md:h-18"
      >
        <Container className="grid h-full grid-cols-[1fr_auto_1fr] items-center">
          <Link
            href="/"
            aria-label="Nexus Homes home"
            className="inline-flex size-15 justify-self-start overflow-hidden rounded-full max-md:size-13.5"
            onClick={(event) => handleLinkClick(event, "/")}
          >
            <Image
              src={logo}
              alt="Nexus Homes"
              priority
              sizes="160px"
              className="block size-full object-contain"
            />
          </Link>

          <Link
            href="/contact"
            className={ctaClassName}
            onClick={(event) => {
              if (
                event.button !== 0 ||
                event.metaKey ||
                event.ctrlKey ||
                event.shiftKey ||
                event.altKey ||
                event.currentTarget.target === "_blank"
              ) {
                return;
              }
              event.preventDefault();
              navigateWithTransition("/contact");
            }}
          >
            <span className="relative z-[1]">Book a Site Visit</span>
            <svg
              className="relative z-[1] size-[14px] transition-transform duration-200 ease-smooth group-hover:translate-x-[3px]"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M2.5 8h10m-4-4 4 4-4 4"
                stroke="currentColor"
                strokeWidth="1.25"
              />
            </svg>
          </Link>

          <button
            ref={menuButtonRef}
            type="button"
              className={`inline-flex min-h-11 min-w-11 items-center justify-end justify-self-end font-body text-[14px] font-medium transition-colors duration-200 ${theme === "dark" ? "text-white" : "text-navy"} ${pathname === "/" && theme === "dark" ? "text-shadow-sm text-shadow-navy in-[body:has([data-entrance])]:text-navy in-[body:has([data-entrance])]:text-shadow-none" : ""}`}
            aria-expanded={menuOpen}
            aria-controls="navigation-panel"
            onClick={() => setMenuOpen((open) => !open)}
          >
            menu
          </button>
        </Container>
      </header>

      <button
        type="button"
        ref={backdropRef}
        className={`navigation-backdrop fixed inset-0 z-50 bg-[rgb(7_21_47/44%)] opacity-0 ${menuOpen ? "pointer-events-auto" : "pointer-events-none"}`}
        aria-label="Close navigation menu"
        tabIndex={menuOpen ? 0 : -1}
        aria-hidden={!menuOpen}
        onClick={() => {
          closeMenu();
        }}
      />

      <div
        id="navigation-panel"
        ref={panelRef}
        className="invisible fixed inset-y-0 right-0 z-[60] min-w-[320px] w-[32vw] max-w-[520px] overflow-y-auto bg-white text-navy max-md:w-full max-md:min-w-0"
        role="dialog"
        aria-modal="true"
        aria-label="Main navigation"
        aria-hidden={!menuOpen}
        inert={!menuOpen}
      >
        <Container className="relative flex min-h-full flex-col pt-6 pb-8 max-md:pt-[22px]">
          <div className="flex min-h-11 items-center justify-end">
            <button
              ref={closeButtonRef}
              type="button"
              className="inline-flex min-h-11 items-center font-body text-[13px] font-normal text-navy transition-colors hover:text-gold-hover"
              onClick={closeMenu}
            >
              close
            </button>
          </div>

          <nav
            className="my-auto flex justify-center"
            aria-label="Main navigation links"
          >
            <ul className="m-0 w-fit list-none p-0">
              {links.map((link) => (
                <li className="navigation-link" key={link.href}>
                  <Link
                    href={link.href}
                    className="flex min-h-10 items-center gap-2.5 text-left"
                    aria-current={activePath === link.href ? "page" : undefined}
                    onClick={closeMenu}
                  >
                    <span
                      className={`size-[5px] shrink-0 rounded-full ${activePath === link.href ? "bg-gold" : "bg-transparent"}`}
                      aria-hidden="true"
                    />
                    <span className="font-heading text-[20px] font-normal leading-[1.6] text-navy">
                      {link.label}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </Container>
      </div>

      <div
        aria-hidden="true"
        className={transitionClassName}
        onTransitionEnd={handleTransitionEnd}
      >
        <div className="flex flex-col items-center gap-[22px] font-heading text-[clamp(28px,4vw,48px)] font-medium tracking-[-.035em] text-white">
          <span>Nexus Homes</span>
          <span className="h-0.5 w-[72px] bg-gold" />
        </div>
      </div>
    </>
  );
}
