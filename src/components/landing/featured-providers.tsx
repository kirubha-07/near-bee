import { Link } from "@tanstack/react-router";
import {
  Star,
  ShieldCheck,
  Phone,
  MessageSquare,
  Sparkles,
  MapPin,
  CheckCircle,
} from "lucide-react";

export type ProviderProfile = {
  id: string;
  name: string;
  profession: string;
  category: string;
  city: string;
  rating: number;
  reviews: number;
  experience: string;
  verified: boolean;
  available: string;
  rate: string;
  image: string;
  specialties: string[];
};

const FEATURED_PROVIDERS: ProviderProfile[] = [
  {
    id: "pro-1",
    name: "Ramesh Kumar",
    profession: "Senior House & Deep Cleaner",
    category: "House Cleaning",
    city: "Hyderabad • Madhapur",
    rating: 4.9,
    reviews: 218,
    experience: "7+ Yrs Exp.",
    verified: true,
    available: "Available in 45m",
    rate: "₹499 / visit",
    image:
      "https://images.unsplash.com/photo-1540569014015-19a7be504e3a?auto=format&fit=crop&w=500&q=80",
    specialties: ["Full Home Deep Sanitization", "Eco-friendly Chemicals", "Tile Machine Buffing"],
  },
  {
    id: "pro-2",
    name: "Ananya Sharma",
    profession: "Home Cook & Regional Chef",
    category: "Cook Service",
    city: "Bangalore • Indiranagar",
    rating: 4.95,
    reviews: 312,
    experience: "9+ Yrs Exp.",
    verified: true,
    available: "Available Today",
    rate: "₹399 / meal prep",
    image:
      "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=500&q=80",
    specialties: ["North & South Indian", "Custom Diet & Spices", "FSSAI Hygiene Certified"],
  },
  {
    id: "pro-3",
    name: "Vikram Singh",
    profession: "Certified Pest Control Specialist",
    category: "Pest Control",
    city: "Hyderabad • Jubilee Hills",
    rating: 4.88,
    reviews: 164,
    experience: "6+ Yrs Exp.",
    verified: true,
    available: "Available in 60m",
    rate: "₹799 / flat rate",
    image:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=500&q=80",
    specialties: ["Odorless Herbal Gel", "Termite Warranty", "Govt. Approved Sprays"],
  },
  {
    id: "pro-4",
    name: "Priya Nair",
    profession: "Professional Pet Handler & Sitter",
    category: "Pet Care",
    city: "Bangalore • Koramangala",
    rating: 5.0,
    reviews: 142,
    experience: "5+ Yrs Exp.",
    verified: true,
    available: "Available Today",
    rate: "₹349 / walk",
    image:
      "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=500&q=80",
    specialties: ["Canine First Aid Certified", "GPS Walk Live Share", "Anxious Dog Specialist"],
  },
  {
    id: "pro-5",
    name: "Mohd. Rafiq",
    profession: "Movers & Relocation Fleet Lead",
    category: "Movers & Packers",
    city: "Hyderabad • Gachibowli",
    rating: 4.9,
    reviews: 195,
    experience: "10+ Yrs Exp.",
    verified: true,
    available: "Available Tomorrow",
    rate: "₹1,499 / shift",
    image:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=500&q=80",
    specialties: ["3-Layer Bubble Wrap", "Zero Damage Transit", "Furniture Assembly"],
  },
  {
    id: "pro-6",
    name: "Suresh Reddy",
    profession: "Mechanized Tank Cleaning Tech",
    category: "Water Tank Cleaning",
    city: "Hyderabad • Kukatpally",
    rating: 4.85,
    reviews: 120,
    experience: "8+ Yrs Exp.",
    verified: true,
    available: "Available Today",
    rate: "₹1,199 / tank",
    image:
      "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=500&q=80",
    specialties: ["6-Stage UV Clean", "Submersible Sludge Pump", "Video Certification"],
  },
];

