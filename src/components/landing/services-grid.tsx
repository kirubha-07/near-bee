import { useState, useMemo } from "react";
import { Link } from "@tanstack/react-router";
import {
  MapPin,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
} from "lucide-react";

export type CategoryCard = {
  id: string;
  indexStr: string;
  title: string;
  tag: string;
  price: number;
  image: string;
  category: "HOME SERVICES" | "DAILY HELP" | "SPECIALIZED" | "AUTOMOBILE";
  popularName?: string;
  subservices: [string, string, string, string, string];
};

const CATEGORIES: CategoryCard[] = [
  {
    id: "cleaning",
    indexStr: "01 / 12",
    title: "House & Deep Cleaning",
    tag: "MOST BOOKED",
    price: 499,
    category: "HOME SERVICES",
    popularName: "House Cleaning",
    image:
      "https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=600&q=80",
    subservices: [
      "Full Home Deep Sanitization",
      "Kitchen Degreasing & Chimney",
      "Floor Scrubbing & Polishing",
      "Sofa, Carpet & Mattress Vacuum",
      "Balcony & Window Cleaning",
    ],
  },
  {
    id: "cook",
    indexStr: "02 / 12",
    title: "Cook & Meal Services",
    tag: "DAILY ESSENTIAL",
    price: 399,
    category: "DAILY HELP",
    popularName: "Cook Service",
    image:
      "https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=600&q=80",
    subservices: [
      "Daily Home-Cooked Meals",
      "North & South Indian Regional",
      "Diet & Customized Spice Levels",
      "Breakfast, Lunch & Dinner",
      "Party & Event Catering Chefs",
    ],
  },
  {
    id: "pest",
    indexStr: "03 / 12",
    title: "Pest & Termite Control",
    tag: "30-DAY WARRANTY",
    price: 799,
    category: "HOME SERVICES",
    popularName: "Pest Control",
    image:
      "https://images.unsplash.com/photo-1584467735871-8e85353a8413?auto=format&fit=crop&w=600&q=80",
    subservices: [
      "Cockroach Herbal Gel Treatment",
      "Bedbug Eradication Spray",
      "Anti-Termite Drilling Warranty",
      "Mosquito & Fly Fogging",
      "Rodent & Mice Trapping",
    ],
  },
  {
    id: "pet",
    indexStr: "04 / 12",
    title: "Pet Care & Dog Walking",
    tag: "LOVED BY PETS",
    price: 349,
    category: "SPECIALIZED",
    popularName: "Pet Care",
    image:
      "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=600&q=80",
    subservices: [
      "Daily Morning & Evening Walks",
      "In-Home Pet Sitting & Feeding",
      "Doorstep Bath & Grooming",
      "Post-Surgery Care & Medicine",
      "GPS Walk Tracking & Photos",
    ],
  },
  {
    id: "movers",
    indexStr: "05 / 12",
    title: "Movers & Packers",
    tag: "ZERO DAMAGE",
    price: 1499,
    category: "SPECIALIZED",
    popularName: "Movers",
    image:
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80",
    subservices: [
      "Complete Home Shifting",
      "3-Layer Bubble Wrap Packing",
      "Furniture Dismantle & Reassembly",
      "Transit Damage Insurance",
      "Local & Inter-City Relocation",
    ],
  },
  {
    id: "bathroom",
    indexStr: "06 / 12",
    title: "Bathroom Deep Cleaning",
    tag: "HOT SERVICE",
    price: 699,
    category: "HOME SERVICES",
    image:
      "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=600&q=80",
    subservices: [
      "Hard Water & Limescale Removal",
      "Tile Grout Whitening & Buffing",
      "Toilet Bowl & Tap Descaling",
      "Mirror & Glass Stain Buff",
      "Hospital-Grade Disinfection",
    ],
  },
  {
    id: "tank",
    indexStr: "07 / 12",
    title: "Water Tank Cleaning",
    tag: "HYGIENE FIRST",
    price: 1199,
    category: "HOME SERVICES",
    popularName: "Water Tank",
    image:
      "https://images.unsplash.com/photo-1581244277943-fe4a9c777189?auto=format&fit=crop&w=600&q=80",
    subservices: [
      "6-Stage Mechanized Tank Clean",
      "High-Pressure Sludge Vacuum",
      "UV Antibacterial Radiation",
      "Sump & Overhead Tank Sanitization",
      "Before & After Video Record",
    ],
  },
  {
    id: "car",
    indexStr: "08 / 12",
    title: "Doorstep Car Washing",
    tag: "WATERLESS FOAM",
    price: 299,
    category: "AUTOMOBILE",
    popularName: "Car Wash",
    image:
      "https://images.unsplash.com/photo-1520340356584-f9917d1eea6f?auto=format&fit=crop&w=600&q=80",
    subservices: [
      "Exterior High-Foam Snow Wash",
      "Interior Cabin Vacuuming",
      "Dashboard & Tyre Dressing",
      "Windshield Rain Repellent",
      "Waterless Eco-Friendly Wash",
    ],
  },
  {
    id: "housekeeping",
    indexStr: "09 / 12",
    title: "Housekeeping & Maids",
    tag: "POLICE VERIFIED",
    price: 499,
    category: "DAILY HELP",
    popularName: "Maids",
    image:
      "https://images.unsplash.com/photo-1527515637462-cff94eecc1ac?auto=format&fit=crop&w=600&q=80",
    subservices: [
      "Daily Brooming & Mop",
      "Utensil & Dish Cleaning",
      "Bed Making & Surface Wiping",
      "Flexible Hourly or Monthly",
      "Verified Full-Time or Part-Time",
    ],
  },
  {
    id: "laundry",
    indexStr: "10 / 12",
    title: "Laundry & Ironing",
    tag: "24-HR PICKUP",
    price: 249,
    category: "DAILY HELP",
    image:
      "https://images.unsplash.com/photo-1517677208171-0bc6725a3e60?auto=format&fit=crop&w=600&q=80",
    subservices: [
      "Steam Press & Crisp Folding",
      "Wash & Dry Clean Delicate Fabrics",
      "Stain Removal Treatment",
      "Free Doorstep Pickup & Delivery",
      "Antiseptic Fabric Sanitization",
    ],
  },
  {
    id: "gardening",
    indexStr: "11 / 12",
    title: "Garden & Plant Care",
    tag: "GREEN THUMB",
    price: 299,
    category: "SPECIALIZED",
    image:
      "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=600&q=80",
    subservices: [
      "Balcony & Lawn Maintenance",
      "Pruning, Weeding & Trimming",
      "Organic Fertilizer Enrichment",
      "Potted Plant Re-potting",
      "Seasonal Pest Protection",
    ],
  },
  {
    id: "organizing",
    indexStr: "12 / 12",
    title: "Home Organizing",
    tag: "DECLUTTER",
    price: 599,
    category: "HOME SERVICES",
    image:
      "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=600&q=80",
    subservices: [
      "Wardrobe & Closet Sorting",
      "Kitchen Pantry Labeling",
      "Kids Room Decluttering",
      "Space Optimization Layouts",
      "Storage Bin Organization",
    ],
  },
];

