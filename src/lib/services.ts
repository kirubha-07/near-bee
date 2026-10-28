export type ServiceItem = {
  name: string;
  slug: string;
  icon: string; // lucide icon name
  count: number;
  color: string;
  price: number; // approximate starting price in ₹
  image?: string;
  category?: string;
  badge?: string;
  description?: string;
  rating?: number;
  reviews?: number;
  features?: string[];
};

export const SERVICES: ServiceItem[] = [
  {
    name: "House Cleaning",
    slug: "house-cleaning",
    icon: "Sparkles",
    count: 156,
    color: "from-yellow-300 to-amber-400",
    price: 500,
    image:
      "https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=800&q=80",
    category: "CLEANING & HYGIENE",
    badge: "MOST BOOKED",
    description:
      "Deep home sanitization, floor scrubbing, kitchen degreasing, and dust removal by background-checked pros.",
    rating: 4.9,
    reviews: 620,
    features: ["Eco-friendly supplies", "Background-verified", "Same-day booking"],
  },
  {
    name: "Cook Service",
    slug: "cook-service",
    icon: "ChefHat",
    count: 47,
    color: "from-orange-400 to-red-500",
    price: 400,
    image:
      "https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=800&q=80",
    category: "DAILY HOME CARE",
    badge: "POPULAR",
    description:
      "Fresh, hygienic home-cooked regional meals tailored to your taste, dietary preferences, and meal schedules.",
    rating: 4.9,
    reviews: 410,
    features: ["Custom spice levels", "Daily or monthly", "Hygiene certified"],
  },
  {
    name: "Pest Control",
    slug: "pest-control",
    icon: "Bug",
    count: 67,
    color: "from-red-400 to-rose-600",
    price: 800,
    image:
      "https://images.unsplash.com/photo-1584467735871-8e85353a8413?auto=format&fit=crop&w=800&q=80",
    category: "SPECIALIZED HELP",
    badge: "GUARANTEED",
    description:
      "Odorless herbal and chemical treatments for cockroaches, termites, bedbugs, and rodents with warranty.",
    rating: 4.8,
    reviews: 340,
    features: ["100% odorless", "Safe for kids & pets", "30-day warranty"],
  },
  {
    name: "Pet Care",
    slug: "pet-care",
    icon: "PawPrint",
    count: 38,
    color: "from-amber-400 to-orange-500",
    price: 350,
    image:
      "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=800&q=80",
    category: "SPECIALIZED HELP",
    badge: "LOVED BY PETS",
    description:
      "Certified dog walkers, pet sitters, and groomers offering loving in-home care while you work or travel.",
    rating: 4.95,
    reviews: 290,
    features: ["GPS live walk tracking", "Feeding & play updates", "Trained handlers"],
  },
  {
    name: "Movers & Packers",
    slug: "movers-packers",
    icon: "Truck",
    count: 29,
    color: "from-violet-400 to-purple-500",
    price: 1500,
    image:
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80",
    category: "SPECIALIZED HELP",
    badge: "ZERO DAMAGE",
    description:
      "Stress-free local home and office shifting with multi-layer bubble wrapping, careful transit, and unboxing.",
    rating: 4.85,
    reviews: 180,
    features: ["Bubble-wrap packing", "Dedicated transit vehicle", "Transit insurance"],
  },
  {
    name: "Bathroom Deep Cleaning",
    slug: "bathroom-deep-cleaning",
    icon: "ShowerHead",
    count: 34,
    color: "from-cyan-400 to-sky-500",
    price: 700,
    image:
      "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=800&q=80",
    category: "CLEANING & HYGIENE",
    badge: "HOT SERVICE",
    description:
      "Intense tile descaling, hard water stain removal, mirror polishing, and hospital-grade sanitization.",
    rating: 4.9,
    reviews: 310,
    features: ["Hard water stain removal", "Tile grout whitening", "Disinfection spray"],
  },
  {
    name: "Water Tank Cleaning",
    slug: "water-tank-cleaning",
    icon: "Droplets",
    count: 23,
    color: "from-blue-400 to-cyan-500",
    price: 1200,
    image:
      "https://images.unsplash.com/photo-1581244277943-fe4a9c777189?auto=format&fit=crop&w=800&q=80",
    category: "CLEANING & HYGIENE",
    badge: "HYGIENE FIRST",
    description:
      "6-stage mechanical de-sludging, high-pressure washing, vacuuming, and UV antibacterial treatment for tanks.",
    rating: 4.9,
    reviews: 195,
    features: ["6-stage scientific clean", "UV sterilization", "Before/after video"],
  },
  {
    name: "Car Washing",
    slug: "car-washing",
    icon: "Car",
    count: 54,
    color: "from-sky-400 to-blue-500",
    price: 300,
    image:
      "https://images.unsplash.com/photo-1520340356584-f9917d1eea6f?auto=format&fit=crop&w=800&q=80",
    category: "SPECIALIZED HELP",
    badge: "DOORSTEP",
    description:
      "Waterless foam wash, interior vacuuming, dashboard polish, and windshield conditioning at your parking spot.",
    rating: 4.8,
    reviews: 380,
    features: ["Doorstep washing", "Foam jet & vacuum", "Microfiber finish"],
  },
  {
    name: "Housekeeping",
    slug: "housekeeping",
    icon: "Home",
    count: 48,
    color: "from-emerald-400 to-teal-500",
    price: 500,
    image:
      "https://images.unsplash.com/photo-1527515637462-cff94eecc1ac?auto=format&fit=crop&w=800&q=80",
    category: "DAILY HOME CARE",
    badge: "DAILY ESSENTIAL",
    description:
      "Reliable daily housekeeping for sweeping, mopping, utensil washing, bed making, and waste disposal.",
    rating: 4.85,
    reviews: 260,
    features: ["Trained housekeepers", "Police verified", "Flexible timings"],
  },
  {
    name: "Laundry & Ironing",
    slug: "laundry-ironing",
    icon: "Shirt",
    count: 44,
    color: "from-indigo-400 to-blue-500",
    price: 250,
    image:
      "https://images.unsplash.com/photo-1517677208171-0bc6725a3e60?auto=format&fit=crop&w=800&q=80",
    category: "DAILY HOME CARE",
    badge: "CRISP & FRESH",
    description:
      "Doorstep pickup and return of neatly steam-pressed, folded, and stain-treated clothes within 24 hours.",
    rating: 4.8,
    reviews: 220,
    features: ["Steam press finish", "Antiseptic wash", "24-hr turnaround"],
  },
  {
    name: "Plant Maintenance",
    slug: "plant-maintenance",
    icon: "Trees",
    count: 26,
    color: "from-green-400 to-emerald-500",
    price: 300,
    image:
      "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=800&q=80",
    category: "SPECIALIZED HELP",
    badge: "GREEN THUMB",
    description:
      "Expert balcony and garden care — pruning, re-potting, organic fertilization, and seasonal pest management.",
    rating: 4.9,
    reviews: 175,
    features: ["Organic fertilizers", "Pruning & trimming", "Soil nutrition check"],
  },
  {
    name: "Home Organizing Service",
    slug: "home-organizing",
    icon: "Boxes",
    count: 20,
    color: "from-fuchsia-400 to-pink-500",
    price: 600,
    image:
      "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=800&q=80",
    category: "DAILY HOME CARE",
    badge: "DECLUTTER",
    description:
      "Professional decluttering, wardrobe sorting, pantry labeling, and storage optimization for tranquil spaces.",
    rating: 4.95,
    reviews: 140,
    features: ["KonMari inspired", "Smart labeling", "Space optimization"],
  },
];
