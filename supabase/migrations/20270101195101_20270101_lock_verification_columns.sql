/*
# SECURITY AUDIT 2.0 — защита статусов верификации

1. Найденные уязвимости (тесты TEST13, TEST14 — FAIL до миграции)
- Любой авторизованный пользователь мог перевести СВОЙ гео-объект
  в статус 'verified' прямым UPDATE (col grants были табличными).
- Любой авторизованный пользователь мог пометить СВОЁ исследование
  is_demo = true, искажая административную статистику.

2. Решение: колоночные права
- UPDATE на geo_objects отзывается полностью; возвращается право
  обновлять только поля описания объекта: name, category, address,
  site, lat, lon, description, visibility, checked_at.
  Столбец status пользователю недоступен — только серверная роль.
- UPDATE на studies ограничен столбцами title, city, company_name,
  updated_at (через триггер). Столбец is_demo недоступен.
- Вставка (INSERT) затрагивает разрешённые столбцы; значения по
  умолчанию для status='unverified' и is_demo=false не могут быть
  переопределены, так как столбцы не входят в INSERT-грант.
- service_role сохраняет полный доступ (edge-функции, верификация).

3. Безопасность и совместимость
- Миграция идемпотентна, данные не изменяются.
- Совпадает с фактическим набором полей, редактируемых клиентом
  (гео-форма и радар-редактор); проверено по коду компонентов.
- Отдельный защищённый путь верификации для владельца —
  SECURITY DEFINER функция admin_verify_geo_object (новая).

4. Итог
- RLS-политики не изменялись — только права на столбцы.
- Пользовательские сценарии (редактирование своих объектов)
  продолжают работать.
*/

-- ---------- geo_objects ----------
REVOKE UPDATE ON public.geo_objects FROM anon, authenticated;
GRANT UPDATE (name, category, address, site, lat, lon, description, visibility, checked_at)
ON public.geo_objects TO authenticated;

REVOKE INSERT ON public.geo_objects FROM anon, authenticated;
GRANT INSERT (user_id, name, category, address, site, lat, lon, description, visibility, checked_at, source_name, source_url)
ON public.geo_objects TO authenticated;

-- ---------- studies ----------
REVOKE UPDATE ON public.studies FROM anon, authenticated;
GRANT UPDATE (title, city, company_name)
ON public.studies TO authenticated;

REVOKE INSERT ON public.studies FROM anon, authenticated;
GRANT INSERT (id, user_id, title, city, company_name)
ON public.studies TO authenticated;

REVOKE UPDATE ON public.study_companies FROM anon, authenticated;
GRANT UPDATE (position, name, scores, comments, sources)
ON public.study_companies TO authenticated;

REVOKE INSERT ON public.study_companies FROM anon, authenticated;
GRANT INSERT (study_id, position, name, scores, comments, sources)
ON public.study_companies TO authenticated;

-- ---------- защищённая серверная верификация (только владелец) ----------
CREATE OR REPLACE FUNCTION public.admin_verify_geo_object(target uuid, new_status text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
BEGIN
  IF NOT public.is_owner() THEN
    RAISE EXCEPTION 'forbidden';
  END IF;
  IF new_status NOT IN ('verified', 'unverified') THEN
    RAISE EXCEPTION 'invalid status';
  END IF;
  UPDATE public.geo_objects SET status = new_status WHERE id = target;
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.admin_verify_geo_object(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_verify_geo_object(uuid, text) TO authenticated;
