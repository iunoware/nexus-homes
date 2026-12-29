"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Container } from "../../../components/ui/container";

/*
  BACKEND INTEGRATION POINT
  Set NEXT_PUBLIC_ENQUIRY_ENDPOINT in .env.local to your backend's enquiry URL.
  It receives a POST with this JSON:
    { type: "enquiry" | "site_visit", name, phone: "+91XXXXXXXXXX",
      interestedIn, preferredDate: "YYYY-MM-DD" | null, message }
  Validate again server-side, persist the enquiry, notify the team, and return
  a 2xx response only after the enquiry has been saved.
*/
const ENDPOINT = process.env.NEXT_PUBLIC_ENQUIRY_ENDPOINT;

const INTERESTS = [
  "Residential Plot",
  "Commercial Plot",
  "Agricultural Land",
  "House / Villa",
  "Apartment",
];

/** Returns the 10-digit Indian mobile number, or null if invalid. */
function indianMobile(input: string) {
  let digits = input.replace(/[\s()-]/g, "");
  if (digits.startsWith("+91")) digits = digits.slice(3);
  else if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  else if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
}

const empty = {
  name: "",
  phone: "",
  interestedIn: INTERESTS[0],
  preferredDate: "",
  message: "",
};

type Values = typeof empty;
type Errors = Partial<Record<"name" | "phone" | "preferredDate", string>>;
type Kind = "enquiry" | "site_visit";

function today() {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}

