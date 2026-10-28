-- ==============================================================================
-- Near-Bee: Complete Setup Schema for Fresh Supabase Projects
--
-- This script provisions the complete database environment for Near-Bee:
-- 1. Schemas, extensions, and custom ENUM types
-- 2. Helper functions and role verification
-- 3. Core application tables (profiles, roles, categories, providers, bookings,
--    invoices, reviews, complaints, gallery)
-- 4. Automated auth triggers (on_auth_user_created)
-- 5. Row-Level Security (RLS) policies for user, provider, and admin access
-- 6. Storage buckets (avatars, id-proofs, gallery) and storage access policies
-- 7. Seed data for all 30 service categories and base prices
--
-- Excluded: Demo users/passwords and DELETE statements.
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. EXTENSIONS & SCHEMAS
-- ------------------------------------------------------------------------------
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE SCHEMA IF NOT EXISTS private;
GRANT USAGE ON SCHEMA private TO authenticated, service_role;

-- ------------------------------------------------------------------------------
-- 2. ENUM TYPES
-- ------------------------------------------------------------------------------
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'app_role') THEN
    CREATE TYPE public.app_role AS ENUM ('user', 'provider', 'admin');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'provider_status') THEN
    CREATE TYPE public.provider_status AS ENUM ('pending', 'approved', 'rejected', 'suspended');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'booking_status') THEN
    CREATE TYPE public.booking_status AS ENUM ('pending', 'accepted', 'on_the_way', 'in_progress', 'completed', 'cancelled');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'invoice_status') THEN
    CREATE TYPE public.invoice_status AS ENUM ('draft', 'sent', 'paid');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'complaint_status') THEN
    CREATE TYPE public.complaint_status AS ENUM ('open', 'in_review', 'resolved', 'closed');
  END IF;
END $$;

-- ------------------------------------------------------------------------------
-- 3. HELPER FUNCTIONS & ROLE CHECKING
-- ------------------------------------------------------------------------------
-- Timestamp auto-updater
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Role checker in private schema (prevents recursive RLS evaluation)
CREATE OR REPLACE FUNCTION private.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  );
$$;

GRANT EXECUTE ON FUNCTION private.has_role(UUID, public.app_role) TO authenticated, service_role;

-- Public compatibility role checker
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT private.has_role(_user_id, _role);
$$;

REVOKE EXECUTE ON FUNCTION public.has_role(UUID, public.app_role) FROM anon;
GRANT EXECUTE ON FUNCTION public.has_role(UUID, public.app_role) TO authenticated, service_role;

-- ------------------------------------------------------------------------------
-- 4. APPLICATION TABLES
-- ------------------------------------------------------------------------------

-- PROFILES
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  phone TEXT,
  email TEXT,
  area TEXT,
  address TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP TRIGGER IF EXISTS profiles_updated_at ON public.profiles;
CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- USER ROLES
CREATE TABLE IF NOT EXISTS public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- SERVICE CATEGORIES
CREATE TABLE IF NOT EXISTS public.service_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  icon TEXT,
  description TEXT,
  color TEXT,
  display_order INT NOT NULL DEFAULT 0,
  base_price NUMERIC NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.service_categories TO anon, authenticated;
GRANT ALL ON public.service_categories TO service_role;
ALTER TABLE public.service_categories ENABLE ROW LEVEL SECURITY;

