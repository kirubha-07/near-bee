import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import beeLogo from "@/assets/bee-logo.png";
import { Menu, X, Search, User, ShieldCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 15);
    window.addEventListener("scroll", onScroll);
    supabase.auth.getSession().then(({ data }) => setSignedIn(!!data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSignedIn(!!s));
    return () => {
      window.removeEventListener("scroll", onScroll);
      sub.subscription.unsubscribe();
    };
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-200 ${
        scrolled
          ? "bg-[#EAE825]/95 backdrop-blur-md border-b-2 border-black"
          : "bg-[#EAE825] border-b border-black/15"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Left: Brand & Nav Links */}
        <div className="flex items-center gap-8 lg:gap-12">
          <Link to="/" className="group flex items-center gap-2.5">
            <img
              src={beeLogo}
              alt="Near Bee"
              width={34}
              height={34}
              className="transition-transform group-hover:rotate-12"
            />
            <span className="font-display text-xl font-black tracking-tight text-black sm:text-2xl">
              NEAR <span className="font-title-light font-light">BEE</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-6 lg:gap-8 md:flex">
            <a
              href="#services"
              className="font-tagline text-[11px] tracking-[0.2em] text-black/80 hover:text-black transition"
            >
              SERVICES
            </a>
            <a
              href="#how-it-works"
              className="font-tagline text-[11px] tracking-[0.2em] text-black/80 hover:text-black transition"
            >
              HOW IT WORKS
            </a>
            <a
              href="#why"
              className="font-tagline text-[11px] tracking-[0.2em] text-black/80 hover:text-black transition"
            >
              WHY US
            </a>
            <a
              href="#provider"
              className="font-tagline text-[11px] tracking-[0.2em] text-black/80 hover:text-black transition"
            >
              BECOME A PRO
            </a>
          </nav>
        </div>

        {/* Right: Actions, Icons & Auth */}
        <div className="flex items-center gap-3 sm:gap-4">
          <a
            href="#search-section"
            className="hidden sm:flex size-9 items-center justify-center rounded-full border border-black/30 text-black hover:bg-black hover:text-[#EAE825] transition"
            aria-label="Search"
          >
            <Search size={16} />
          </a>

          {signedIn ? (
            <Link to="/dashboard" className="editorial-pill-solid !py-2 !px-5 text-xs">
              <User size={14} />
              DASHBOARD
            </Link>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Link
                to="/auth"
                className="font-tagline text-[11px] tracking-[0.18em] text-black hover:opacity-60 px-3 py-2 transition"
              >
                SIGN IN
              </Link>
              <Link to="/auth/user-signup" className="editorial-pill-solid !py-2 !px-4 text-[11px]">
                GET STARTED
              </Link>
            </div>
          )}

          {/* Mobile hamburger menu button */}
          <button
            onClick={() => setOpen(!open)}
            className="flex size-9 items-center justify-center rounded-full border-2 border-black text-black hover:bg-black hover:text-[#EAE825] transition md:hidden"
            aria-label="Menu"
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {open && (
        <div className="border-t-2 border-black bg-[#EAE825] px-6 py-6 md:hidden animate-fade-up">
          <nav className="flex flex-col gap-4">
            <a
              href="#services"
              onClick={() => setOpen(false)}
              className="font-tagline text-xs tracking-[0.2em] text-black hover:opacity-60"
            >
              SERVICES
            </a>
            <a
              href="#how-it-works"
              onClick={() => setOpen(false)}
              className="font-tagline text-xs tracking-[0.2em] text-black hover:opacity-60"
            >
              HOW IT WORKS
            </a>
            <a
              href="#why"
              onClick={() => setOpen(false)}
              className="font-tagline text-xs tracking-[0.2em] text-black hover:opacity-60"
            >
              WHY NEAR BEE
            </a>
            <a
              href="#provider"
              onClick={() => setOpen(false)}
              className="font-tagline text-xs tracking-[0.2em] text-black hover:opacity-60"
            >
              BECOME A PRO
            </a>

            <div className="pt-4 flex flex-col gap-2.5 border-t border-black/20">
              {signedIn ? (
                <Link
                  to="/dashboard"
                  onClick={() => setOpen(false)}
                  className="editorial-pill-solid text-center justify-center text-xs"
                >
                  DASHBOARD
                </Link>
              ) : (
                <>
                  <Link
                    to="/auth"
                    onClick={() => setOpen(false)}
                    className="editorial-pill-outline text-center justify-center text-xs"
                  >
                    SIGN IN
                  </Link>
                  <Link
                    to="/auth/user-signup"
                    onClick={() => setOpen(false)}
                    className="editorial-pill-solid text-center justify-center text-xs"
                  >
                    GET STARTED
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
