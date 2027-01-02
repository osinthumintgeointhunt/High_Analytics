import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'edge';

const OVERPASS_URL = 'https://overpass-api.de/api/interpreter';

const ALLOWED_QUERIES = new Set(['rest', 'retail', 're', 'man', 'svc', 'log', 'edu', 'hc', 'hotel', 'oth']);

const OSM_FILTERS: Record<string, string> = {
  rest: 'node["amenity"~"restaurant|cafe|fast_food"](viewbox,BBOX);',
  retail: 'node["shop"](viewbox,BBOX);',
  // недвижимость: офисы с тегами недвижимости, чтобы не пересекаться с svc
  re: 'nwr["office"~"estate_agent|property|housing"](viewbox,BBOX);',
  man: 'nwr["man_made"="works"](viewbox,BBOX);',
  // услуги: офисы и компании, кроме недвижимости
  svc: 'nwr["office"](viewbox,BBOX);nwr["craft"](viewbox,BBOX);',
  // логистика: склады и грузовые терминалы (amenity=logistics почти не встречается)
  log: 'nwr["landuse"="industrial"]["industrial"~"warehouse|port"](viewbox,BBOX);nwr["building"="warehouse"](viewbox,BBOX);nwr["amenity"="courier"](viewbox,BBOX);',
  edu: 'node["amenity"~"school|college|university"](viewbox,BBOX);',
  hc: 'node["amenity"~"hospital|clinic|doctors|pharmacy"](viewbox,BBOX);',
  hotel: 'node["tourism"~"hotel|guest_house|hostel"](viewbox,BBOX);',
  oth: 'node["name"](viewbox,BBOX);',
};

// простая защита от злоупотреблений: окно 60 секунд на IP
const hits = new Map<string, number[]>();
function rateLimited(ip: string): boolean {
  const now = Date.now();
  const window = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  if (window.length >= 10) {
    hits.set(ip, window);
    return true;
  }
  window.push(now);
  hits.set(ip, window);
  return false;
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
  if (rateLimited(ip)) {
    return NextResponse.json({ error: 'Слишком много запросов, попробуйте через минуту.' }, { status: 429 });
  }

  let body: { cat?: string; south?: number; west?: number; north?: number; east?: number };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Некорректный запрос.' }, { status: 400 });
  }

  const { cat, south, west, north, east } = body;
  if (!cat || !ALLOWED_QUERIES.has(cat)) {
    return NextResponse.json({ error: 'Неизвестная категория.' }, { status: 400 });
  }
  const ok = [south, west, north, east].every((v) => typeof v === 'number' && isFinite(v));
  if (
    !ok ||
    (south as number) < -85 || (south as number) > 85 ||
    (west as number) < -180 || (west as number) > 180 ||
    (north as number) < -85 || (north as number) > 85 ||
    (east as number) < -180 || (east as number) > 180 ||
    (north as number) - (south as number) > 0.5 || (east as number) - (west as number) > 0.5
  ) {
    return NextResponse.json({ error: 'Некорректная или слишком большая область поиска (до 0.5°).' }, { status: 400 });
  }

  const template = OSM_FILTERS[cat];
  const bbox = `${south},${west},${north},${east}`;
  const q = `[out:json][timeout:25];${template.replace('BBOX', bbox)}out center 200;`;

  try {
    const res = await fetch(OVERPASS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: 'data=' + encodeURIComponent(q),
      signal: AbortSignal.timeout(30_000),
    });
    if (!res.ok) {
      return NextResponse.json({ error: `Источник недоступен (код ${res.status}). Попробуйте позже.` }, { status: 502 });
    }
    const data = await res.json();
    const out = (data.elements ?? [])
      .filter((el: { lat?: number; lon?: number }) => typeof el.lat === 'number' && typeof el.lon === 'number')
      .map((el: { id: number; lat?: number; lon?: number; center?: { lat: number; lon: number }; tags?: Record<string, string> }) => ({
        osm_id: el.id,
        name: el.tags?.['name:ru'] || el.tags?.name || 'Без названия',
        lat: el.lat ?? el.center?.lat,
        lon: el.lon ?? el.center?.lon,
        addr: [el.tags?.['addr:street'], el.tags?.['addr:housenumber']].filter(Boolean).join(' '),
        site: el.tags?.website || el.tags?.['contact:website'] || '',
        phone: el.tags?.phone || '',
      }));
    return NextResponse.json({ objects: out, source: 'OpenStreetMap (Overpass API)', license: 'ODbL' });
  } catch {
    return NextResponse.json({ error: 'Источник не отвечает или недоступен.' }, { status: 504 });
  }
}