-- PROVIDERS
CREATE TABLE IF NOT EXISTS public.providers (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  age INT,
  service_category_id UUID REFERENCES public.service_categories(id),
  experience_years INT,
  id_proof_url TEXT,
  bio TEXT,
  status public.provider_status NOT NULL DEFAULT 'pending',
  available BOOLEAN NOT NULL DEFAULT false,
  rating NUMERIC(3,2) NOT NULL DEFAULT 0,
  total_jobs INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.providers TO authenticated;
GRANT SELECT ON public.providers TO anon;
GRANT ALL ON public.providers TO service_role;
ALTER TABLE public.providers ENABLE ROW LEVEL SECURITY;

DROP TRIGGER IF EXISTS providers_updated_at ON public.providers;
CREATE TRIGGER providers_updated_at
  BEFORE UPDATE ON public.providers
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- BOOKINGS
CREATE TABLE IF NOT EXISTS public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  provider_id UUID REFERENCES auth.users(id),
  service_category_id UUID REFERENCES public.service_categories(id),
  area TEXT,
  address TEXT NOT NULL,
  notes TEXT,
  status public.booking_status NOT NULL DEFAULT 'pending',
  scheduled_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.bookings TO authenticated;
GRANT ALL ON public.bookings TO service_role;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

DROP TRIGGER IF EXISTS bookings_updated_at ON public.bookings;
CREATE TRIGGER bookings_updated_at
  BEFORE UPDATE ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- INVOICES
CREATE TABLE IF NOT EXISTS public.invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  service_charge NUMERIC(10,2) NOT NULL DEFAULT 0,
  material_cost NUMERIC(10,2) NOT NULL DEFAULT 0,
  total NUMERIC(10,2) GENERATED ALWAYS AS (service_charge + material_cost) STORED,
  notes TEXT,
  status public.invoice_status NOT NULL DEFAULT 'sent',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.invoices TO authenticated;
GRANT ALL ON public.invoices TO service_role;
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;

-- REVIEWS
CREATE TABLE IF NOT EXISTS public.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID REFERENCES public.bookings(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  provider_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.reviews TO authenticated;
GRANT SELECT ON public.reviews TO anon;
GRANT ALL ON public.reviews TO service_role;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

-- COMPLAINTS
CREATE TABLE IF NOT EXISTS public.complaints (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  booking_id UUID REFERENCES public.bookings(id) ON DELETE SET NULL,
  subject TEXT NOT NULL,
  description TEXT NOT NULL,
  status public.complaint_status NOT NULL DEFAULT 'open',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.complaints TO authenticated;
GRANT ALL ON public.complaints TO service_role;
ALTER TABLE public.complaints ENABLE ROW LEVEL SECURITY;

DROP TRIGGER IF EXISTS complaints_updated_at ON public.complaints;
CREATE TRIGGER complaints_updated_at
  BEFORE UPDATE ON public.complaints
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- PROVIDER GALLERY
CREATE TABLE IF NOT EXISTS public.provider_gallery (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  caption TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, DELETE ON public.provider_gallery TO authenticated;
GRANT SELECT ON public.provider_gallery TO anon;
GRANT ALL ON public.provider_gallery TO service_role;
ALTER TABLE public.provider_gallery ENABLE ROW LEVEL SECURITY;

-- ------------------------------------------------------------------------------
-- 5. AUTH USER SIGNUP TRIGGER
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- 1. Create user profile
  INSERT INTO public.profiles (id, full_name, email, phone, area, address)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', ''),
    NEW.email,
    NEW.raw_user_meta_data->>'phone',
    NEW.raw_user_meta_data->>'area',
    NEW.raw_user_meta_data->>'address'
  )
  ON CONFLICT (id) DO UPDATE SET
    full_name = EXCLUDED.full_name,
    email = EXCLUDED.email,
    phone = COALESCE(EXCLUDED.phone, profiles.phone),
    area = COALESCE(EXCLUDED.area, profiles.area),
    address = COALESCE(EXCLUDED.address, profiles.address);

  -- 2. Assign role: ONLY allow 'provider' from client signup metadata;
  --    strictly fallback to 'user' for any other value (including 'admin')
  --    to prevent privilege escalation.
  INSERT INTO public.user_roles (user_id, role)
  VALUES (
    NEW.id,
    CASE
      WHEN NEW.raw_user_meta_data->>'role' = 'provider' THEN 'provider'::public.app_role
      ELSE 'user'::public.app_role
    END
  )
  ON CONFLICT (user_id, role) DO NOTHING;

  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ------------------------------------------------------------------------------
-- 6. ROW LEVEL SECURITY (RLS) POLICIES
-- ------------------------------------------------------------------------------

-- Profiles Policies
DROP POLICY IF EXISTS "Profiles viewable by everyone authenticated" ON public.profiles;
CREATE POLICY "Profiles viewable by everyone authenticated"
  ON public.profiles FOR SELECT TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Users update own profile" ON public.profiles;
CREATE POLICY "Users update own profile"
  ON public.profiles FOR UPDATE TO authenticated
  USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users insert own profile" ON public.profiles;
CREATE POLICY "Users insert own profile"
  ON public.profiles FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = id);

-- User Roles Policies
DROP POLICY IF EXISTS "Users view own roles" ON public.user_roles;
CREATE POLICY "Users view own roles"
  ON public.user_roles FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins view all roles" ON public.user_roles;
CREATE POLICY "Admins view all roles"
  ON public.user_roles FOR SELECT TO authenticated
  USING (private.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Admins manage roles" ON public.user_roles;
CREATE POLICY "Admins manage roles"
  ON public.user_roles FOR ALL TO authenticated
  USING (private.has_role(auth.uid(), 'admin'))
  WITH CHECK (private.has_role(auth.uid(), 'admin'));

-- Service Categories Policies
DROP POLICY IF EXISTS "Services public read" ON public.service_categories;
CREATE POLICY "Services public read"
  ON public.service_categories FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admins manage services" ON public.service_categories;
CREATE POLICY "Admins manage services"
  ON public.service_categories FOR ALL TO authenticated
  USING (private.has_role(auth.uid(), 'admin'))
  WITH CHECK (private.has_role(auth.uid(), 'admin'));

-- Providers Policies
DROP POLICY IF EXISTS "Approved providers public read" ON public.providers;
CREATE POLICY "Approved providers public read"
  ON public.providers FOR SELECT TO anon, authenticated
  USING (status = 'approved' OR auth.uid() = id OR private.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Provider insert own" ON public.providers;
CREATE POLICY "Provider insert own"
  ON public.providers FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Provider update own" ON public.providers;
CREATE POLICY "Provider update own"
  ON public.providers FOR UPDATE TO authenticated
  USING (auth.uid() = id);

DROP POLICY IF EXISTS "Admins update providers" ON public.providers;
CREATE POLICY "Admins update providers"
  ON public.providers FOR UPDATE TO authenticated
  USING (private.has_role(auth.uid(), 'admin'));

-- Bookings Policies
DROP POLICY IF EXISTS "Users view own bookings" ON public.bookings;
CREATE POLICY "Users view own bookings"
  ON public.bookings FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR auth.uid() = provider_id OR private.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Users create bookings" ON public.bookings;
CREATE POLICY "Users create bookings"
  ON public.bookings FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users update own bookings" ON public.bookings;
CREATE POLICY "Users update own bookings"
  ON public.bookings FOR UPDATE TO authenticated
  USING (auth.uid() = user_id OR auth.uid() = provider_id OR private.has_role(auth.uid(), 'admin'));

-- Invoices Policies
DROP POLICY IF EXISTS "Invoices visible to booking parties" ON public.invoices;
CREATE POLICY "Invoices visible to booking parties"
  ON public.invoices FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE b.id = invoices.booking_id
        AND (b.user_id = auth.uid() OR b.provider_id = auth.uid())
    )
    OR private.has_role(auth.uid(), 'admin')
  );

DROP POLICY IF EXISTS "Providers create invoices" ON public.invoices;
CREATE POLICY "Providers create invoices"
  ON public.invoices FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE b.id = booking_id
        AND b.provider_id = auth.uid()
    )
  );

