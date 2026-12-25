/*
# Owner role, user management and admin panel functions

1. Modified Tables
- `profiles`: new column `is_disabled` (boolean, default false) — allows the owner to disable a user account.

2. New Functions (all SECURITY DEFINER, fixed search_path, callable only by authenticated role)
- `is_owner()` — returns true if the current user's profile has role='owner'. Used by other admin functions.
- `admin_list_users()` — owner-only list of all users with email, role, disabled flag, and counts of their studies and geo objects.
- `admin_set_user_disabled(target uuid, disabled boolean)` — owner-only; enables/disables a user account. The owner cannot disable themselves.
- `admin_platform_stats()` — owner-only counts of users, studies, companies, geo objects, leads, demo studies.
- `admin_list_leads()` — owner-only list of contact-form submissions.
- `handle_new_user_role()` + trigger on auth.users — when a new user registers with the owner email (anahmetzanov5@gmail.com), their profile is automatically created with role='owner'. No public path can obtain the owner role.

3. Security
- RLS stays as before on all tables. Admin functions verify `is_owner()` internally and return nothing otherwise.
- EXECUTE on admin functions revoked from PUBLIC and anon, granted to authenticated only.
- Existing users with the owner email get role='owner' assigned server-side by this migration.
*/

ALTER TABLE profiles ADD COLUMN IF NOT EXISTS is_disabled boolean NOT NULL DEFAULT false;

-- Assign owner role to the specified email if the account already exists
UPDATE profiles SET role = 'owner'
WHERE id IN (SELECT id FROM auth.users WHERE lower(email) = 'anahmetzanov5@gmail.com');

-- Auto-assign owner role on registration for the owner email
CREATE OR REPLACE FUNCTION public.handle_new_user_role()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF lower(new.email) = 'anahmetzanov5@gmail.com' THEN
    INSERT INTO public.profiles (id, display_name, role)
    VALUES (new.id, new.email, 'owner')
    ON CONFLICT (id) DO UPDATE SET role = 'owner';
  END IF;
  RETURN new;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user_role();

CREATE OR REPLACE FUNCTION public.is_owner()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'owner'
  );
$$;

CREATE OR REPLACE FUNCTION public.admin_list_users()
RETURNS TABLE (
  id uuid,
  email text,
  display_name text,
  role text,
  is_disabled boolean,
  created_at timestamptz,
  studies_count bigint,
  geo_count bigint
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
STABLE
AS $$
  SELECT p.id, u.email, p.display_name, p.role, p.is_disabled, u.created_at,
    (SELECT count(*) FROM public.studies s WHERE s.user_id = p.id),
    (SELECT count(*) FROM public.geo_objects g WHERE g.user_id = p.id)
  FROM public.profiles p
  JOIN auth.users u ON u.id = p.id
  WHERE public.is_owner()
  ORDER BY u.created_at DESC;
$$;

CREATE OR REPLACE FUNCTION public.admin_set_user_disabled(target uuid, disabled boolean)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NOT public.is_owner() THEN
    RAISE EXCEPTION 'forbidden';
  END IF;
  IF target = auth.uid() THEN
    RAISE EXCEPTION 'cannot disable yourself';
  END IF;
  UPDATE public.profiles SET is_disabled = disabled WHERE id = target;
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_platform_stats()
RETURNS TABLE (
  users_count bigint,
  studies_count bigint,
  companies_count bigint,
  geo_objects_count bigint,
  leads_count bigint,
  demo_studies_count bigint
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
STABLE
AS $$
  SELECT
    (SELECT count(*) FROM public.profiles),
    (SELECT count(*) FROM public.studies),
    (SELECT count(*) FROM public.study_companies),
    (SELECT count(*) FROM public.geo_objects),
    (SELECT count(*) FROM public.leads),
    (SELECT count(*) FROM public.demo_studies)
  WHERE public.is_owner();
$$;

CREATE OR REPLACE FUNCTION public.admin_list_leads()
RETURNS TABLE (
  id uuid,
  name text,
  email text,
  company text,
  topic text,
  message text,
  created_at timestamptz
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
STABLE
AS $$
  SELECT l.id, l.name, l.email, l.company, l.topic, l.message, l.created_at
  FROM public.leads l
  WHERE public.is_owner()
  ORDER BY l.created_at DESC;
$$;

REVOKE EXECUTE ON FUNCTION public.is_owner() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.admin_list_users() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.admin_set_user_disabled(uuid, boolean) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.admin_platform_stats() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.admin_list_leads() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_owner() TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_list_users() TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_set_user_disabled(uuid, boolean) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_platform_stats() TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_list_leads() TO authenticated;
