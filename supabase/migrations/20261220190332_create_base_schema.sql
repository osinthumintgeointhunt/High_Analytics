/*
# High Analytics — базовая схема, часть 1 (profiles, studies, study_companies)

1. Новые таблицы
- profiles: id (=auth.users.id), display_name, role ('user'|'owner'), created_at
- studies: исследования Market Radar, владелец user_id DEFAULT auth.uid()
  title, company_name, sector, city, description, weights (jsonb), is_demo, временные метки
- study_companies: компании внутри исследования, FK -> studies ON DELETE CASCADE
  position (0 = своя компания), name, scores/comments/sources (jsonb)

2. Изменённые таблицы: нет

3. Безопасность
- RLS включён; owner-scoped политики TO authenticated (select/insert/update/delete).
- Гранты: authenticated — CRUD, service_role — полный доступ.
- updated_at обновляется триггером set_updated_at.

4. Примечания: идемпотентно (IF NOT EXISTS / DROP POLICY IF EXISTS).
*/
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text,
  role text NOT NULL DEFAULT 'user' CHECK (role IN ('user','owner')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS studies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL DEFAULT '',
  company_name text NOT NULL DEFAULT '',
  sector text NOT NULL DEFAULT '',
  city text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  weights jsonb NOT NULL DEFAULT '{}'::jsonb,
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS study_companies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  study_id uuid NOT NULL REFERENCES studies(id) ON DELETE CASCADE,
  position int NOT NULL DEFAULT 0,
  name text NOT NULL,
  scores jsonb NOT NULL DEFAULT '{}'::jsonb,
  comments jsonb NOT NULL DEFAULT '{}'::jsonb,
  sources jsonb NOT NULL DEFAULT '{}'::jsonb
);

CREATE OR REPLACE FUNCTION set_updated_at() RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS studies_set_updated_at ON studies;
CREATE TRIGGER studies_set_updated_at BEFORE UPDATE ON studies
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE studies ENABLE ROW LEVEL SECURITY;
ALTER TABLE study_companies ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON studies TO authenticated;
GRANT SELECT ON profiles TO authenticated;
GRANT INSERT, SELECT, UPDATE, DELETE ON study_companies TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON studies TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON profiles TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON study_companies TO service_role;

DROP POLICY IF EXISTS "users can view own profile" ON profiles;
CREATE POLICY "users can view own profile" ON profiles
  FOR SELECT TO authenticated USING (auth.uid() = id);

DROP POLICY IF EXISTS "users can update own profile" ON profiles;
CREATE POLICY "users can update own profile" ON profiles
  FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "users can insert own profile" ON profiles;
CREATE POLICY "users can insert own profile" ON profiles
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "select own studies" ON studies;
CREATE POLICY "select own studies" ON studies
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert own studies" ON studies;
CREATE POLICY "insert own studies" ON studies
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update own studies" ON studies;
CREATE POLICY "update own studies" ON studies
  FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete own studies" ON studies;
CREATE POLICY "delete own studies" ON studies
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "select companies of own studies" ON study_companies;
CREATE POLICY "select companies of own studies" ON study_companies
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM studies s WHERE s.id = study_id AND s.user_id = auth.uid()));

DROP POLICY IF EXISTS "insert companies of own studies" ON study_companies;
CREATE POLICY "insert companies of own studies" ON study_companies
  FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM studies s WHERE s.id = study_id AND s.user_id = auth.uid()));

DROP POLICY IF EXISTS "update companies of own studies" ON study_companies;
CREATE POLICY "update companies of own studies" ON study_companies
  FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM studies s WHERE s.id = study_id AND s.user_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM studies s WHERE s.id = study_id AND s.user_id = auth.uid()));

DROP POLICY IF EXISTS "delete companies of own studies" ON study_companies;
CREATE POLICY "delete companies of own studies" ON study_companies
  FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM studies s WHERE s.id = study_id AND s.user_id = auth.uid()));
