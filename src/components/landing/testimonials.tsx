import { Star, Quote, CheckCircle2, Sparkles } from "lucide-react";

const REVIEWS = [
  {
    name: "Sneha Rao",
    location: "Hitec City • Hyderabad",
    service: "House Deep Cleaning",
    rating: 5,
    date: "2 days ago",
    avatar:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
    text: "Booked Ramesh for a 3BHK deep clean before housewarming. He arrived strictly on time with industrial equipment, checked in with ID, and left the bathrooms looking showroom fresh. No hidden fee surprises!",
  },
  {
    name: "Karthik Verma",
    location: "Indiranagar • Bangalore",
    service: "Cook Service",
    rating: 5,
    date: "1 week ago",
    avatar:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
    text: "Finding a reliable cook in Bangalore was a nightmare until Near Bee. Ananya's food is hygienic, tailored to our spice level, and she takes full ownership of the kitchen. Absolute lifesaver for working couples.",
  },
  {
    name: "Meera Krishnan",
    location: "Jubilee Hills • Hyderabad",
    service: "Movers & Packers",
    rating: 5,
    date: "3 weeks ago",
    avatar:
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80",
    text: "Shifted our 4BHK apartment across town. Every fragile ceramic item was triple bubble-wrapped. Not a single scratch on our wooden dining table. True professionals with zero brokerage or last-minute price hike.",
  },
];

export function Testimonials() {
  return (
    <section className="relative bg-[#EAE825] px-4 py-20 sm:px-6 sm:py-28 lg:px-8 border-b-2 border-black">
      <div className="mx-auto max-w-7xl">
        {/* HEADER */}
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-black bg-black px-4 py-1.5 font-tagline text-[11px] font-bold tracking-[0.22em] text-[#EAE825] shadow-[2px_2px_0px_0px_#000]">
            <Sparkles size={12} className="text-[#EAE825]" />
            <span>AUTHENTIC CLIENT EXPERIENCES</span>
          </div>

          <div className="mt-5 select-none">
            <h2 className="font-headline text-3xl sm:text-5xl lg:text-6xl font-black uppercase tracking-tight text-black leading-[0.92]">
              LOVED BY THOUSANDS
            </h2>
            <div className="font-hairline text-3xl sm:text-5xl lg:text-6xl font-extralight uppercase tracking-[0.2em] text-black leading-[0.92] mt-1 sm:mt-2">
              OF HAPPY HOMES
            </div>
          </div>

          <div className="mt-5 flex items-center justify-center gap-3">
            <span className="h-[1.5px] w-8 sm:w-12 bg-black/40" />
            <p className="font-tagline text-xs sm:text-sm font-bold tracking-[0.24em] text-black uppercase">
              12,000+ FIVE-STAR REVIEWS ACROSS INDIA
            </p>
            <span className="h-[1.5px] w-8 sm:w-12 bg-black/40" />
          </div>
        </div>

        {/* REVIEWS GRID */}
        <div className="mt-14 grid gap-7 lg:grid-cols-3">
          {REVIEWS.map((r) => (
            <div
              key={r.name}
              className="group relative flex flex-col justify-between rounded-3xl border-2 border-black bg-white p-7 text-black shadow-[6px_6px_0px_0px_#000] hover:shadow-[10px_10px_0px_0px_#000] hover:-translate-y-1.5 transition-all duration-300"
            >
              <div>
                <Quote className="absolute right-6 top-6 size-10 text-black/10" />

                {/* Rating & Verified Booking Tag */}
                <div className="flex items-center justify-between">
                  <div className="flex gap-1">
                    {Array.from({ length: r.rating }).map((_, i) => (
                      <Star key={i} size={15} className="fill-black text-black" />
                    ))}
                  </div>

                  <span className="inline-flex items-center gap-1 rounded-full border border-black/20 bg-black/[0.05] px-2.5 py-0.5 text-[10px] font-bold text-black">
                    <CheckCircle2 size={11} className="text-black" />
                    <span>VERIFIED BOOKING</span>
                  </span>
                </div>

                {/* Service Tag */}
                <div className="mt-4">
                  <span className="inline-block rounded-md border border-black bg-[#EAE825] px-2.5 py-0.5 font-tagline text-[9px] font-black tracking-wider text-black">
                    {r.service}
                  </span>
                </div>

                {/* Review Text */}
                <p className="mt-4 text-xs sm:text-sm leading-relaxed text-black/85 font-normal">
                  "{r.text}"
                </p>
              </div>

              {/* Client Info */}
              <div className="mt-8 flex items-center gap-3.5 border-t border-black/15 pt-4">
                <img
                  src={r.avatar}
                  alt={r.name}
                  className="size-11 rounded-full border-2 border-black object-cover"
                />
                <div className="min-w-0">
                  <p className="font-headline text-sm font-black uppercase tracking-tight text-black truncate">
                    {r.name}
                  </p>
                  <p className="font-tagline text-[11px] text-black/60 tracking-wider uppercase truncate">
                    {r.location} • <span className="text-black/40">{r.date}</span>
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
