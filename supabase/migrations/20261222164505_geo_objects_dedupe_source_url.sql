/*
# Prevent duplicate geo objects from the same source

1. Problem being fixed
- Saving Overpass import results twice created exact duplicate rows: there was
  no uniqueness constraint on the link to the primary source (source_url).

2. Modified Tables
- `geo_objects`: new UNIQUE index `geo_objects_source_url_key` on `source_url`.
  The index is PARTIAL (only where source_url <> '') because manually added
  objects may have an empty source link, and those must not be deduplicated.

3. Security changes
- None. RLS and grants unchanged. The constraint is enforced server-side, so
  repeated imports now fail per-row instead of silently duplicating.
*/

CREATE UNIQUE INDEX IF NOT EXISTS geo_objects_source_url_key
ON public.geo_objects (source_url)
WHERE source_url <> '';