export default function EnquiryForm() {
  const root = useRef<HTMLElement>(null);
  const [values, setValues] = useState<Values>(empty);
  const [errors, setErrors] = useState<Errors>({});
  const [sending, setSending] = useState<Kind | null>(null);
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(
    null,
  );
  const [minDate, setMinDate] = useState("");

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();

    media.add("(prefers-reduced-motion: no-preference)", () => {
      const context = gsap.context(() => {
        gsap.from("[data-head]", {
          yPercent: 110,
          stagger: 0.05,
          duration: 0.7,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: root.current,
            start: "top 92%",
            once: true,
          },
        });
        gsap.from("[data-card]", {
          y: 36,
          autoAlpha: 0,
          duration: 0.7,
          ease: "power3.out",
          clearProps: "transform,opacity,visibility",
          scrollTrigger: {
            trigger: "[data-card]",
            start: "top 94%",
            once: true,
          },
        });
        gsap.from("[data-field]", {
          y: 12,
          autoAlpha: 0,
          stagger: 0.05,
          duration: 0.45,
          ease: "power3.out",
          clearProps: "transform,opacity,visibility",
          scrollTrigger: {
            trigger: "[data-card]",
            start: "top 92%",
            once: true,
          },
        });
      }, root);

      return () => context.revert();
    });

    return () => media.revert();
  }, []);

  const change =
    (key: keyof Values) => (e: { target: { value: string } }) => {
      setValues((v) => ({ ...v, [key]: e.target.value }));
      setErrors((x) => ({ ...x, [key]: undefined }));
      setResult(null);
    };

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending) return;

    const form = e.currentTarget;
    const submitter = (e.nativeEvent as SubmitEvent)
      .submitter as HTMLButtonElement | null;
    const type: Kind =
      submitter?.value === "site_visit" ? "site_visit" : "enquiry";

    const mobile = indianMobile(values.phone);
    const found: Errors = {};
    if (!values.name.trim()) found.name = "Please enter your name.";
    if (!values.phone.trim()) found.phone = "Please enter your mobile number.";
    else if (!mobile)
      found.phone = "Enter a valid 10-digit Indian mobile number.";
    if (values.preferredDate && values.preferredDate < today())
      found.preferredDate = "Choose today or a later date.";

    setErrors(found);
    setResult(null);
    const first = Object.keys(found)[0];
    if (first) {
      (form.elements.namedItem(first) as HTMLInputElement).focus();
      return;
    }

    if (!ENDPOINT) {
      setResult({
        ok: false,
        text: "Online enquiries aren’t connected yet, so this was not sent. Please call or email us directly.",
      });
      return;
    }

    setSending(type);
    try {
      const response = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          name: values.name.trim(),
          phone: `+91${mobile}`,
          interestedIn: values.interestedIn,
          preferredDate: values.preferredDate || null,
          message: values.message.trim(),
        }),
        signal: AbortSignal.timeout(15000),
      });
      if (!response.ok) throw new Error(String(response.status));
      setValues(empty);
      setResult({
        ok: true,
        text: "Thank you for contacting us! Our team will get in touch with you shortly.",
      });
    } catch {
      setResult({
        ok: false,
        text: "We couldn’t send your enquiry. Your details are still here, so please try again or call us.",
      });
    } finally {
      setSending(null);
    }
  }

  const label =
    "block text-eyebrow font-medium uppercase tracking-[0.16em] text-muted";
  const field = (bad?: string) =>
    `mt-2 w-full rounded-sm border bg-white px-4 py-3 text-body text-foreground transition-colors focus:border-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
      bad ? "border-red-600" : "border-border"
    }`;
  const a11y = (key: keyof Errors) => ({
    "aria-invalid": Boolean(errors[key]),
    "aria-describedby": errors[key] ? `${key}-error` : undefined,
  });
  const error = (key: keyof Errors) =>
    errors[key] && (
      <p id={`${key}-error`} role="alert" className="mt-2 text-small text-red-700">
        {errors[key]}
      </p>
    );

  return (
    <section
      ref={root}
      id="enquiry"
      className="bg-background pb-section pt-6 sm:pt-10"
    >
      <Container>
        <div className="grid items-start gap-12 border-t border-border pt-16 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20 lg:pt-20">
          <div className="lg:sticky lg:top-28">
            <p className="mb-4 text-eyebrow font-medium uppercase tracking-[0.18em] text-muted">
              Send an enquiry
            </p>
            <h2 className="font-heading text-h1 font-normal leading-[1.04] tracking-[-0.035em] text-navy">
              {"Let’s Find Your Perfect Property".split(" ").map((word, i) => (
                <span key={i}>
                  <span className="inline-block overflow-hidden pb-1 align-bottom">
                    <span data-head className="inline-block">
                      {word}
                    </span>
                  </span>{" "}
                </span>
              ))}
            </h2>
            <p className="mt-6 max-w-[38ch] text-body-lg leading-[1.65] text-muted">
              Have a question or interested in exploring one of our properties?
              Get in touch with our team, and we’ll help you take the next step.
            </p>
            <div className="mt-8 h-px w-24 bg-gold" />
          </div>

          <form
            data-card
            noValidate
            onSubmit={submit}
            className="space-y-6 rounded-sm border border-border bg-white p-6 shadow-[0_24px_60px_rgba(7,21,47,0.06)] sm:p-10"
          >
            <div data-field>
              <label htmlFor="name" className={label}>
                Name *
              </label>
              <input
                id="name"
                name="name"
                autoComplete="name"
                required
                placeholder="Your name"
                value={values.name}
                onChange={change("name")}
                className={field(errors.name)}
                {...a11y("name")}
              />
              {error("name")}
            </div>

            <div data-field>
              <label htmlFor="phone" className={label}>
                Phone *
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                required
                placeholder="+91"
                value={values.phone}
                onChange={change("phone")}
                className={field(errors.phone)}
                {...a11y("phone")}
              />
              {error("phone")}
            </div>

            <div data-field>
              <label htmlFor="interestedIn" className={label}>
                Interested in
              </label>
              <select
                id="interestedIn"
                name="interestedIn"
                value={values.interestedIn}
                onChange={change("interestedIn")}
                className={field()}
              >
                {INTERESTS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div data-field>
              <label htmlFor="preferredDate" className={label}>
                Preferred visit date
              </label>
              <input
                id="preferredDate"
                name="preferredDate"
                type="date"
                min={minDate}
                onFocus={() => setMinDate(today())}
                value={values.preferredDate}
                onChange={change("preferredDate")}
                className={field(errors.preferredDate)}
                {...a11y("preferredDate")}
              />
              {error("preferredDate")}
            </div>

            <div data-field>
              <label htmlFor="message" className={label}>
                Message
              </label>
              <textarea
                id="message"
                name="message"
                rows={4}
                maxLength={2000}
                placeholder="Tell us your budget and plot size."
                value={values.message}
                onChange={change("message")}
                className={field()}
              />
            </div>

            <div data-field className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="submit"
                value="enquiry"
                disabled={sending !== null}
                className="min-h-13 rounded-sm bg-navy px-5 py-3 text-small font-medium text-white transition-colors duration-300 ease-smooth hover:bg-royal-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:opacity-60"
              >
                {sending === "enquiry" ? "Sending…" : "Enquire Now"}
              </button>
              <button
                type="submit"
                value="site_visit"
                disabled={sending !== null}
                className="min-h-13 rounded-sm border border-navy px-5 py-3 text-small font-medium text-navy transition-colors duration-300 ease-smooth hover:bg-navy hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:opacity-60"
              >
                {sending === "site_visit" ? "Sending…" : "Book a Site Visit"}
              </button>
            </div>

            <div aria-live="polite">
              {result && (
                <p
                  className={`rounded-sm border px-4 py-3 text-small ${
                    result.ok
                      ? "border-gold bg-gold/10 text-navy"
                      : "border-red-600 bg-red-50 text-red-800"
                  }`}
                >
                  {result.text}
                </p>
              )}
            </div>
          </form>
        </div>
      </Container>
    </section>
  );
}
