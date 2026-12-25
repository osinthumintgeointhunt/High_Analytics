/*
# High Analytics — базовая схема, часть 2 (geo_objects, leads, demo_studies)

1. Новые таблицы
- geo_objects: объекты GeoRadar/каталога
  id, user_id (DEFAULT auth.uid()), name, category, address, description, site,
  source_name, source_url, checked_at (date), lat, lon, status ('unverified'|'verified'|'demo'),
  visibility ('private'|'public'), created_at, updated_at
- leads: заявки с контактной формы (только INSERT через API)
- demo_studies: публичные демо-исследования Market Radar (read-only, payload jsonb)

2. Изменённые таблицы: нет

3. Безопасность
- geo_objects: приватные видит только владелец; публичные — все (anon + authenticated), пишет владелеc.
- leads: INSERT для anon + authenticated (публичная форма), чтения через API нет.
- demo_studies: SELECT всем, запись — только service_role.
- Гранты выданы соответственно; service_role — для edge-функций.

4. Примечания: идемпотентно; updated_at через триггер set_updated_at (часть 1).
*/
CREATE TABLE IF NOT EXISTS geo_objects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  category text NOT NULL DEFAULT 'oth',
  address text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  site text NOT NULL DEFAULT '',
  source_name text NOT NULL DEFAULT '',
  source_url text NOT NULL DEFAULT '',
  checked_at date,
  lat double precision NOT NULL,
  lon double precision NOT NULL,
  status text NOT NULL DEFAULT 'unverified' CHECK (status IN ('unverified','verified','demo')),
  visibility text NOT NULL DEFAULT 'private' CHECK (visibility IN ('private','public')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  company text NOT NULL DEFAULT '',
  topic text NOT NULL DEFAULT '',
  message text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS demo_studies (
  id uuid primary key default gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  payload jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS geo_objects_set_updated_at ON geo_objects;
CREATE TRIGGER geo_objects_set_updated_at BEFORE UPDATE ON geo_objects
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

ALTER TABLE geo_objects ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE demo_studies ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON geo_objects TO authenticated;
GRANT SELECT ON geo_objects TO anon;
GRANT INSERT ON leads TO anon, authenticated;
GRANT SELECT ON demo_studies TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON geo_objects TO service_role;
GRANT SELECT ON leads TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON demo_studies TO service_role;

DROP POLICY IF EXISTS "select own or public geo objects" ON geo_objects;
CREATE POLICY "select own or public geo objects" ON geo_objects
  FOR SELECT TO anon, authenticated
  USING (auth.uid() = user_id OR visibility = 'public');

DROP POLICY IF EXISTS "insert own geo objects" ON geo_objects;
CREATE POLICY "insert own geo objects" ON geo_objects
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update own geo objects" ON geo_objects;
CREATE POLICY "update own geo objects" ON geo_objects
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete own geo objects" ON geo_objects;
CREATE POLICY "delete own geo objects" ON geo_objects
  FOR DELETE TO authenticated USING (auth.uid() = user_id);
