import beeLogo from "@/assets/bee-logo.png";
import { Link } from "@tanstack/react-router";
import { ShieldCheck, Phone, Mail, MapPin } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="border-t-2 border-black bg-[#EAE825] px-4 py-16 text-black sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-5">
          {/* Brand & Mission */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2.5">
              <img src={beeLogo} alt="Near Bee" width={36} height={36} />
              <span className="font-headline text-2xl font-black tracking-tight text-black">
                NEAR <span className="font-hairline font-light">BEE</span>
              </span>
            </div>
            <p className="mt-4 max-w-sm text-sm font-normal text-black/80 leading-relaxed">
              India's trusted marketplace for verified local home services. No broker, zero
              commission, direct deal with police-verified specialists.
            </p>
            <div className="mt-6 flex flex-col gap-2 text-xs font-semibold text-black/80">
              <div className="flex items-center gap-2">
                <ShieldCheck size={16} className="text-black" />
                <span>100% Background & Police Verified Fleet</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone size={15} className="text-black" />
                <span>Helpline: +91 (800) 555-NEAR (8 AM - 9 PM)</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail size={15} className="text-black" />
                <span>Support: help@nearbee.in</span>
              </div>
            </div>
          </div>

          {/* Popular Services Directory */}
          <div>
            <h4 className="font-tagline text-xs font-black tracking-[0.2em] text-black uppercase">
              SERVICES
            </h4>
            <ul className="mt-4 space-y-2 text-xs font-semibold text-black/75">
              <li>
                <a href="#services" className="hover:text-black hover:underline">
                  House Deep Cleaning
                </a>
              </li>
              <li>
                <a href="#services" className="hover:text-black hover:underline">
                  Cook & Home Chef
                </a>
              </li>
              <li>
                <a href="#services" className="hover:text-black hover:underline">
                  Pest & Termite Control
                </a>
              </li>
              <li>
                <a href="#services" className="hover:text-black hover:underline">
                  Pet Care & Dog Walking
                </a>
              </li>
              <li>
                <a href="#services" className="hover:text-black hover:underline">
                  Movers & Packers
                </a>
              </li>
              <li>
                <a href="#services" className="hover:text-black hover:underline">
                  Water Tank Cleaning
                </a>
              </li>
              <li>
                <a href="#services" className="hover:text-black hover:underline">
                  Doorstep Car Washing
                </a>
              </li>
            </ul>
          </div>

          {/* Top Cities Served */}
          <div>
            <h4 className="font-tagline text-xs font-black tracking-[0.2em] text-black uppercase">
              CITIES SERVED
            </h4>
            <ul className="mt-4 space-y-2 text-xs font-semibold text-black/75">
              <li className="flex items-center gap-1.5">
                <MapPin size={12} /> Hyderabad (150+ Areas)
              </li>
              <li className="flex items-center gap-1.5">
                <MapPin size={12} /> Bangalore (180+ Areas)
              </li>
              <li className="flex items-center gap-1.5">
                <MapPin size={12} /> Chennai (Launching)
              </li>
              <li className="flex items-center gap-1.5">
                <MapPin size={12} /> Mumbai (Launching)
              </li>
              <li className="flex items-center gap-1.5">
                <MapPin size={12} /> Pune (Launching)
              </li>
              <li className="flex items-center gap-1.5">
                <MapPin size={12} /> Delhi NCR (Launching)
              </li>
            </ul>
          </div>

          {/* For Pros & Account */}
          <div>
            <h4 className="font-tagline text-xs font-black tracking-[0.2em] text-black uppercase">
              JOIN & ACCOUNT
            </h4>
            <ul className="mt-4 space-y-2 text-xs font-semibold text-black/75">
              <li>
                <Link
                  to="/auth/provider-signup"
                  className="hover:text-black hover:underline font-bold text-black"
                >
                  Register as Pro (Free)
                </Link>
              </li>
              <li>
                <Link to="/auth/provider-signin" className="hover:text-black hover:underline">
                  Provider Portal
                </Link>
              </li>
              <li>
                <Link to="/auth/user-signin" className="hover:text-black hover:underline">
                  Customer Sign In
                </Link>
              </li>
              <li>
                <Link to="/auth/user-signup" className="hover:text-black hover:underline">
                  Create Account
                </Link>
              </li>
              <li>
                <Link to="/auth/admin-signin" className="hover:text-black hover:underline">
                  Admin Login
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Disclaimer */}
        <div className="mt-12 flex flex-col sm:flex-row items-center justify-between border-t border-black/20 pt-6 text-[11px] font-tagline tracking-wider text-black/70 gap-4">
          <p>
            © {new Date().getFullYear()} NEAR BEE TECHNOLOGIES PVT. LTD. ALL RIGHTS RESERVED. 🐝
          </p>
          <div className="flex items-center gap-6">
            <span className="hover:underline cursor-pointer">PRIVACY POLICY</span>
            <span className="hover:underline cursor-pointer">TERMS OF SERVICE</span>
            <span className="hover:underline cursor-pointer">SAFETY STANDARDS</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
