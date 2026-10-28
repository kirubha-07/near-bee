import { Link } from "@tanstack/react-router";
import {
  Wallet,
  Calendar,
  TrendingUp,
  ArrowRight,
  ShieldCheck,
  PhoneCall,
  Sparkles,
} from "lucide-react";

export function BecomeProviderCTA() {
  return (
    <section
      id="provider"
      className="relative bg-[#EAE825] px-4 py-20 sm:px-6 sm:py-28 lg:px-8 border-b-2 border-black"
    >
      <div className="mx-auto max-w-7xl">
        <div className="relative overflow-hidden rounded-3xl border-2 border-black bg-black p-8 sm:p-12 lg:p-16 shadow-[8px_8px_0px_0px_#000]">
          {/* Subtle watermark */}
          <div className="absolute right-0 -bottom-8 select-none opacity-10 text-9xl font-black font-headline text-white pointer-events-none">
            PRO
          </div>

          <div className="relative z-10 grid items-center gap-10 lg:grid-cols-2">
            {/* Left: Text & Pitch */}
            <div className="text-[#EAE825]">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#EAE825]/40 bg-[#EAE825] px-3.5 py-1 font-tagline text-[11px] font-bold tracking-widest text-black">
                <Sparkles size={12} className="text-black" />
                <span>FOR SERVICE SPECIALISTS & AGENCIES</span>
              </div>

              <h2 className="mt-5 font-headline text-3xl sm:text-5xl lg:text-6xl font-black uppercase tracking-tight text-white leading-[0.95]">
                ARE YOU A SERVICE PRO? <span className="text-[#EAE825]">GROW WITH US</span>
              </h2>

              <p className="mt-4 max-w-lg text-sm sm:text-base font-normal text-white/80 leading-relaxed">
                Connect directly with thousands of verified local households across Hyderabad &
                Bangalore. Zero joining fees, direct customer contact, and daily automated payouts.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  to="/auth/provider-signup"
                  className="inline-flex items-center gap-2 rounded-full border-2 border-[#EAE825] bg-[#EAE825] px-8 py-3.5 font-tagline text-xs font-bold tracking-[0.2em] text-black uppercase transition hover:bg-white hover:border-white shadow-[4px_4px_0px_0px_#fff]"
                >
                  <span>REGISTER AS A PRO (FREE)</span>
                  <ArrowRight size={15} />
                </Link>

                <a
                  href="tel:+918000000000"
                  className="inline-flex items-center gap-2 rounded-full border-2 border-white/30 bg-transparent px-6 py-3.5 font-tagline text-xs font-bold tracking-[0.2em] text-white uppercase transition hover:border-white hover:bg-white/10"
                >
                  <PhoneCall size={14} />
                  <span>PARTNER HELPLINE</span>
                </a>
              </div>
            </div>

            {/* Right: 4 Value Cards (Inspired by LocalServices.in Pro Pillars) */}
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                {
                  icon: Wallet,
                  t: "ZERO COMMISSION",
                  d: "Keep 100% of your earnings on direct bookings.",
                },
                {
                  icon: TrendingUp,
                  t: "INSTANT LOCAL LEADS",
                  d: "Get notified via WhatsApp for jobs within 5 km.",
                },
                {
                  icon: ShieldCheck,
                  t: "VERIFIED BADGE",
                  d: "Stand out with police & skill certification badges.",
                },
                {
                  icon: Calendar,
                  t: "FLEXIBLE TIMINGS",
                  d: "Accept jobs only when you are available.",
                },
              ].map((b) => (
                <div
                  key={b.t}
                  className="group rounded-2xl border-2 border-white/20 bg-white/5 p-5 text-white transition hover:border-[#EAE825] hover:bg-white/10"
                >
                  <div className="flex size-10 items-center justify-center rounded-xl bg-[#EAE825] text-black">
                    <b.icon size={20} />
                  </div>
                  <p className="mt-3 font-headline text-sm font-black uppercase tracking-tight text-white">
                    {b.t}
                  </p>
                  <p className="mt-1 text-xs text-white/70 leading-relaxed font-normal">{b.d}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
