/*
# Исправления безопасности: политики leads и demo_studies, search_path функции

1. Новые политики
- leads: INSERT для anon + authenticated (контактная форма на публичном сайте). Чтение/изменение запрещены.
- demo_studies: SELECT для anon + authenticated (публичные демо-исследования, read-only).

2. Изменённые объекты
- set_updated_at(): зафиксирован search_path для безопасной работы триггера.

3. Безопасность
- Устраняет находки линтера: таблицы с RLS без политик и небезопасный search_path.

4. Примечания: идемпотентно.
*/
ALTER FUNCTION set_updated_at() SET search_path = '';

DROP POLICY IF EXISTS "anon can insert leads" ON leads;
CREATE POLICY "anon can insert leads" ON leads
  FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "public can read demo studies" ON demo_studies;
CREATE POLICY "public can read demo studies" ON demo_studies
  FOR SELECT TO anon, authenticated USING (true);