-- Reviews Policies
DROP POLICY IF EXISTS "Reviews public read" ON public.reviews;
CREATE POLICY "Reviews public read"
  ON public.reviews FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Users create own reviews" ON public.reviews;
CREATE POLICY "Users create own reviews"
  ON public.reviews FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Complaints Policies
DROP POLICY IF EXISTS "Users view own complaints" ON public.complaints;
CREATE POLICY "Users view own complaints"
  ON public.complaints FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR private.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Users create complaints" ON public.complaints;
CREATE POLICY "Users create complaints"
  ON public.complaints FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins update complaints" ON public.complaints;
CREATE POLICY "Admins update complaints"
  ON public.complaints FOR UPDATE TO authenticated
  USING (private.has_role(auth.uid(), 'admin'));

-- Gallery Policies
DROP POLICY IF EXISTS "Gallery public read" ON public.provider_gallery;
CREATE POLICY "Gallery public read"
  ON public.provider_gallery FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Provider manage own gallery" ON public.provider_gallery;
CREATE POLICY "Provider manage own gallery"
  ON public.provider_gallery FOR ALL TO authenticated
  USING (auth.uid() = provider_id)
  WITH CHECK (auth.uid() = provider_id);

-- ------------------------------------------------------------------------------
-- 7. STORAGE BUCKETS & STORAGE POLICIES
-- ------------------------------------------------------------------------------
-- Create default storage buckets
INSERT INTO storage.buckets (id, name, public) VALUES
  ('avatars', 'avatars', true),
  ('id-proofs', 'id-proofs', false),
  ('gallery', 'gallery', true)
