import { Link } from "@tanstack/react-router";
import { ArrowDown, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";

const ROTATING_SERVICES = [
  "HOUSE CLEANING",
  "COOK SERVICE",
  "PEST CONTROL",
  "PET CARE",
  "MOVERS & PACKERS",
  "GARDENING",
  "BABYSITTING",
  "WATER TANK CLEANING",
  "CAR WASHING",
];

const TICKER_ITEMS = [
  "HOUSE CLEANING",
  "60-SEC FAST MATCH",
  "COOK SERVICE",
  "POLICE & ID VERIFIED",
  "PEST CONTROL",
  "4.9★ RATING STANDARD",
  "PET CARE",
  "TRANSPARENT BILLING",
  "MOVERS & PACKERS",
  "ZERO HIDDEN FEES",
  "BABYSITTING",
  "LIVE DISPATCH TRACKING",
  "WATER TANK CLEANING",
  "UPFRONT FIXED RATES",
];

export function Hero() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [animating, setAnimating] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setAnimating(true);
      setTimeout(() => {
        setCurrentIndex((prev) => (prev + 1) % ROTATING_SERVICES.length);
        setAnimating(false);
      }, 300);
    }, 2600);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="relative flex h-[100dvh] max-h-[100dvh] w-full flex-col justify-between overflow-hidden border-b-2 border-black bg-[#EAE825] pt-16 sm:pt-20 lg:pt-20">
      {/* Vertically centered main hero content */}
      <div className="my-auto mx-auto flex w-full max-w-5xl flex-col items-center px-4 text-center sm:px-6 lg:px-8">
        {/* Brand & Purpose badge with slide down */}
        <div className="animate-hero-badge inline-flex items-center gap-2 rounded-full border border-black bg-black px-3.5 py-1 font-tagline text-[10px] sm:text-[11px] font-bold tracking-[0.22em] text-[#EAE825] shadow-[2px_2px_0px_0px_#000]">
          <span>🐝</span>
          <span>NEAR BEE • ON-DEMAND LOCAL HOME SERVICES</span>
        </div>

        {/* Massive Typographic Display with overflow-hidden mask sliding reveal */}
        <div className="mt-3 sm:mt-4 select-none">
          <div className="overflow-hidden py-0.5">
            <h1 className="animate-hero-slide-1 font-headline text-5xl font-black uppercase tracking-tight text-black sm:text-6xl md:text-7xl lg:text-[6.75rem] xl:text-[7.75rem] leading-[0.88]">
              LOCAL PROS
            </h1>
          </div>
          <div className="overflow-hidden py-0.5 mt-0.5">
            <div className="animate-hero-slide-2 font-hairline text-4xl font-extralight uppercase tracking-[0.2em] text-black sm:text-5xl md:text-6xl lg:text-[5.75rem] xl:text-[6.75rem] leading-[0.92]">
              ON DEMAND
            </div>
          </div>
        </div>

        {/* Dynamic sliding service tagline */}
        <div className="animate-hero-tagline mt-3 sm:mt-4 flex flex-wrap items-center justify-center gap-2 sm:gap-3 text-center">
          <span className="animate-hero-line hidden sm:block h-[1.5px] w-8 sm:w-12 bg-black/40" />
          <div className="font-tagline text-[10px] sm:text-xs md:text-sm font-bold tracking-[0.22em] text-black uppercase flex items-center gap-2">
            <span>VERIFIED HOME HELPERS</span>
            <span className="text-black/40">•</span>
            <div className="relative inline-flex items-center overflow-hidden h-5 sm:h-6 min-w-[125px] sm:min-w-[165px] justify-center px-2 py-0.5 rounded border border-black bg-black text-[#EAE825] font-black tracking-[0.16em] text-[9px] sm:text-[11px] shadow-[1.5px_1.5px_0px_0px_#000]">
              <span
                className={`transition-all duration-300 transform ${
                  animating ? "-translate-y-5 opacity-0" : "translate-y-0 opacity-100"
                }`}
              >
                {ROTATING_SERVICES[currentIndex]}
              </span>
            </div>
            <span className="text-black/40">•</span>
            <span>BOOKED IN 60S</span>
          </div>
          <span className="animate-hero-line hidden sm:block h-[1.5px] w-8 sm:w-12 bg-black/40" />
        </div>

        {/* Purpose Description with slide up fade */}
        <p className="animate-hero-desc mx-auto mt-2.5 sm:mt-3 max-w-2xl text-xs sm:text-sm md:text-base font-normal leading-relaxed text-black/85">
          Find, book, and relax. Near Bee connects your home with trusted local specialists — from
          cleaning, cooking, and pest control to pet care, plumbing, and movers. Background-checked
          with upfront transparent pricing.
        </p>

        {/* Action Pills with slide-up & sliding button fills */}
        <div className="animate-hero-cta mt-4 sm:mt-5 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
          <a
            href="#services"
            className="editorial-pill-outline group hover:shadow-[4px_4px_0px_0px_#000]"
          >
            EXPLORE SERVICES{" "}
            <span className="transition-transform group-hover:translate-x-1">→</span>
          </a>
          <Link
            to="/auth/user-signup"
            className="editorial-pill-solid hover:shadow-[4px_4px_0px_0px_#000]"
          >
            BOOK A HELPER
          </Link>
          <Link
            to="/auth/provider-signup"
            className="editorial-pill-outline hidden sm:inline-flex hover:shadow-[4px_4px_0px_0px_#000]"
          >
            BECOME A PRO
          </Link>
        </div>
      </div>

      {/* Editorial Bottom Area: Meta & Continuous Sliding Marquee Ticker */}
      <div className="animate-hero-meta w-full flex flex-col gap-1.5 shrink-0">
        {/* Editorial Sub-bar: Left city, Center scroll indicator, Right live pros */}
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 text-[10px] font-tagline tracking-[0.2em] text-black/75">
          <div className="hidden sm:flex items-center gap-2">
            <span>EST. 2026</span>
            <span className="h-1 w-1 rounded-full bg-black/50" />
            <span>HYDERABAD & BANGALORE</span>
          </div>

          <a
            href="#services"
            aria-label="Scroll to services"
            className="group mx-auto sm:mx-0 inline-flex items-center gap-1.5 font-bold tracking-[0.25em] text-black/80 transition hover:text-black py-0.5"
          >
            <span>SCROLL DOWN</span>
            <ArrowDown
              size={11}
              className="transition-transform group-hover:translate-y-0.5 animate-bounce"
            />
          </a>

          <div className="hidden sm:flex items-center gap-2 font-bold text-black">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-black opacity-60"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-black"></span>
            </span>
            <span>500+ PROS ACTIVE</span>
          </div>
        </div>

        {/* Continuous Infinite Sliding Marquee Strip with high-contrast black border */}
        <div className="w-full border-t border-black bg-black py-2 overflow-hidden select-none">
          <div className="animate-marquee flex items-center gap-6 font-tagline text-[10px] sm:text-[11px] font-bold tracking-[0.22em] text-[#EAE825]">
            {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, idx) => (
              <span key={idx} className="flex items-center gap-6 whitespace-nowrap">
                <span>{item}</span>
                <span className="text-[8px] text-[#EAE825]/50">✦</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
