export const CATS = [
  { key: 'rest', label: 'Restaurants & Cafes', color: '#E8B04A' },
  { key: 'retail', label: 'Retail', color: '#3CC8C4' },
  { key: 're', label: 'Real Estate', color: '#8B9CFF' },
  { key: 'man', label: 'Manufacturing', color: '#FF7A90' },
  { key: 'svc', label: 'Services', color: '#7FD18B' },
  { key: 'log', label: 'Logistics', color: '#C98BFF' },
  { key: 'edu', label: 'Education', color: '#6FD0FF' },
  { key: 'hc', label: 'Healthcare', color: '#FF9F6B' },
  { key: 'hotel', label: 'Hotels', color: '#D0D84A' },
  { key: 'oth', label: 'Other', color: '#9AA3AE' },
] as const;

export type CatKey = (typeof CATS)[number]['key'];
export const CAT_MAP: Record<string, (typeof CATS)[number]> = Object.fromEntries(
  CATS.map((c) => [c.key, c])
);

export const STATUS_LABEL: Record<string, string> = {
  demo: 'DEMO',
  unverified: 'st_unverified',
  verified: 'st_verified',
};

export type GeoPoint = {
  id: string;
  name: string;
  cat: CatKey;
  addr: string;
  lat: number;
  lon: number;
  desc: string;
  site: string;
  src: string;
  chk: string;
  st: 'demo' | 'unverified' | 'verified';
};

export function makeDemoPoints(): GeoPoint[] {
  let seed = 11;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const out: GeoPoint[] = [];
  for (let i = 0; i < 36; i++) {
    const c = CATS[i % 10];
    out.push({
      id: `d${i}`,
      name: `DEMO: ${c.label} ${i + 1}`,
      cat: c.key,
      addr: 'DEMO',
      lat: 54.665 + rnd() * 0.095,
      lon: 20.39 + rnd() * 0.18,
      desc: '',
      site: '',
      src: 'DEMO',
      chk: '',
      st: 'demo',
    });
  }
  return out;
}

// Web Mercator helpers
export const mx = (lon: number) => (lon + 180) / 360;
export const my = (lat: number) => {
  const s = Math.sin((lat * Math.PI) / 180);
  return 0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI);
};
export const ilo = (x: number) => x * 360 - 180;
export const ila = (y: number) => {
  const n = Math.PI - 2 * Math.PI * y;
  return (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
};

export const TILE_PROVIDERS = [
  { key: 'esri', label: 'Esri: Streets', url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', attribution: '© Esri, HERE, Garmin, OpenStreetMap contributors' },
  { key: 'esrig', label: 'Esri: Light gray', url: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}', attribution: '© Esri, HERE, Garmin, OpenStreetMap contributors' },
  { key: 'esrisat', label: 'Esri: Satellite', url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', attribution: '© Esri, Maxar, Earthstar Geographics' },
  { key: 'osm', label: 'OpenStreetMap', url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png', attribution: '© OpenStreetMap contributors' },
  { key: 'osmde', label: 'OSM Germany', url: 'https://tile.openstreetmap.de/{z}/{x}/{y}.png', attribution: '© OpenStreetMap contributors' },
  { key: 'otm', label: 'OpenTopoMap (terrain)', url: 'https://tile.opentopomap.org/{z}/{x}/{y}.png', attribution: '© OpenStreetMap contributors, © OpenTopoMap (CC-BY-SA)' },
] as const;

/* Custom tile layer: URL with {z}/{x}/{y} stored locally, like the prototype */
export function customTileUrl(): string {
  try {
    return window.localStorage.getItem('ha_tile_url') ?? '';
  } catch {
    return '';
  }
}
export function setCustomTileUrl(u: string) {
  window.localStorage.setItem('ha_tile_url', u.trim());
}
export function tileUrl(key: string, z: number, x: number, y: number): string {
  const tpl = key === 'custom' ? customTileUrl() : TILE_PROVIDERS.find((t) => t.key === key)?.url ?? '';
  return tpl.replace(/\{z\}/g, String(z)).replace(/\{x\}/g, String(x)).replace(/\{y\}/g, String(y)).replace(/\{s\}/g, 'abc'[(x + y) % 3]);
}

export function parseCsv(text: string): string[][] {
  text = text.replace(/^\uFEFF/, '');
  const first = text.split('\n')[0];
  const delim = first.split(';').length > first.split(',').length ? ';' : ',';
  const rows: string[][] = [];
  let cur: string[] = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"') {
        if (text[i + 1] === '"') { cell += '"'; i++; }
        else quoted = false;
      } else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delim) { cur.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      cur.push(cell); cell = '';
      rows.push(cur); cur = [];
    } else cell += ch;
  }
  if (cell || cur.length) { cur.push(cell); rows.push(cur); }
  return rows;
}

export function normalizeRow(
  props: Record<string, string>,
  lat: number,
  lon: number,
  fileName: string
): GeoPoint | null {
  if (!isFinite(lat) || !isFinite(lon) || lat < -85 || lat > 85 || lon < -180 || lon > 180) return null;
  const cn = String(props.category || props.cat || '').toLowerCase().trim();
  let key: CatKey = 'oth';
  for (const c of CATS) {
    if (c.key === cn || c.label.toLowerCase() === cn) key = c.key;
  }
  return {
    id: `i${Date.now()}${Math.random().toString(36).slice(2, 6)}`,
    name: String(props.name || props.title || 'rd_unnamed'),
    cat: key,
    addr: String(props.address || props.addr || ''),
    lat,
    lon,
    desc: String(props.description || props.desc || ''),
    site: String(props.site || props.website || ''),
    src: String(props.source || '') || `gw_import:{fileName}`,
    chk: String(props.checked || ''),
    st: 'unverified',
  };
}
