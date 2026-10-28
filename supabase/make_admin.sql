-- ==============================================================================
-- Near-Bee: Grant Admin Role to an Existing User
--
-- Instructions:
-- 1. Sign up the user first (via the Near-Bee web app or in the Supabase Auth
--    Dashboard under Authentication -> Users).
-- 2. Replace 'YOUR_EMAIL_HERE' below with the user's exact registered email.
-- 3. Run this script in the Supabase SQL Editor.
--
-- How it works:
-- - Near-Bee uses the `public.user_roles` table to manage authorization.
-- - Front-end navigation (`useRole`), the admin sign-in gate (`/auth/admin-signin`),
--   and all PostgreSQL RLS policies check `public.user_roles` (and `private.has_role`)
--   for the 'admin' role.
-- ==============================================================================

DO $$
DECLARE
  target_email TEXT := 'YOUR_EMAIL_HERE';
  target_user_id UUID;
BEGIN
  -- 1. Retrieve the user ID from auth.users
  SELECT id INTO target_user_id
  FROM auth.users
  WHERE email = LOWER(TRIM(target_email));

  IF target_user_id IS NULL THEN
    RAISE EXCEPTION 'User "%" not found in auth.users. Please sign up or create the user first in Supabase Auth.', target_email;
  END IF;

  -- 2. Assign the admin role in user_roles
  INSERT INTO public.user_roles (user_id, role)
  VALUES (target_user_id, 'admin'::public.app_role)
  ON CONFLICT (user_id, role) DO NOTHING;

  -- 3. Sync user metadata for display consistency
  UPDATE auth.users
  SET raw_user_meta_data = COALESCE(raw_user_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
  WHERE id = target_user_id;

  RAISE NOTICE 'Success! User % (ID: %) is now an administrator.', target_email, target_user_id;
END $$;
