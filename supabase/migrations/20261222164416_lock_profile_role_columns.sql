/*
# Lock down profile role and disabled flag (column-level grants)

1. Problem being fixed
- Table-level UPDATE grant on `profiles` let any signed-in user change their own
  `role` (to 'owner') and `is_disabled` through the Data API, bypassing the
  intended admin model. The UPDATE policy itself is correct
  (auth.uid() = id); the write privilege was too broad.

2. Modified Tables
- `profiles`: write privileges are now column-restricted.
  - INSERT: only `id`, `display_name` (client-side profile bootstrap).
  - UPDATE: only `display_name`.
  - `role` and `is_disabled` can now ONLY be changed by the server
    (the trigger and SECURITY DEFINER admin functions run with elevated
    privileges and are not affected by grants).

3. Security changes
- REVOKE old table-level INSERT/UPDATE on `profiles` from anon/authenticated.
- GRANT INSERT (id, display_name) and UPDATE (display_name) to authenticated.
- No changes to RLS policies; ownership checks stay as before.
- service_role keeps full access (it bypasses RLS and needs no grant for
  inserts without defaults here, but SELECT grant is kept for admin flows).
*/

REVOKE INSERT, UPDATE ON TABLE public.profiles FROM anon, authenticated;

GRANT INSERT (id, display_name) ON TABLE public.profiles TO authenticated;
GRANT UPDATE (display_name) ON TABLE public.profiles TO authenticated;

GRANT SELECT ON TABLE public.profiles TO service_role;
