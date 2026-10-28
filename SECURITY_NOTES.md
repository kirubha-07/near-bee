# Near-Bee Security Audit & Vulnerability Notes

This document catalogues security risks, exposed credentials, hardcoded keys, and destructive database operations discovered during the security review of the Near-Bee codebase. Note that the old migrations were excluded from this repo because they contained demo credentials and DELETE statements, and that `supabase/setup.sql` replaces them for setting up the clean database schema and RLS policies.

---

## 1. Credentials Exposed in Git History

- **Exposed File**: [`.env`](file:///c:/Users/Kirubhakaran/Downloads/New%20folder/.env)
- **Commit**: `2f8ccc9` ("Initial commit: Near-Bee application setup" in the original project)
- **Exposed Keys**:
  - `SUPABASE_PROJECT_ID`: Exposed in the original project repository history.
  - `SUPABASE_URL`: Exposed in the original project repository history.
  - `SUPABASE_PUBLISHABLE_KEY`: JWT Anon key valid until year 2036.
- **Remediation**:
  1. Rotate the Supabase Anon/Publishable Key and database password immediately in the Supabase Dashboard.
  2. [`.gitignore`](file:///c:/Users/Kirubhakaran/Downloads/New%20folder/.gitignore) has been updated to ignore `.env` and `.env.*`.
  3. Untrack `.env` from local repository index: `git rm --cached .env`.

---

## 2. Hardcoded Credentials in Legacy Database Migrations

The legacy remote migrations from the original project contained hardcoded plaintext user accounts and precomputed bcrypt password hashes (`crypt('123456', gen_salt('bf'))`):

1. **Legacy Migration (Admin User)**:
   - Hardcoded Admin Email: `abinaya@nearbee.in`
   - Hardcoded Password: `123456`
   - Role Assigned: `admin`

2. **Legacy Migration (Demo Users)**:
   - Hardcoded Demo User: `user@demo.in` (password `123456`)
   - Hardcoded Demo Provider: `provider@demo.in` (password `123456`, pre-approved)

**Remediation**:
- The old migrations were excluded from this repository because they contained demo credentials and destructive statements.
- `supabase/setup.sql` replaces all legacy migrations with clean schema definitions, indexes, and hardened RLS policies.
- For live environments, update passwords for any existing accounts in `auth.users` via Supabase Dashboard.
- Future seeds must use environment-specific seed fixtures (`supabase/seed.sql`) rather than production DDL migration files.

---

## 3. Destructive DELETE Operations in Legacy Migrations

- **Legacy Statements**:
  ```sql
  UPDATE public.providers SET service_category_id = NULL;
  DELETE FROM public.bookings WHERE service_category_id IS NOT NULL;
  DELETE FROM public.service_categories;
  ```
- **Impact**: When applied to an environment with active users, these legacy statements wiped historical booking records and service categories.
- **Remediation**: These legacy migration files have been excluded from this repository and replaced by [`supabase/setup.sql`](file:///c:/Users/Kirubhakaran/Downloads/New%20folder/supabase/setup.sql), which manages schema definitions idempotently without destructive data loss.

---

## 4. Remediated Frontend & API Issues

- **Admin Login Alias & Fake Secret Key**:
  - Removed silent `abinaya@123` alias to `abinaya@nearbee.in` and removed the unvalidated `Admin Secret Key` field from [`src/routes/auth.admin-signin.tsx`](file:///c:/Users/Kirubhakaran/Downloads/New%20folder/src/routes/auth.admin-signin.tsx).
- **Removal of Third-Party AI Gateway**:
  - Removed deprecated third-party AI gateway integrations, eliminating third-party API key exposure and ensuring authentication flows directly through Supabase Auth.
