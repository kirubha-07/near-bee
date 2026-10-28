import {
  ShieldCheck,
  Zap,
  Receipt,
  HeartHandshake,
  Award,
  Clock,
  Sparkles,
  Check,
} from "lucide-react";
import { Link } from "@tanstack/react-router";

const PILLARS = [
  {
    icon: Award,
    title: "Zero Brokerage & Direct Deal",
    desc: "Connect directly with verified local professionals. No inflated broker markups, no hidden commissions.",
    stat: "0% Brokerage",
  },
  {
    icon: ShieldCheck,
    title: "Police & Identity Verified",
    desc: "Every provider passes thorough police checks, govt ID verification, and hands-on skill audits.",
    stat: "100% Screened",
  },
  {
    icon: Zap,
    title: "60-Second Smart Dispatch",
    desc: "Our dispatch engine pairs you with the closest top-rated expert within 1 km for rapid doorstep arrival.",
    stat: "~60s Booking",
  },
  {
    icon: Receipt,
    title: "Transparent Upfront Rates",
    desc: "Know your price before work begins. Digital GST invoices, multiple online payment modes, zero surprises.",
    stat: "From ₹249",
  },
  {
    icon: HeartHandshake,
    title: "Damage Protection Guarantee",
    desc: "Every service booking includes complimentary damage cover up to ₹10,000 for total peace of mind.",
    stat: "₹10,000 Cover",
  },
  {
    icon: Clock,
    title: "7-Day Concierge Support",
    desc: "Need to reschedule or have a custom requirement? Our friendly team is available 7 days a week.",
    stat: "8 AM - 9 PM",
  },
];

export function WhyNearBee() {
  return (
    <section
      id="why"
      className="relative bg-[#EAE825] px-4 py-20 sm:px-6 sm:py-28 lg:px-8 border-b-2 border-black"
    >
      <div className="mx-auto max-w-7xl">
        {/* HEADER */}
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-black bg-black px-4 py-1.5 font-tagline text-[11px] font-bold tracking-[0.22em] text-[#EAE825] shadow-[2px_2px_0px_0px_#000]">
            <Sparkles size={12} className="text-[#EAE825]" />
            <span>THE NEAR BEE ADVANTAGE</span>
          </div>

          <div className="mt-5 select-none">
            <h2 className="font-headline text-3xl sm:text-5xl lg:text-6xl font-black uppercase tracking-tight text-black leading-[0.92]">
              BUILT FOR COMPLETE
            </h2>
            <div className="font-hairline text-3xl sm:text-5xl lg:text-6xl font-extralight uppercase tracking-[0.2em] text-black leading-[0.92] mt-1 sm:mt-2">
              PEACE OF MIND
            </div>
          </div>

          <div className="mt-5 flex items-center justify-center gap-3">
            <span className="h-[1.5px] w-8 sm:w-12 bg-black/40" />
            <p className="font-tagline text-xs sm:text-sm font-bold tracking-[0.24em] text-black uppercase">
              NO BROKER • NO COMMISSION • GUARANTEED SATISFACTION
            </p>
            <span className="h-[1.5px] w-8 sm:w-12 bg-black/40" />
          </div>

          <p className="mx-auto mt-4 max-w-2xl text-sm sm:text-base font-normal leading-relaxed text-black/85">
            We built Near Bee to fix what's broken in everyday home services: unverified workers,
            hidden charges, and endless haggling.
          </p>
        </div>

        {/* 6 TRUST PILLARS GRID */}
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {PILLARS.map((p, idx) => (
            <div
              key={p.title}
              className="group relative flex flex-col justify-between rounded-3xl border-2 border-black bg-white p-7 shadow-[5px_5px_0px_0px_#000] hover:shadow-[9px_9px_0px_0px_#000] hover:-translate-y-1.5 transition-all duration-300"
            >
              <div>
                {/* Top: Icon & Stat Tag */}
                <div className="flex items-center justify-between">
                  <div className="flex size-14 items-center justify-center rounded-2xl border-2 border-black bg-black text-[#EAE825] shadow-[2.5px_2.5px_0px_0px_#000] group-hover:scale-105 transition-transform">
                    <p.icon size={26} />
                  </div>
                  <span className="rounded-full border border-black bg-[#EAE825] px-3 py-1 font-tagline text-[10px] font-black tracking-wider text-black shadow-[1.5px_1.5px_0px_0px_#000]">
                    {p.stat}
                  </span>
                </div>

                {/* Title */}
                <h3 className="mt-6 font-headline text-lg sm:text-xl font-black uppercase tracking-tight text-black leading-snug">
                  {p.title}
                </h3>

                {/* Description */}
                <p className="mt-2.5 text-xs sm:text-sm text-black/75 font-normal leading-relaxed">
                  {p.desc}
                </p>
              </div>

              {/* Bottom check mark */}
              <div className="mt-6 pt-4 border-t border-black/15 flex items-center gap-2 text-xs font-bold text-black">
                <span className="flex size-5 items-center justify-center rounded-full bg-black text-[#EAE825]">
                  <Check size={12} />
                </span>
                <span>Verified Near Bee Standard</span>
              </div>
            </div>
          ))}
        </div>

        {/* Direct Action Callout */}
        <div className="mt-14 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link to="/auth/user-signup" className="editorial-pill-solid">
            EXPERIENCE THE DIFFERENCE →
          </Link>
          <a href="#services" className="editorial-pill-outline">
            EXPLORE SERVICES
          </a>
        </div>
      </div>
    </section>
  );
}