ON CONFLICT (id) DO UPDATE SET public = EXCLUDED.public;

-- Avatars Bucket Policies
DROP POLICY IF EXISTS "Avatar public read" ON storage.objects;
CREATE POLICY "Avatar public read"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'avatars');

DROP POLICY IF EXISTS "Avatar user upload" ON storage.objects;
CREATE POLICY "Avatar user upload"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);

DROP POLICY IF EXISTS "Avatar user update" ON storage.objects;
CREATE POLICY "Avatar user update"
  ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);

-- ID Proofs Bucket Policies (Private, applicant and admin only)
DROP POLICY IF EXISTS "ID proof owner read" ON storage.objects;
CREATE POLICY "ID proof owner read"
  ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id = 'id-proofs'
    AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR private.has_role(auth.uid(), 'admin')
    )
  );

DROP POLICY IF EXISTS "ID proof upload own" ON storage.objects;
CREATE POLICY "ID proof upload own"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'id-proofs' AND (storage.foldername(name))[1] = auth.uid()::text);

-- Gallery Bucket Policies
DROP POLICY IF EXISTS "Gallery public read" ON storage.objects;
CREATE POLICY "Gallery public read"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'gallery');

DROP POLICY IF EXISTS "Gallery owner upload" ON storage.objects;
CREATE POLICY "Gallery owner upload"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'gallery' AND (storage.foldername(name))[1] = auth.uid()::text);

DROP POLICY IF EXISTS "Gallery owner delete" ON storage.objects;
CREATE POLICY "Gallery owner delete"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'gallery' AND (storage.foldername(name))[1] = auth.uid()::text);

