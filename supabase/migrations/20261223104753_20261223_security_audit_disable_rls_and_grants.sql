/*
# SECURITY AUDIT 2.0 — закрытие пробелов блокировки и прав

1. Что меняется (кратко)
- RLS-политики всех пользовательских таблиц теперь дополнительно требуют,
  чтобы учётная запись пользователя не была отключена (is_disabled = false).
  Это блокирует доступ по уже выданному JWT после отключения владельцем.
- Административные SQL-функции больше не доступны роли PUBLIC:
  EXECUTE отозван у PUBLIC/anon и выдан только authenticated.
  Проверка прав остаётся и внутри функций (is_owner).
- is_owner() возвращает false для отключённого владельца.
- Отозваны избыточные GRANT-права, для которых нет политик
  (принцип минимальных привилегий): DELETE на profiles, SELECT на leads,
  записи в demo_studies, anon-записи в studies/study_companies/geo_objects.

2. Затронутые таблицы
- studies, study_companies, geo_objects: политики SELECT/INSERT/UPDATE/DELETE
  пересозданы с проверкой «пользователь не отключён».
- profiles: UPDATE display_name также требует активного аккаунта.
  SELECT собственного профиля оставлен без проверки is_disabled —
  по нему клиент определяет статус блокировки для показа сообщения.

3. Функции (SECURITY DEFINER, SET search_path = '')
- is_owner(): добавлено условие NOT is_disabled.
- admin_* : EXECUTE только authenticated; внутренние проверки is_owner()
  сохранены (защита от вызова обычным пользователем).

4. Безопасность
- Политики idempotentны (DROP IF EXISTS + CREATE).
- Данные не удаляются и не изменяются; миграция меняет только права доступа.
- Отключённый пользователь теряет доступ к своим закрытым данным
  на уровне строк (RLS), даже если JWT ещё действителен.
  Вход и обновление сессии блокируются на уровне Supabase Auth
  (ban_duration через edge-функцию admin-set-user-disabled).
*/

-- ============================================================
-- 1. is_owner(): отключённый владелец не считается владельцем
-- ============================================================
CREATE OR REPLACE FUNCTION public.is_owner()
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO ''
AS $function$
SELECT EXISTS (
  SELECT 1 FROM public.profiles
  WHERE id = auth.uid() AND role = 'owner' AND NOT is_disabled
);
$function$;

-- ============================================================
-- 2. EXECUTE только для authenticated на админ-функции
-- ============================================================
REVOKE EXECUTE ON FUNCTION public.admin_list_leads() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.admin_list_users() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.admin_platform_stats() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.admin_set_user_disabled(uuid, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_list_leads() TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_list_users() TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_platform_stats() TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_set_user_disabled(uuid, boolean) TO authenticated;

-- ============================================================
-- 3. RLS с учётом is_disabled
-- ============================================================

-- ---------- studies ----------
DROP POLICY IF EXISTS "select own studies" ON public.studies;
CREATE POLICY "select own studies" ON public.studies FOR SELECT
TO authenticated
USING (
  auth.uid() = user_id
  AND NOT COALESCE((SELECT p.is_disabled FROM public.profiles p WHERE p.id = auth.uid()), false)
);

DROP POLICY IF EXISTS "insert own studies" ON public.studies;
CREATE POLICY "insert own studies" ON public.studies FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() = user_id
  AND NOT COALESCE((SELECT p.is_disabled FROM public.profiles p WHERE p.id = auth.uid()), false)
);

DROP POLICY IF EXISTS "update own studies" ON public.studies;
CREATE POLICY "update own studies" ON public.studies FOR UPDATE
TO authenticated
USING (
  auth.uid() = user_id
  AND NOT COALESCE((SELECT p.is_disabled FROM public.profiles p WHERE p.id = auth.uid()), false)
)
WITH CHECK (
  auth.uid() = user_id
  AND NOT COALESCE((SELECT p.is_disabled FROM public.profiles p WHERE p.id = auth.uid()), false)
);

DROP POLICY IF EXISTS "delete own studies" ON public.studies;
CREATE POLICY "delete own studies" ON public.studies FOR DELETE
TO authenticated
USING (
  auth.uid() = user_id
  AND NOT COALESCE((SELECT p.is_disabled FROM public.profiles p WHERE p.id = auth.uid()), false)
);

