-- 2027-01-02: Data source statuses moved from hardcoded admin UI to the database.
-- Public read (the /sources page and admin panel show statuses), no client writes:
-- statuses change only through migrations / service role.

CREATE TABLE IF NOT EXISTS public.data_sources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  status text NOT NULL DEFAULT 'planned' CHECK (status IN ('connected', 'planned')),
  note text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.data_sources ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public can read data sources"
  ON public.data_sources FOR SELECT
  TO anon, authenticated
  USING (true);

GRANT SELECT ON public.data_sources TO anon, authenticated;
GRANT SELECT ON public.data_sources TO service_role;

INSERT INTO public.data_sources (name, status, note) VALUES
  ('OpenStreetMap Overpass API', 'connected', 'Без ключа'),
  ('Esri / OSM / OpenTopoMap tiles', 'connected', 'Без ключа'),
  ('ЕГРЮЛ / ФНС', 'planned', 'Требуется ключ'),
  ('zakupki.gov.ru', 'planned', 'Требуется ключ'),
  ('Росстат', 'planned', 'Требуется ключ')
ON CONFLICT (name) DO NOTHING;