-- ------------------------------------------------------------------------------
-- 8. SEED DATA: CANONICAL SERVICE CATEGORIES
-- ------------------------------------------------------------------------------
INSERT INTO public.service_categories (name, slug, icon, color, display_order, base_price, description)
VALUES
  ('Gardening', 'gardening', 'Trees', 'from-green-400 to-emerald-500', 1, 300, 'Lawn care, planting & maintenance'),
  ('Babysitting', 'babysitting', 'Baby', 'from-pink-400 to-rose-500', 2, 400, 'Trusted child minding'),
  ('Pet Care', 'pet-care', 'PawPrint', 'from-amber-400 to-orange-500', 3, 350, 'Feeding, grooming & company'),
  ('Pest Control', 'pest-control', 'Bug', 'from-red-400 to-rose-600', 4, 800, 'Cockroach, termite & rodent'),
  ('Car Washing', 'car-washing', 'Car', 'from-sky-400 to-blue-500', 5, 300, 'Exterior & interior cleaning'),
  ('Movers & Packers', 'movers-packers', 'Truck', 'from-violet-400 to-purple-500', 6, 1500, 'Home & office relocation'),
  ('House Cleaning', 'house-cleaning', 'Sparkles', 'from-yellow-300 to-amber-400', 7, 500, 'Standard home cleaning'),
  ('Cook Service', 'cook-service', 'ChefHat', 'from-orange-400 to-red-500', 8, 400, 'Daily meals at home'),
  ('Elder Care', 'elder-care', 'HeartHandshake', 'from-teal-400 to-cyan-500', 9, 600, 'Senior companionship & help'),
  ('Driver Service', 'driver-service', 'CarTaxiFront', 'from-slate-400 to-zinc-500', 10, 500, 'Hourly or daily driver'),
  ('Laundry Service', 'laundry-service', 'Shirt', 'from-indigo-400 to-blue-500', 11, 250, 'Wash, dry & fold'),
  ('Grocery Assistant', 'grocery-assistant', 'ShoppingCart', 'from-lime-400 to-green-500', 12, 200, 'Shopping & delivery help'),
  ('Personal Trainer', 'personal-trainer', 'Dumbbell', 'from-red-500 to-orange-500', 13, 700, 'Home fitness sessions'),
  ('Yoga Instructor', 'yoga-instructor', 'Activity', 'from-purple-400 to-pink-500', 14, 600, 'Personal yoga at home'),
  ('Home Tutor', 'home-tutor', 'BookOpen', 'from-blue-400 to-indigo-500', 15, 500, 'Academic tutoring'),
  ('Beautician', 'beautician', 'Scissors', 'from-pink-400 to-fuchsia-500', 16, 500, 'Beauty services at home'),
  ('Salon at Home', 'salon-at-home', 'Brush', 'from-fuchsia-400 to-pink-500', 17, 600, 'Hair, nails & makeup'),
  ('Event Helper', 'event-helper', 'PartyPopper', 'from-yellow-400 to-orange-500', 18, 800, 'On-site event support'),
  ('Catering Assistant', 'catering-assistant', 'UtensilsCrossed', 'from-orange-300 to-red-400', 19, 900, 'Party food prep & serve'),
  ('Housekeeper', 'housekeeper', 'Home', 'from-emerald-400 to-teal-500', 20, 500, 'Daily housekeeping'),
  ('Patient Care Assistant', 'patient-care', 'Stethoscope', 'from-cyan-400 to-sky-500', 21, 700, 'In-home patient support'),
  ('Dog Walking', 'dog-walking', 'Dog', 'from-amber-300 to-orange-400', 22, 250, 'Daily dog walks'),
  ('Birthday Party Helper', 'birthday-helper', 'Cake', 'from-pink-300 to-rose-400', 23, 800, 'Kids party assistance'),
  ('Photographer', 'photographer', 'Camera', 'from-zinc-400 to-slate-500', 24, 2000, 'Events & portraits'),
  ('Videographer', 'videographer', 'Video', 'from-slate-500 to-gray-600', 25, 2500, 'Event videography'),
  ('Tailoring', 'tailoring', 'Scissors', 'from-rose-400 to-pink-500', 26, 300, 'Stitching & alterations'),
  ('Shopping Assistant', 'shopping-assistant', 'ShoppingBag', 'from-violet-400 to-fuchsia-500', 27, 300, 'Personal shopper'),
  ('Water Tank Cleaning', 'water-tank-cleaning', 'Droplets', 'from-blue-400 to-cyan-500', 28, 1200, 'Overhead & sump tank cleaning'),
  ('Window Cleaning', 'window-cleaning', 'Square', 'from-sky-300 to-blue-400', 29, 400, 'Streak-free window cleaning'),
  ('Home Care Assistant', 'home-care', 'HeartHandshake', 'from-teal-300 to-emerald-400', 30, 650, 'All-round home support')
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  icon = EXCLUDED.icon,
  color = EXCLUDED.color,
  display_order = EXCLUDED.display_order,
  base_price = EXCLUDED.base_price,
  description = EXCLUDED.description;