const FILTER_TABS = [
  { id: "ALL", label: "ALL CATEGORIES (12)" },
  { id: "HOME SERVICES", label: "HOME SERVICES (5)" },
  { id: "DAILY HELP", label: "DAILY HELP (3)" },
  { id: "SPECIALIZED", label: "SPECIALIZED (3)" },
  { id: "AUTOMOBILE", label: "AUTOMOBILE (1)" },
] as const;

const POPULAR_SHORTCUTS = [
  { label: "House Cleaning", id: "cleaning" },
  { label: "Cook Service", id: "cook" },
  { label: "Pest Control", id: "pest" },
  { label: "Pet Care", id: "pet" },
  { label: "Movers", id: "movers" },
  { label: "Car Wash", id: "car" },
  { label: "Water Tank", id: "tank" },
  { label: "Maids", id: "housekeeping" },
];

const CITIES = ["Hyderabad", "Bangalore", "Chennai", "Mumbai", "Pune", "Delhi NCR"];

export function ServicesGrid() {
  const [selectedCity, setSelectedCity] = useState("Hyderabad");
  const [activeTab, setActiveTab] = useState<string>("ALL");
  const [currentIndex, setCurrentIndex] = useState(0);

  // Filter items based on activeTab
  const filteredCategories = useMemo(() => {
    if (activeTab === "ALL") return CATEGORIES;
    return CATEGORIES.filter((c) => c.category === activeTab);
  }, [activeTab]);

  // Display 4 cards at a time on desktop
  const itemsPerPage = 4;
  const maxIndex = Math.max(0, filteredCategories.length - itemsPerPage);

  const handlePrev = () => {
    setCurrentIndex((prev) => Math.max(0, prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => Math.min(maxIndex, prev + 1));
  };

  const handleShortcutClick = (id: string) => {
    setActiveTab("ALL");
    const targetIdx = CATEGORIES.findIndex((c) => c.id === id);
    if (targetIdx !== -1) {
      setCurrentIndex(Math.min(targetIdx, CATEGORIES.length - itemsPerPage));
    }
  };

  const visibleCards = filteredCategories.slice(currentIndex, currentIndex + itemsPerPage);

  return (
    <section
      id="services"
      className="relative flex h-[100dvh] max-h-[100dvh] w-full flex-col justify-between overflow-hidden border-b-2 border-black bg-[#EAE825] pt-[4.25rem] pb-2 px-3 sm:px-6 lg:px-8 select-none"
    >
      {/* 1. TOP HEADER & FILTER BAR */}
      <div className="mx-auto w-full max-w-7xl shrink-0">
        {/* Top Badges & City Selector */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-1.5 border-b border-black/20 pb-1.5">
          <div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-full border border-black bg-black px-2.5 py-0.5 font-tagline text-[8px] sm:text-[8.5px] font-bold tracking-[0.16em] text-[#EAE825]">
                <Sparkles size={9} className="text-[#EAE825]" />
                BROWSE BY CATEGORIES • NO BROKER • DIRECT DEAL
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 rounded-full border border-black/40 bg-white/70 px-2 py-0.5 font-tagline text-[8px] sm:text-[8.5px] font-bold tracking-wider text-black">
                <ShieldCheck size={9} className="text-black" />
                POLICE VERIFIED PROS • TRANSPARENT STARTING RATES • DIRECT DEAL
              </span>
            </div>

            <p className="mt-0.5 font-headline text-[11px] sm:text-xs font-semibold text-black/85 max-w-3xl leading-snug">
              Compare services, transparent rates, and verified sub-service specializations. Choose
              your city and get paired directly with screened local experts.
            </p>
          </div>

          {/* City Selector & Find Pros CTA */}
          <div className="flex items-center gap-2 self-start md:self-auto shrink-0">
            <div className="flex items-center gap-1 rounded-full border border-black bg-white px-2.5 py-0.5 sm:py-1 shadow-[2px_2px_0px_0px_#000]">
              <span className="font-tagline text-[8px] font-extrabold uppercase text-black/60">
                SELECTED CITY:
              </span>
              <MapPin size={10} className="text-black" />
              <select
                value={selectedCity}
                onChange={(e) => {
                  setSelectedCity(e.target.value);
                  setCurrentIndex(0);
                }}
                className="bg-transparent font-tagline text-[10px] font-black text-black focus:outline-none cursor-pointer uppercase"
              >
                {CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <Link
              to="/auth/user-signup"
              className="inline-flex items-center gap-1 rounded-full border border-black bg-black px-3 py-1 font-tagline text-[8.5px] sm:text-[9px] font-black tracking-wider text-[#EAE825] uppercase transition hover:bg-white hover:text-black shadow-[2px_2px_0px_0px_#000]"
            >
              <span>FIND PROS NOW</span>
              <ArrowRight size={10} />
            </Link>
          </div>
        </div>

        {/* Popular Shortcuts Row */}
        <div className="mt-1 flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 text-[8.5px]">
          <span className="font-tagline font-black uppercase text-black/60 shrink-0">POPULAR:</span>
          <div className="flex items-center gap-1 shrink-0">
            {POPULAR_SHORTCUTS.map((pop) => (
              <button
                key={pop.id}
                onClick={() => handleShortcutClick(pop.id)}
                className="rounded-full border border-black/30 bg-black/5 hover:bg-black hover:text-[#EAE825] px-2 py-0.5 font-tagline font-bold text-black transition whitespace-nowrap"
              >
                {pop.label}
              </button>
            ))}
          </div>
        </div>

        {/* Filter Tabs & Pagination Carousel Controls */}
        <div className="mt-1 flex items-center justify-between gap-2 border-t border-black/15 pt-1">
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
            {FILTER_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setCurrentIndex(0);
                  }}
                  className={`rounded-full px-2 py-0.5 font-tagline text-[8.5px] sm:text-[9px] font-extrabold uppercase tracking-wider transition-all border border-black whitespace-nowrap ${
                    isActive
                      ? "bg-black text-[#EAE825] shadow-[1.5px_1.5px_0px_0px_#000]"
                      : "bg-white/80 text-black hover:bg-black hover:text-[#EAE825]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Carousel Arrows & Counter */}
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="font-tagline text-[9px] font-extrabold text-black/75">
              {String(currentIndex + 1).padStart(2, "0")}–
              {String(Math.min(currentIndex + itemsPerPage, filteredCategories.length)).padStart(
                2,
                "0",
              )}{" "}
              OF {String(filteredCategories.length).padStart(2, "0")}
            </span>
            <button
              onClick={handlePrev}
              disabled={currentIndex === 0}
              aria-label="Previous services"
              className="flex size-5 sm:size-6 items-center justify-center rounded-full border border-black bg-white text-black disabled:opacity-30 disabled:cursor-not-allowed hover:bg-black hover:text-[#EAE825] transition shadow-[1.5px_1.5px_0px_0px_#000]"
            >
              <ChevronLeft size={12} />
            </button>
            <button
              onClick={handleNext}
              disabled={currentIndex >= maxIndex}
              aria-label="Next services"
              className="flex size-5 sm:size-6 items-center justify-center rounded-full border border-black bg-white text-black disabled:opacity-30 disabled:cursor-not-allowed hover:bg-black hover:text-[#EAE825] transition shadow-[1.5px_1.5px_0px_0px_#000]"
            >
              <ChevronRight size={12} />
            </button>
          </div>
        </div>
      </div>

      {/* 2. CENTER CAROUSEL: 4 Sleek Cards (Fits cleanly in 100vh) */}
      <div className="mx-auto w-full max-w-7xl my-auto py-0.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 lg:gap-3">
          {visibleCards.map((cat) => (
            <Link
              key={cat.id}
              to="/auth/user-signup"
              className="group relative flex flex-col justify-between overflow-hidden rounded-xl border-2 border-black bg-white shadow-[3px_3px_0px_0px_#000] hover:shadow-[5px_5px_0px_0px_#000] hover:-translate-y-0.5 transition-all duration-200"
            >
              {/* Photo Header */}
              <div className="relative h-24 sm:h-26 w-full overflow-hidden border-b-2 border-black bg-black shrink-0">
                <img
                  src={cat.image}
                  alt={cat.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-106"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent pointer-events-none" />

                {/* Top Badges: Tag & Index */}
                <div className="absolute top-1.5 left-1.5 right-1.5 flex items-center justify-between">
                  <span className="rounded-full border border-black bg-[#EAE825] px-1.5 py-0.5 font-tagline text-[7px] font-black tracking-widest text-black shadow-[1px_1px_0px_0px_#000]">
                    {cat.tag}
                  </span>
                  <span className="rounded-full border border-white/40 bg-black/75 backdrop-blur-sm px-1.5 py-0.5 font-tagline text-[7px] font-bold text-white">
                    {cat.indexStr}
                  </span>
                </div>

                {/* Bottom Left: Starting Price */}
                <div className="absolute bottom-1.5 left-1.5 right-1.5 flex items-end justify-between">
                  <div className="rounded border border-black bg-[#EAE825] px-1.5 py-0.5 shadow-[1px_1px_0px_0px_#000]">
                    <span className="font-tagline text-[6px] font-black text-black/70 block leading-none">
                      STARTING
                    </span>
                    <span className="font-headline text-[11px] sm:text-xs font-black text-black leading-none">
                      ₹{cat.price}
                    </span>
                  </div>
                  <span className="font-tagline text-[7px] font-bold text-white drop-shadow">
                    in {selectedCity}
                  </span>
                </div>
              </div>

              {/* Card Body & All 5 Sub-services */}
              <div className="flex flex-1 flex-col justify-between p-2 sm:p-2.5 bg-white">
                <div>
                  <h3 className="font-headline text-[11px] sm:text-xs font-black uppercase tracking-tight text-black leading-snug line-clamp-1 group-hover:text-amber-600 transition-colors">
                    {cat.title}
                  </h3>

                  {/* 5 Sub-services itemized list */}
                  <ul className="mt-1.5 space-y-0.5">
                    {cat.subservices.map((sub, sIdx) => (
                      <li
                        key={sIdx}
                        className="flex items-center gap-1 text-[9.5px] sm:text-[10px] leading-snug font-medium text-black/85 truncate"
                      >
                        <CheckCircle2 size={9} className="shrink-0 text-black fill-[#EAE825]" />
                        <span className="truncate">{sub}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Footer Action */}
                <div className="mt-2 flex items-center justify-between border-t border-black/15 pt-1.5">
                  <span className="font-tagline text-[8px] font-black tracking-wider text-black uppercase">
                    VIEW PROS →
                  </span>
                  <span className="flex size-4.5 sm:size-5 items-center justify-center rounded-full border border-black bg-black text-[#EAE825] transition-transform group-hover:translate-x-1 group-hover:bg-[#EAE825] group-hover:text-black">
                    <ArrowRight size={9} />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* 3. BOTTOM CONCIERGE BANNER: Post Custom Requirement */}
      <div className="mx-auto w-full max-w-7xl shrink-0 pb-1">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5 rounded-xl border-2 border-black bg-black px-3.5 py-2 text-[#EAE825] shadow-[3.5px_3.5px_0px_0px_#000]">
          <div className="flex items-center gap-2.5 text-center sm:text-left">
            <span className="hidden sm:inline-flex rounded-full border border-[#EAE825] bg-[#EAE825]/20 px-2 py-0.5 font-tagline text-[8px] font-black tracking-wider text-[#EAE825] uppercase shrink-0">
              NO BROKER • NO COMMISSION
            </span>
            <div>
              <p className="font-headline text-[11px] sm:text-xs font-black uppercase tracking-tight text-white leading-tight">
                POST YOUR CUSTOM REQUIREMENT IN {selectedCity.toUpperCase()}
              </p>
              <p className="text-[9.5px] text-white/70 leading-tight">
                Looking for plumbers, electricians, AC technicians, carpenters, or tutors in{" "}
                {selectedCity}? Post what you need in 30 seconds and receive direct quotes from
                screened local pros with zero commission.
              </p>
            </div>
          </div>

          <Link
            to="/auth/user-signup"
            className="inline-flex items-center gap-1 rounded-full border border-[#EAE825] bg-[#EAE825] px-4 py-1.5 font-tagline text-[9px] font-black tracking-[0.16em] text-black uppercase transition hover:bg-white hover:border-white shrink-0 shadow-[2px_2px_0px_0px_#fff]"
          >
            <span>POST REQUIREMENT (FREE)</span>
            <ArrowRight size={11} />
          </Link>
        </div>
      </div>
    </section>
  );
}