-- ---------- study_companies ----------
DROP POLICY IF EXISTS "select companies of own studies" ON public.study_companies;
CREATE POLICY "select companies of own studies" ON public.study_companies FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.studies s, public.profiles p
    WHERE s.id = study_companies.study_id AND s.user_id = auth.uid()
      AND p.id = auth.uid() AND NOT p.is_disabled
  )
);

DROP POLICY IF EXISTS "insert companies of own studies" ON public.study_companies;
CREATE POLICY "insert companies of own studies" ON public.study_companies FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.studies s, public.profiles p
    WHERE s.id = study_companies.study_id AND s.user_id = auth.uid()
      AND p.id = auth.uid() AND NOT p.is_disabled
  )
);

DROP POLICY IF EXISTS "update companies of own studies" ON public.study_companies;
CREATE POLICY "update companies of own studies" ON public.study_companies FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.studies s, public.profiles p
    WHERE s.id = study_companies.study_id AND s.user_id = auth.uid()
      AND p.id = auth.uid() AND NOT p.is_disabled
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.studies s, public.profiles p
    WHERE s.id = study_companies.study_id AND s.user_id = auth.uid()
      AND p.id = auth.uid() AND NOT p.is_disabled
  )
);

DROP POLICY IF EXISTS "delete companies of own studies" ON public.study_companies;
CREATE POLICY "delete companies of own studies" ON public.study_companies FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.studies s, public.profiles p
    WHERE s.id = study_companies.study_id AND s.user_id = auth.uid()
      AND p.id = auth.uid() AND NOT p.is_disabled
  )
);

-- ---------- geo_objects ----------
DROP POLICY IF EXISTS "select own or public geo objects" ON public.geo_objects;
CREATE POLICY "select own or public geo objects" ON public.geo_objects FOR SELECT
TO anon, authenticated
USING (
  visibility = 'public'
  OR (
    auth.uid() = user_id
    AND NOT COALESCE((SELECT p.is_disabled FROM public.profiles p WHERE p.id = auth.uid()), false)
  )
);

DROP POLICY IF EXISTS "insert own geo objects" ON public.geo_objects;
CREATE POLICY "insert own geo objects" ON public.geo_objects FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() = user_id
  AND NOT COALESCE((SELECT p.is_disabled FROM public.profiles p WHERE p.id = auth.uid()), false)
);

DROP POLICY IF EXISTS "update own geo objects" ON public.geo_objects;
CREATE POLICY "update own geo objects" ON public.geo_objects FOR UPDATE
TO authenticated
USING (
  auth.uid() = user_id
  AND NOT COALESCE((SELECT p.is_disabled FROM public.profiles p WHERE p.id = auth.uid()), false)
)
WITH CHECK (
  auth.uid() = user_id
  AND NOT COALESCE((SELECT p.is_disabled FROM public.profiles p WHERE p.id = auth.uid()), false)
);

DROP POLICY IF EXISTS "delete own geo objects" ON public.geo_objects;
CREATE POLICY "delete own geo objects" ON public.geo_objects FOR DELETE
TO authenticated
USING (
  auth.uid() = user_id
  AND NOT COALESCE((SELECT p.is_disabled FROM public.profiles p WHERE p.id = auth.uid()), false)
);

-- ---------- profiles: UPDATE display_name только активному ----------
DROP POLICY IF EXISTS "users can update own profile" ON public.profiles;
CREATE POLICY "users can update own profile" ON public.profiles FOR UPDATE
TO authenticated
USING (auth.uid() = id)
WITH CHECK (
  auth.uid() = id
  AND NOT COALESCE((SELECT p.is_disabled FROM public.profiles p WHERE p.id = auth.uid()), false)
);

-- ============================================================
-- 4. Отзыв избыточных GRANT (принцип минимальных привилегий)
--    Права отзывают только там, где нет соответствующей политики:
--    RLS и так запрещала операции, отзываем и возможность дойти до неё.
-- ============================================================
REVOKE DELETE ON public.profiles FROM anon, authenticated;
REVOKE SELECT, UPDATE, DELETE ON public.leads FROM anon, authenticated;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.demo_studies FROM anon, authenticated;
REVOKE SELECT, INSERT, UPDATE, DELETE, TRUNCATE ON public.studies FROM anon;
REVOKE SELECT, INSERT, UPDATE, DELETE, TRUNCATE ON public.study_companies FROM anon;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.geo_objects FROM anon;
