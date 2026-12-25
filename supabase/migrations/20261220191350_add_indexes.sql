/*
# Индексы для частых запросов

1. Новые индексы
- studies(user_id), study_companies(study_id), geo_objects(user_id), geo_objects(visibility), geo_objects(category)
2. Изменённые объекты: нет
3. Безопасность: без изменений (производительность).
*/
CREATE INDEX IF NOT EXISTS studies_user_id_idx ON studies (user_id);
CREATE INDEX IF NOT EXISTS study_companies_study_id_idx ON study_companies (study_id);
CREATE INDEX IF NOT EXISTS geo_objects_user_id_idx ON geo_objects (user_id);
CREATE INDEX IF NOT EXISTS geo_objects_visibility_idx ON geo_objects (visibility);
CREATE INDEX IF NOT EXISTS geo_objects_category_idx ON geo_objects (category);