export function FeaturedProviders() {
  return (
    <section className="relative bg-[#EAE825] px-4 py-20 sm:px-6 sm:py-28 lg:px-8 border-b-2 border-black">
      <div className="mx-auto max-w-7xl">
        {/* HEADER */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b-2 border-black">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-black bg-black px-4 py-1.5 font-tagline text-[11px] font-bold tracking-[0.22em] text-[#EAE825] shadow-[2px_2px_0px_0px_#000]">
              <Sparkles size={12} className="text-[#EAE825]" />
              <span>VERIFIED DIRECT PROFILES • NO COMMISSION</span>
            </div>
            <h2 className="mt-4 font-headline text-3xl sm:text-5xl lg:text-6xl font-black uppercase tracking-tight text-black leading-[0.92]">
              FEATURED SERVICE PROS
            </h2>
            <p className="mt-2 text-sm sm:text-base font-normal text-black/80 max-w-xl">
              Meet top-rated background-checked professionals ready to help in your area today.
              Contact directly with zero broker fees.
            </p>
          </div>

          <Link to="/auth/user-signup" className="editorial-pill-solid shrink-0">
            VIEW ALL 500+ PROFILES →
          </Link>
        </div>

        {/* PROVIDERS GRID (Inspired by LocalServices.in ProviderCard) */}
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURED_PROVIDERS.map((pro) => (
            <div
              key={pro.id}
              className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border-2 border-black bg-white p-6 shadow-[5px_5px_0px_0px_#000] hover:shadow-[9px_9px_0px_0px_#000] hover:-translate-y-1.5 transition-all duration-300"
            >
              <div>
                {/* Pro Header: Photo, Status & Verification */}
                <div className="flex items-start gap-4">
                  <div className="relative size-18 shrink-0 overflow-hidden rounded-2xl border-2 border-black bg-black">
                    <img
                      src={pro.image}
                      alt={pro.name}
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <span className="absolute bottom-1 right-1 flex size-3.5 items-center justify-center rounded-full bg-emerald-500 border border-white" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="inline-flex items-center gap-1 rounded-full border border-black bg-[#EAE825] px-2 py-0.5 text-[10px] font-black tracking-wider text-black">
                        <ShieldCheck size={11} className="text-black" />
                        <span>VERIFIED PRO</span>
                      </span>
                      <span className="font-tagline text-[10px] font-bold text-black/60">
                        {pro.experience}
                      </span>
                    </div>

                    <h3 className="mt-1.5 font-headline text-lg font-black uppercase tracking-tight text-black truncate">
                      {pro.name}
                    </h3>

                    <p className="font-tagline text-[11px] font-bold tracking-wider text-black/70 truncate uppercase">
                      {pro.profession}
                    </p>

                    <div className="mt-1 flex items-center gap-1.5 text-xs">
                      <div className="flex items-center gap-1 font-bold text-black">
                        <Star size={13} className="fill-black text-black" />
                        <span>{pro.rating}</span>
                      </div>
                      <span className="text-black/50">({pro.reviews} jobs)</span>
                    </div>
                  </div>
                </div>

                {/* City & Availability strip */}
                <div className="mt-4 flex items-center justify-between rounded-xl border border-black/20 bg-[#EAE825]/20 px-3 py-2 text-xs">
                  <div className="flex items-center gap-1.5 font-medium text-black">
                    <MapPin size={13} className="text-black/70" />
                    <span className="truncate">{pro.city}</span>
                  </div>
                  <span className="font-bold text-emerald-800 text-[11px] shrink-0">
                    ● {pro.available}
                  </span>
                </div>

                {/* Specialties Tags */}
                <div className="mt-3.5 space-y-1">
                  {pro.specialties.map((spec, sIdx) => (
                    <div key={sIdx} className="flex items-center gap-1.5 text-xs text-black/85">
                      <CheckCircle size={12} className="text-black shrink-0" />
                      <span className="truncate">{spec}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bottom: Rate & Direct Contact CTAs */}
              <div className="mt-6 pt-4 border-t border-black/15 flex items-center justify-between gap-3">
                <div>
                  <span className="block font-tagline text-[9px] font-bold tracking-wider text-black/50 uppercase leading-none">
                    STARTING
                  </span>
                  <span className="font-headline text-base font-black text-black">{pro.rate}</span>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    to="/auth/user-signup"
                    aria-label={`Call ${pro.name}`}
                    className="flex size-9 items-center justify-center rounded-xl border-1.5 border-black bg-white text-black hover:bg-black hover:text-[#EAE825] transition shadow-[2px_2px_0px_0px_#000]"
                  >
                    <Phone size={15} />
                  </Link>

                  <Link
                    to="/auth/user-signup"
                    className="inline-flex items-center gap-1.5 rounded-xl border-1.5 border-black bg-black px-4 py-2 font-tagline text-[10px] font-bold tracking-[0.16em] text-[#EAE825] uppercase transition hover:bg-[#EAE825] hover:text-black shadow-[2px_2px_0px_0px_#000]"
                  >
                    <MessageSquare size={12} />
                    <span>BOOK PRO</span>
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
