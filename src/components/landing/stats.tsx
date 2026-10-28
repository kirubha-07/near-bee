import { useEffect, useRef, useState } from "react";
import { ShieldCheck, Zap, Star, Award } from "lucide-react";

function Counter({
  to,
  suffix = "",
  decimals = 0,
}: {
  to: number;
  suffix?: string;
  decimals?: number;
}) {
  const [n, setN] = useState(to);
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(false);

  useEffect(() => {
    setN(0);
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting && !started.current) {
            started.current = true;
            const start = performance.now();
            const duration = 1400;
            const tick = (now: number) => {
              const p = Math.min((now - start) / duration, 1);
              const eased = 1 - Math.pow(1 - p, 3);
              setN(to * eased);
              if (p < 1) requestAnimationFrame(tick);
            };
            requestAnimationFrame(tick);
          }
        });
      },
      { threshold: 0.1 },
    );

    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [to]);

  return (
    <span ref={ref}>
      {n.toLocaleString(undefined, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })}
      {suffix}
    </span>
  );
}

export function Stats() {
  return (
    <section className="relative bg-[#EAE825] px-4 py-20 text-black sm:px-6 sm:py-24 lg:px-8 border-b-2 border-black">
      <div className="relative mx-auto max-w-7xl">
        {/* Header Label */}
        <div className="text-center mb-10">
          <p className="font-tagline text-xs sm:text-sm font-bold tracking-[0.26em] text-black uppercase">
            PROVEN TRACK RECORD IN HYDERABAD & BANGALORE
          </p>
        </div>

        {/* 4 STATS CARDS */}
        <div className="grid grid-cols-2 gap-5 sm:gap-6 lg:grid-cols-4">
          {[
            { v: 50000, suf: "+", label: "Bookings Completed", sub: "98.6% on-time arrival" },
            { v: 500, suf: "+", label: "Screened Pros", sub: "Police verified fleet" },
            { v: 30, suf: "+", label: "Service Categories", sub: "From cleaning to moving" },
            { v: 4.9, suf: "★", label: "Average Rating", sub: "From 12k+ real reviews", dec: 1 },
          ].map((s) => (
            <div
              key={s.label}
              className="group rounded-3xl border-2 border-black bg-black p-6 sm:p-8 text-center text-[#EAE825] shadow-[6px_6px_0px_0px_#000] hover:-translate-y-1.5 hover:shadow-[9px_9px_0px_0px_#000] transition-all duration-300"
            >
              <div className="font-headline text-4xl sm:text-5xl lg:text-6xl font-black text-[#EAE825] tracking-tight">
                <Counter to={s.v} suffix={s.suf} decimals={s.dec ?? 0} />
              </div>
              <p className="font-tagline mt-3 text-xs sm:text-sm font-bold uppercase tracking-[0.18em] text-white">
                {s.label}
              </p>
              <p className="mt-1 font-tagline text-[10px] tracking-wider text-[#EAE825]/75 uppercase">
                {s.sub}
              </p>
            </div>
          ))}
        </div>

        {/* TRUST BADGES STRIP */}
        <div className="mt-12 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 border-t-2 border-black/20 pt-8 text-center">
          <div className="flex flex-col items-center gap-1.5 p-3 rounded-2xl border border-black/15 bg-white/40">
            <ShieldCheck size={20} className="text-black" />
            <span className="font-tagline text-[10px] sm:text-[11px] font-black tracking-wider text-black uppercase">
              100% POLICE VERIFIED
            </span>
          </div>

          <div className="flex flex-col items-center gap-1.5 p-3 rounded-2xl border border-black/15 bg-white/40">
            <Zap size={20} className="text-black" />
            <span className="font-tagline text-[10px] sm:text-[11px] font-black tracking-wider text-black uppercase">
              60-SEC SMART MATCH
            </span>
          </div>

          <div className="flex flex-col items-center gap-1.5 p-3 rounded-2xl border border-black/15 bg-white/40">
            <Award size={20} className="text-black" />
            <span className="font-tagline text-[10px] sm:text-[11px] font-black tracking-wider text-black uppercase">
              ZERO BROKER COMMISSION
            </span>
          </div>

          <div className="flex flex-col items-center gap-1.5 p-3 rounded-2xl border border-black/15 bg-white/40">
            <Star size={20} className="text-black fill-black" />
            <span className="font-tagline text-[10px] sm:text-[11px] font-black tracking-wider text-black uppercase">
              100% HAPPINESS GUARANTEE
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
