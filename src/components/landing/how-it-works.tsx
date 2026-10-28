import { Search, Users, PhoneCall, CheckCircle2, ChevronRight, Sparkles } from "lucide-react";
import { Link } from "@tanstack/react-router";

const STEPS = [
  {
    step: "01",
    icon: Search,
    title: "Search Service",
    desc: "Search from 30+ everyday home services in your city with upfront transparent starting rates.",
    badge: "INSTANT SEARCH",
  },
  {
    step: "02",
    icon: Users,
    title: "Compare Providers",
    desc: "Review police-verified profiles, customer reviews, ratings, and real work photos.",
    badge: "100% VERIFIED",
  },
  {
    step: "03",
    icon: PhoneCall,
    title: "Direct Deal & Book",
    desc: "Call or book online directly. Zero middleman commission, zero hidden broker charges.",
    badge: "ZERO COMMISSION",
  },
  {
    step: "04",
    icon: CheckCircle2,
    title: "Get Work Done",
    desc: "Screened specialist arrives at your doorstep on time. Relax with our 100% quality guarantee.",
    badge: "HAPPINESS PROMISE",
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="relative bg-black px-4 py-20 text-white sm:px-6 sm:py-28 lg:px-8 border-b-2 border-black"
    >
      <div className="relative mx-auto max-w-7xl">
        {/* HEADER */}
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#EAE825]/40 bg-[#EAE825]/10 px-4 py-1.5 font-tagline text-[11px] font-bold tracking-[0.22em] text-[#EAE825]">
            <Sparkles size={12} className="text-[#EAE825]" />
            <span>HOW NEAR BEE WORKS • 4 SIMPLE STEPS</span>
          </div>

          <h2 className="mt-4 font-headline text-3xl sm:text-5xl lg:text-6xl font-black uppercase tracking-tight text-white leading-tight">
            NO BROKER. NO COMMISSION. <span className="text-[#EAE825]">DIRECT DEAL.</span>
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-sm sm:text-base font-normal text-white/75 leading-relaxed">
            Booking home help used to be stressful and opaque. Near Bee makes it as simple as
            finding a cab — trusted, transparent, and direct.
          </p>
        </div>

        {/* 4 CONNECTED STEPS (Inspired by localservices.in) */}
        <div className="mt-14 grid items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <div
              key={s.title}
              className="relative flex flex-col justify-between rounded-3xl border-2 border-white/20 bg-white/5 p-6 backdrop-blur-sm transition-all duration-300 hover:border-[#EAE825] hover:bg-white/10 hover:-translate-y-1 shadow-[4px_4px_0px_0px_rgba(234,232,37,0.2)]"
            >
              <div>
                {/* Step number & badge */}
                <div className="flex items-center justify-between">
                  <span className="font-headline text-2xl font-black text-[#EAE825]">{s.step}</span>
                  <span className="rounded-full border border-[#EAE825]/30 bg-[#EAE825]/10 px-2.5 py-0.5 font-tagline text-[9px] font-bold tracking-widest text-[#EAE825]">
                    {s.badge}
                  </span>
                </div>

                {/* Circular Icon */}
                <div className="mt-6 flex size-14 items-center justify-center rounded-2xl border-2 border-black bg-[#EAE825] text-black shadow-[3px_3px_0px_0px_#fff]">
                  <s.icon size={26} />
                </div>

                {/* Title & Description */}
                <h3 className="mt-5 font-headline text-lg sm:text-xl font-black uppercase tracking-tight text-white">
                  {s.title}
                </h3>
                <p className="mt-2.5 text-xs sm:text-sm text-white/70 font-normal leading-relaxed">
                  {s.desc}
                </p>
              </div>

              {/* Connecting Desktop Arrow */}
              {i < STEPS.length - 1 && (
                <div className="hidden lg:flex absolute -right-4 top-1/2 -translate-y-1/2 z-20 size-8 items-center justify-center rounded-full border border-black bg-[#EAE825] text-black shadow-md">
                  <ChevronRight size={18} />
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Action Button */}
        <div className="mt-12 flex justify-center">
          <Link
            to="/auth/user-signup"
            className="inline-flex items-center gap-2 rounded-full border-2 border-[#EAE825] bg-[#EAE825] px-8 py-3.5 font-tagline text-xs font-bold tracking-[0.2em] text-black uppercase transition hover:bg-white hover:border-white shadow-[4px_4px_0px_0px_#fff]"
          >
            <span>BOOK A PRO IN 60 SECONDS →</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
