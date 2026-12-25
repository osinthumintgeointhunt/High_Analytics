'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CATS,
  CAT_MAP,
  STATUS_LABEL,
  TILE_PROVIDERS,
  makeDemoPoints,
  mx,
  my,
  ilo,
  ila,
  parseCsv,
  normalizeRow,
  tileUrl,
  customTileUrl,
  setCustomTileUrl,
  type GeoPoint,
} from '@/lib/geo';
import { getSupabase } from '@/lib/supabase/client';
import { useAuth } from '@/lib/supabase/auth';
import { useI18n } from '@/lib/i18n';
import { downloadFile } from '@/lib/radar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

type MapState = {
  z: number;
  x: number;
  y: number;
  q: string;
  off: Record<string, boolean>;
  showDemo: boolean;
  sel: string | null;
  tp: string;
  mode: 'map' | 'list' | 'fil';
  pick: boolean;
};

const KALININGRAD = { lon: 20.4522, lat: 54.7104, z: 11 };

export function GeoRadarWorkbench() {
  const { user } = useAuth();
  const { t } = useI18n();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tileCache = useRef<Map<string, HTMLImageElement>>(new Map());
  const hitRef = useRef<{ x: number; y: number; r: number; c?: GeoPoint[]; p?: GeoPoint }[]>([]);
  const pointers = useRef<Record<number, { x: number; y: number }>>({});
  const moved = useRef(0);
  const pinch0 = useRef(0);
  const [dbPoints, setDbPoints] = useState<GeoPoint[]>([]);
  const [loadingDb, setLoadingDb] = useState(true);
  const [ms, setMs] = useState<MapState>({
    z: KALININGRAD.z,
    x: mx(KALININGRAD.lon),
    y: my(KALININGRAD.lat),
    q: '',
    off: {},
    showDemo: true,
    sel: null,
    tp: 'esri',
    mode: 'map',
    pick: false,
  });
  const [editing, setEditing] = useState<GeoPoint | null>(null);
  const [editingNew, setEditingNew] = useState(false);
  const [formError, setFormError] = useState('');
  const [note, setNote] = useState('');

  useEffect(() => {
    const supabase = getSupabase();
    supabase
      .from('geo_objects')
      .select('*')
      .limit(1000)
      .then(({ data, error }) => {
        if (!error && data) {
          setDbPoints(
            data.map((r) => ({
              id: r.id,
              name: r.name,
              cat: r.category,
              addr: r.address,
              lat: r.lat,
              lon: r.lon,
              desc: r.description,
              site: r.site,
              src: r.source_name || r.source_url || '',
              chk: r.checked_at ?? '',
              st: r.status,
            }))
          );
        } else if (error) {
          setNote('Не удалось загрузить объекты из базы: ' + error.message);
        }
        setLoadingDb(false);
      });
  }, []);

  const points = useMemo(() => [...dbPoints, ...makeDemoPoints()], [dbPoints]);

  const filtered = useMemo(() => {
    const q = ms.q.trim().toLowerCase();
    return points.filter(
      (p) =>
        !ms.off[p.cat] &&
        (ms.showDemo || p.st !== 'demo') &&
        (!q || (p.name + ' ' + p.addr).toLowerCase().includes(q))
    );
  }, [points, ms.q, ms.off, ms.showDemo]);

  const scale = useCallback(() => 256 * Math.pow(2, ms.z), [ms.z]);

  const draw = useCallback(() => {
    const gc = canvasRef.current;
    if (!gc) return;
    const w = gc.clientWidth;
    const h = gc.clientHeight;
    if (!w || !h) return;
    const dpr = window.devicePixelRatio || 1;
    const ctx = gc.getContext('2d');
    if (!ctx) return;
    if (gc.width !== Math.round(w * dpr) || gc.height !== Math.round(h * dpr)) {
      gc.width = Math.round(w * dpr);
      gc.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const css = getComputedStyle(document.documentElement);
    ctx.fillStyle = css.getPropertyValue('--s2').trim() || '#1F232A';
    ctx.fillRect(0, 0, w, h);

    const s = 256 * Math.pow(2, ms.z);
    const provider = ms.tp === 'custom'
      ? { label: 'Custom', attribution: '© Custom tile layer' }
      : TILE_PROVIDERS.find((t) => t.key === ms.tp);
    if (provider && ms.tp) {
      const tz = Math.max(1, Math.min(17, Math.round(ms.z)));
      const n = Math.pow(2, tz);
      const ts = s / n;
      const y0 = Math.max(0, Math.floor((ms.y - h / 2 / s) * n));
      const y1 = Math.min(n - 1, Math.floor((ms.y + h / 2 / s) * n));
      for (let tx = Math.floor((ms.x - w / 2 / s) * n); tx <= Math.floor((ms.x + w / 2 / s) * n); tx++) {
        for (let ty = y0; ty <= y1; ty++) {
          const key = `${ms.tp}/${((tx % n) + n) % n}/${ty}/${tz}`;
          let im = tileCache.current.get(key);
          if (!im) {
            im = new Image();
            im.onload = () => setMs((p) => ({ ...p }));
            im.onerror = () => setNote(`Подложка «${provider.label}» не загружается. Выберите другого провайдера.`);
            im.src = tileUrl(ms.tp, tz, ((tx % n) + n) % n, ty);
            tileCache.current.set(key, im);
          }
          if (im.complete && im.naturalWidth) {
            ctx.drawImage(im, ((tx / n - ms.x) * s) + w / 2, (ty / n - ms.y) * s + h / 2, ts + 0.5, ts + 0.5);
          }
        }
      }
      ctx.font = '11px sans-serif';
      const at = provider.attribution;
      const aw = ctx.measureText(at).width + 12;
      ctx.fillStyle = 'rgba(0,0,0,.6)';
      ctx.fillRect(w - aw, h - 20, aw, 20);
      ctx.fillStyle = '#fff';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(at, w - 6, h - 10);
    } else {
      const st = Math.max(0.0025, 360 / Math.pow(2, Math.round(ms.z) + 2));
      ctx.strokeStyle = css.getPropertyValue('--l').trim() || '#2B3038';
      ctx.lineWidth = 1;
      ctx.beginPath();
      const lo0 = ilo(ms.x - w / 2 / s);
      const lo1 = ilo(ms.x + w / 2 / s);
      const la0 = ila(ms.y + h / 2 / s);
      const la1 = ila(ms.y - h / 2 / s);
      for (let l = Math.ceil(lo0 / st) * st; l < lo1; l += st) {
        const X = (mx(l) - ms.x) * s + w / 2;
        ctx.moveTo(X, 0);
        ctx.lineTo(X, h);
      }
      for (let a = Math.ceil(la0 / st) * st; a < la1; a += st) {
        const Y = (my(a) - ms.y) * s + h / 2;
        ctx.moveTo(0, Y);
        ctx.lineTo(w, Y);
      }
      ctx.stroke();
    }

    // clusters
    const B: Record<string, { n: number; x: number; y: number; a: GeoPoint[] }> = {};
    const hits: typeof hitRef.current = [];
    const cell = 56;
    filtered.forEach((p) => {
      const px = (mx(p.lon) - ms.x) * s + w / 2;
      const py = (my(p.lat) - ms.y) * s + h / 2;
      if (px < -30 || py < -30 || px > w + 30 || py > h + 30) return;
      const k = Math.floor(px / cell) + ':' + Math.floor(py / cell);
      const b = B[k] || (B[k] = { n: 0, x: 0, y: 0, a: [] });
      b.n++;
      b.x += px;
      b.y += py;
      b.a.push(p);
    });
    Object.values(B).forEach((b) => {
      const x = b.x / b.n;
      const y = b.y / b.n;
      if (b.n > 1) {
        ctx.beginPath();
        ctx.arc(x, y, 13 + Math.min(10, b.n), 0, 7);
        ctx.fillStyle = 'rgba(60,200,196,.88)';
        ctx.fill();
        ctx.fillStyle = '#06201F';
        ctx.font = '600 13px Manrope, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(b.n), x, y);
        hits.push({ x, y, r: 24, c: b.a });
      } else {
        const p = b.a[0];
        const sl = ms.sel === p.id;
        ctx.beginPath();
        ctx.arc(x, y, sl ? 10 : 7, 0, 7);
        ctx.fillStyle = CAT_MAP[p.cat]?.color ?? '#9AA3AE';
        ctx.fill();
        ctx.lineWidth = sl ? 3 : 1.5;
        ctx.strokeStyle = p.st === 'demo' ? '#fff' : '#0E1013';
        ctx.setLineDash(p.st === 'demo' ? [3, 2] : []);
        ctx.stroke();
        ctx.setLineDash([]);
        hits.push({ x, y, r: 18, p });
      }
    });
    hitRef.current = hits;
  }, [ms, filtered]);

  useEffect(() => {
    const id = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(id);
  }, [draw]);

  useEffect(() => {
    const onResize = () => draw();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [draw]);

  const zoom = (dz: number, px?: number, py?: number) => {
    const gc = canvasRef.current;
    if (!gc) return;
    const w = gc.clientWidth;
    const h = gc.clientHeight;
    px = px ?? w / 2;
    py = py ?? h / 2;
    setMs((prev) => {
      const s0 = 256 * Math.pow(2, prev.z);
      const wx = prev.x + (px! - w / 2) / s0;
      const wy = prev.y + (py! - h / 2) / s0;
      const z = Math.max(3, Math.min(17, prev.z + dz));
      const s1 = 256 * Math.pow(2, z);
      return { ...prev, z, x: wx - (px! - w / 2) / s1, y: wy - (py! - h / 2) / s1 };
    });
  };

  const toGeo = (px: number, py: number) => {
    const gc = canvasRef.current;
    if (!gc) return null;
    const s = 256 * Math.pow(2, ms.z);
    return {
      lat: ila(ms.y + (py - gc.clientHeight / 2) / s),
      lon: ilo(ms.x + (px - gc.clientWidth / 2) / s),
    };
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const gc = canvasRef.current!;
    gc.setPointerCapture(e.pointerId);
    pointers.current[e.pointerId] = { x: e.nativeEvent.offsetX, y: e.nativeEvent.offsetY };
    moved.current = 0;
    const keys = Object.keys(pointers.current);
    if (keys.length === 2) {
      const [a, b] = keys.map((k) => pointers.current[Number(k)]);
      pinch0.current = Math.hypot(a.x - b.x, a.y - b.y);
    }
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const q = pointers.current[e.pointerId];
    if (!q) return;
    const keys = Object.keys(pointers.current);
    const s = 256 * Math.pow(2, ms.z);
    if (keys.length === 1) {
      const dx = e.nativeEvent.offsetX - q.x;
      const dy = e.nativeEvent.offsetY - q.y;
      moved.current += Math.abs(dx) + Math.abs(dy);
      q.x = e.nativeEvent.offsetX;
      q.y = e.nativeEvent.offsetY;
      setMs((prev) => ({ ...prev, x: prev.x - dx / s, y: prev.y - dy / s }));
    } else if (keys.length === 2) {
      q.x = e.nativeEvent.offsetX;
      q.y = e.nativeEvent.offsetY;
      const [a, b] = keys.map((k) => pointers.current[Number(k)]);
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinch0.current) {
        zoom(Math.log2(dist / pinch0.current), (a.x + b.x) / 2, (a.y + b.y) / 2);
        pinch0.current = dist;
      }
      moved.current = 99;
    }
  };

  const onPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const had = Object.keys(pointers.current).length;
    delete pointers.current[e.pointerId];
    if (had === 1 && moved.current < 8 && e.type === 'pointerup') {
      onCanvasClick(e.nativeEvent.offsetX, e.nativeEvent.offsetY);
    }
  };

  const onCanvasClick = (x: number, y: number) => {
    if (ms.pick && editing) {
      const g = toGeo(x, y);
      if (g) {
        setEditing({ ...editing, lat: +g.lat.toFixed(6), lon: +g.lon.toFixed(6) });
        setMs((p) => ({ ...p, pick: false }));
        setNote('Точка выбрана. Сохраните форму.');
      }
      return;
    }
    let best: { x: number; y: number; r: number; c?: GeoPoint[]; p?: GeoPoint } | null = null;
    let bd = 1e9;
    for (const h of hitRef.current) {
      const d = Math.hypot(h.x - x, h.y - y);
      if (d < h.r && d < bd) {
        bd = d;
        best = h;
      }
    }
    if (!best) {
      setMs((p) => ({ ...p, sel: null }));
      return;
    }
    if (best.c) {
      const n = best.c.length;
      const cx = best.c.reduce((acc, p) => acc + mx(p.lon), 0) / n;
      const cy = best.c.reduce((acc, p) => acc + my(p.lat), 0) / n;
      setMs((p) => ({ ...p, x: cx, y: cy, z: Math.min(17, p.z + 2) }));
    } else if (best.p) {
      const id = best.p.id;
      setMs((p) => ({ ...p, sel: id }));
    }
  };

  const saveToDb = async (p: GeoPoint) => {
    if (!user) {
      setNote('Добавление объектов в базу доступно после входа.');
      return;
    }
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('geo_objects')
      .insert({
        name: p.name,
        category: p.cat,
        address: p.addr,
        description: p.desc,
        site: p.site,
        source_name: p.src,
        lat: p.lat,
        lon: p.lon,
        checked_at: p.chk || null,
        status: p.st,
        visibility: 'public',
      })
      .select('id')
      .maybeSingle();
    if (error || !data) {
      setNote('Не удалось сохранить объект: ' + (error?.message ?? 'неизвестная ошибка'));
      return;
    }
    setDbPoints((prev) => [
      ...prev,
      { ...p, id: data.id },
    ]);
    setNote('Объект сохранён в базу.');
  };

  const deleteFromDb = async (id: string) => {
    if (!user) return;
    const supabase = getSupabase();
    const { error } = await supabase.from('geo_objects').delete().eq('id', id);
    if (!error) {
      setDbPoints((prev) => prev.filter((p) => p.id !== id));
      setMs((p) => ({ ...p, sel: null }));
    }
  };

  const importFile = (f: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result);
      const out: GeoPoint[] = [];
      let bad = 0;
      try {
        if (/\.(geo)?json$/i.test(f.name) || text.trim()[0] === '{') {
          const parsed = JSON.parse(text);
          (parsed.features || []).forEach((ft: { geometry?: { type: string; coordinates: [number, number] }; properties?: Record<string, string> }) => {
            const g = ft.geometry;
            if (g && g.type === 'Point') {
              const m = normalizeRow(ft.properties || {}, +g.coordinates[1], +g.coordinates[0], f.name);
              m ? out.push(m) : bad++;
            } else bad++;
          });
        } else {
          const rows = parseCsv(text);
          const header = rows[0].map((x) => x.trim().toLowerCase());
          const idx = (re: RegExp) => header.findIndex((h) => re.test(h));
          const I = {
            name: idx(/^(name|название|имя)/),
            category: idx(/cat|катег/),
            address: idx(/addr|адрес/),
            la: idx(/^lat|шир/),
            lo: idx(/^(lon|lng)|долг/),
            description: idx(/desc|опис/),
            site: idx(/site|сайт|web/),
            source: idx(/sourc|источ/),
            checked: idx(/check|date|дата|провер/),
          };
          rows.slice(1).forEach((r) => {
            if (r.join('').trim() === '') return;
            const props: Record<string, string> = {};
            Object.entries(I).forEach(([k, i]) => {
              if (k !== 'la' && k !== 'lo' && i >= 0) props[k] = r[i];
            });
            const lat = parseFloat(String(r[I.la]).replace(',', '.'));
            const lon = parseFloat(String(r[I.lo]).replace(',', '.'));
            const m = I.la < 0 || I.lo < 0 ? null : normalizeRow(props, lat, lon, f.name);
            m ? out.push(m) : bad++;
          });
        }
      } catch {
        setNote('Не удалось прочитать файл.');
        return;
      }
      if (out.length && user) {
        // save first batch to DB one by one (small imports)
        (async () => {
          const supabase = getSupabase();
          const saved: GeoPoint[] = [];
          for (const p of out.slice(0, 200)) {
            const { data } = await supabase
              .from('geo_objects')
              .insert({
                name: p.name,
                category: p.cat,
                address: p.addr,
                description: p.desc,
                site: p.site,
                source_name: p.src,
                lat: p.lat,
                lon: p.lon,
                checked_at: p.chk || null,
                status: 'unverified',
                visibility: 'public',
              })
              .select('id')
              .maybeSingle();
            if (data) saved.push({ ...p, id: data.id });
          }
          setDbPoints((prev) => [...saved, ...prev]);
          setNote(`Импортировано объектов: ${saved.length}${bad ? `, пропущено строк: ${bad}` : ''}. Статус: «не проверено».`);
        })();
      } else if (out.length) {
        setNote(`Найдено объектов: ${out.length}. Импорт в базу доступен после входа.`);
      } else {
        setNote('Подходящих объектов не найдено.');
      }
    };
    reader.readAsText(f);
  };

  const exportGeoJson = () => {
    const fc = {
      type: 'FeatureCollection',
      features: filtered.map((p) => ({
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [p.lon, p.lat] },
        properties: {
          name: p.name,
          category: CAT_MAP[p.cat]?.label ?? p.cat,
          address: p.addr,
          description: p.desc,
          site: p.site,
          source: p.src,
          checked: p.chk,
          status: STATUS_LABEL[p.st],
        },
      })),
    };
    downloadFile('georadar.geojson', JSON.stringify(fc, null, 1), 'application/geo+json');
  };

  const exportCsv = () => {
    const q = (v: unknown) => {
      const s = String(v ?? '');
      return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const rows = [
      'name,category,address,lat,lon,description,site,source,checked,status',
      ...filtered.map((p) =>
        [p.name, CAT_MAP[p.cat]?.label ?? p.cat, p.addr, p.lat, p.lon, p.desc, p.site, p.src, p.chk, STATUS_LABEL[p.st]]
          .map(q)
          .join(',')
      ),
    ];
    downloadFile('georadar.csv', '\uFEFF' + rows.join('\r\n'), 'text/csv;charset=utf-8');
  };

  const selected = points.find((p) => p.id === ms.sel) ?? null;
  const inView = filtered.length;

  return (
    <div>
      <p className="text-sm text-muted mb-2">{note || `${t('geo_objects')}: ${inView}${loadingDb ? ` (${t('geo_loading')})` : ''}`}</p>

      <div className="flex flex-wrap gap-2 items-center mb-3">
        <Input
          type="search"
          className="ha-input flex-1 min-w-[220px]"
          placeholder={t('geo_search')}
          value={ms.q}
          onChange={(e) => setMs((p) => ({ ...p, q: e.target.value }))}
        />
        <div className="flex">
          {(['map', 'list', 'fil'] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMs((p) => ({ ...p, mode: m }))}
              className={`px-4 min-h-[44px] text-sm font-semibold border transition-colors first:rounded-l-[10px] last:rounded-r-[10px] ${
                ms.mode === m ? 'bg-accent text-[#06201F] border-accent' : 'bg-surface text-main border-hair'
              }`}
            >
              {m === 'map' ? t('geo_map') : m === 'list' ? t('geo_list') : t('geo_filters')}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-2 items-center mb-3">
        <Button variant="ghost" className="ha-btn ha-btn-sm ha-btn-ghost" onClick={() => { setEditing({ id: '', name: '', cat: 'oth', addr: '', lat: KALININGRAD.lat, lon: KALININGRAD.lon, desc: '', site: '', src: '', chk: new Date().toISOString().slice(0, 10), st: 'unverified' }); setEditingNew(true); setFormError(''); }}>
          {t('geo_add')}
        </Button>
        <label className="ha-btn ha-btn-sm ha-btn-ghost cursor-pointer">
          {t('geo_import')}
          <input type="file" accept=".csv,.json,.geojson" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) importFile(f); e.target.value = ''; }} />
        </label>
        <Button variant="ghost" className="ha-btn ha-btn-sm ha-btn-ghost" onClick={exportGeoJson}>{t('geo_export_gj')}</Button>
        <Button variant="ghost" className="ha-btn ha-btn-sm ha-btn-ghost" onClick={exportCsv}>{t('geo_export_csv')}</Button>
      </div>

      <div className="grid lg:grid-cols-[340px_1fr] gap-3" style={{ height: 'min(72vh, 640px)' }}>
        {/* Sidebar */}
        <div className={`overflow-auto flex flex-col gap-3 min-h-0 ${ms.mode === 'map' ? 'hidden lg:block' : ''}`}>
          {ms.mode !== 'list' && (
            <div className="ha-card">
              <b>{t('geo_layers')}</b>
              {CATS.map((c) => (
                <label key={c.key} className="flex gap-2 items-center text-sm my-0.5 min-h-[34px] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={!ms.off[c.key]}
                    onChange={(e) => setMs((p) => ({ ...p, off: { ...p.off, [c.key]: !e.target.checked } }))}
                  />
                  <i className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: c.color }} />
                  {t(`cat_${c.key}`)}
                  <span className="ml-auto text-muted">{filtered.filter((p) => p.cat === c.key).length}</span>
                </label>
              ))}
              <label className="flex gap-2 items-center text-sm my-0.5 min-h-[34px] cursor-pointer">
                <input type="checkbox" checked={ms.showDemo} onChange={(e) => setMs((p) => ({ ...p, showDemo: e.target.checked }))} />
                {t('geo_show_demo')}
              </label>
              <label className="ha-label" htmlFor="gtp">{t('geo_basemap_hint')}</label>
              <select id="gtp" className="ha-input" value={ms.tp} onChange={(e) => setMs((p) => ({ ...p, tp: e.target.value }))}>
                <option value="">{t('geo_none')}</option>
                {TILE_PROVIDERS.map((tp) => (
                  <option key={tp.key} value={tp.key}>{tp.label}</option>
                ))}
                <option value="custom">{t('geo_tile_url')}</option>
              </select>
              {ms.tp === 'custom' && (
                <>
                  <input
                    className="ha-input mt-1.5"
                    placeholder="https://…/{z}/{x}/{y}.png?key=ВАШ_КЛЮЧ"
                    defaultValue={customTileUrl()}
                    onChange={(e) => { setCustomTileUrl(e.target.value); tileCache.current.clear(); setMs((p) => ({ ...p })); }}
                  />
                  <p className="text-xs text-muted mt-1">{t('geo_tile_url_hint')}</p>
                </>
              )}
            </div>
          )}
          {ms.mode !== 'fil' && (
            <div className="ha-card overflow-auto">
              {filtered.slice(0, 100).map((p) => (
                <button
                  key={p.id}
                  className="block w-full text-left bg-surface border border-hair rounded-[10px] p-2.5 mb-1.5 hover:border-accent transition-colors"
                  onClick={() => setMs((st) => ({ ...st, sel: p.id, z: Math.max(st.z, 15), x: mx(p.lon), y: my(p.lat) }))}
                >
                  <b className="text-sm">{p.name}</b> {p.st === 'demo' && <span className="ha-badge-demo">DEMO</span>}
                  <small className="block text-muted">{p.addr || ''} · {CAT_MAP[p.cat]?.label}</small>
                </button>
              ))}
              {filtered.length > 100 && <p className="text-xs text-muted mt-2">{t('geo_first100')}</p>}
              {!filtered.length && <p className="text-sm text-muted">{t('geo_no_objects')}</p>}
            </div>
          )}
        </div>

        {/* Map */}
        <div className="relative rounded-[14px] overflow-hidden border border-hair bg-surface2 min-h-[360px]">
          <canvas
            ref={canvasRef}
            className="w-full h-full block cursor-grab"
            style={{ touchAction: 'none' }}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onWheel={(e) => { e.preventDefault(); zoom(-e.deltaY * 0.0015, e.nativeEvent.offsetX, e.nativeEvent.offsetY); }}
            aria-label="Карта объектов"
          />
          <div className="absolute right-2.5 top-2.5 flex flex-col gap-1.5">
            <button className="w-11 h-11 rounded-[10px] border border-hair bg-surface text-main text-xl" onClick={() => zoom(1)} aria-label={t('geo_zoom_in')}>+</button>
            <button className="w-11 h-11 rounded-[10px] border border-hair bg-surface text-main text-xl" onClick={() => zoom(-1)} aria-label={t('geo_zoom_out')}>−</button>
            <button className="w-11 h-11 rounded-[10px] border border-hair bg-surface text-main text-xl" onClick={() => setMs((p) => ({ ...p, x: mx(KALININGRAD.lon), y: my(KALININGRAD.lat), z: KALININGRAD.z }))} aria-label={t('geo_home')}>⌖</button>
          </div>
          {selected && (
            <div className="absolute left-3 bottom-3 w-[min(360px,calc(100%-24px))] max-h-[70%] overflow-auto bg-surface border border-hair rounded-[14px] p-3.5">
              <div className="flex justify-between items-center gap-2">
                <b>{selected.name}</b>
                <button className="ha-btn ha-btn-sm ha-btn-ghost" onClick={() => setMs((p) => ({ ...p, sel: null }))} aria-label={t('geo_close')}>×</button>
              </div>
              <p className="text-xs text-muted my-1">
                <i className="inline-block w-2.5 h-2.5 rounded-full mr-1" style={{ background: CAT_MAP[selected.cat]?.color }} />
                {CAT_MAP[selected.cat] ? t(`cat_${selected.cat}`) : selected.cat} · {t(`st_${selected.st}`)}
              </p>
              <p className="text-sm my-1">
                {selected.addr || t('geo_no_addr')}<br />
                {t('geo_coords')}: {selected.lat.toFixed(5)}, {selected.lon.toFixed(5)}
              </p>
              {selected.desc && <p className="text-xs text-muted">{selected.desc}</p>}
              <p className="text-xs">
                {t('geo_website')}: {selected.site || '—'}<br />
                {t('geo_src_label')}: {selected.src || '—'}<br />
                {t('geo_verified_on')}: {selected.chk || '—'}
              </p>
              {selected.st !== 'demo' && (
                <div className="flex gap-2 mt-2">
                  <Button variant="ghost" className="ha-btn ha-btn-sm ha-btn-ghost" onClick={() => { setEditing({ ...selected }); setEditingNew(false); setFormError(''); }}>
                    {t('geo_edit')}
                  </Button>
                  {selected.id.startsWith('i') || selected.id.startsWith('d') ? null : (
                    <Button variant="ghost" className="ha-btn ha-btn-sm ha-btn-ghost" onClick={() => { if (confirm(t('geo_delete') + '?')) deleteFromDb(selected.id); }}>
                      {t('geo_delete')}
                    </Button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Edit modal */}
      {editing && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-3" onClick={(e) => { if (e.target === e.currentTarget) setEditing(null); }}>
          <div className="ha-card w-[min(560px,100%)] max-h-[92vh] overflow-auto">
            <h3 className="font-semibold mb-2">{editingNew ? t('geo_new') : t('geo_edit_obj')}</h3>
            <label className="ha-label" htmlFor="gn">{t('geo_name')}</label>
            <Input id="gn" className="ha-input" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="ha-label" htmlFor="gcat">{t('geo_category')}</label>
                <select id="gcat" className="ha-input" value={editing.cat} onChange={(e) => setEditing({ ...editing, cat: e.target.value as GeoPoint['cat'] })}>
                  {CATS.map((c) => (
                    <option key={c.key} value={c.key}>{t(`cat_${c.key}`)}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="ha-label" htmlFor="gst2">{t('geo_status')}</label>
                <select id="gst2" className="ha-input" value={editing.st} onChange={(e) => setEditing({ ...editing, st: e.target.value as GeoPoint['st'] })}>
                  <option value="unverified">{t('st_unverified')}</option>
                  <option value="verified">{t('st_verified')}</option>
                </select>
              </div>
            </div>
            <label className="ha-label" htmlFor="ga">{t('geo_address')}</label>
            <Input id="ga" className="ha-input" value={editing.addr} onChange={(e) => setEditing({ ...editing, addr: e.target.value })} />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="ha-label" htmlFor="gla">{t('geo_lat')}</label>
                <Input id="gla" className="ha-input" inputMode="decimal" value={String(editing.lat)} onChange={(e) => setEditing({ ...editing, lat: parseFloat(e.target.value.replace(',', '.')) || 0 })} />
              </div>
              <div>
                <label className="ha-label" htmlFor="glo">{t('geo_lon')}</label>
                <Input id="glo" className="ha-input" inputMode="decimal" value={String(editing.lon)} onChange={(e) => setEditing({ ...editing, lon: parseFloat(e.target.value.replace(',', '.')) || 0 })} />
              </div>
            </div>
            <Button variant="ghost" className="ha-btn ha-btn-sm ha-btn-ghost mt-2" onClick={() => setMs((p) => ({ ...p, pick: true, mode: 'map' }))}>
              {t('geo_pick')}
            </Button>
            <label className="ha-label" htmlFor="gd">{t('geo_desc')}</label>
            <Input id="gd" className="ha-input" value={editing.desc} onChange={(e) => setEditing({ ...editing, desc: e.target.value })} />
            <label className="ha-label" htmlFor="gw2">{t('geo_site')}</label>
            <Input id="gw2" className="ha-input" value={editing.site} onChange={(e) => setEditing({ ...editing, site: e.target.value })} />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="ha-label" htmlFor="gsr">{t('geo_source')}</label>
                <Input id="gsr" className="ha-input" value={editing.src} onChange={(e) => setEditing({ ...editing, src: e.target.value })} />
              </div>
              <div>
                <label className="ha-label" htmlFor="gch">{t('geo_checked')}</label>
                <Input id="gch" type="date" className="ha-input" value={editing.chk} onChange={(e) => setEditing({ ...editing, chk: e.target.value })} />
              </div>
            </div>
            {formError && <p className="text-sm mt-2" style={{ color: 'var(--bad)' }}>{formError}</p>}
            <div className="flex gap-2 mt-3">
              <Button
                className="ha-btn"
                onClick={() => {
                  if (!editing.name.trim()) { setFormError('Укажите название.'); return; }
                  if (!isFinite(editing.lat) || editing.lat < -85 || editing.lat > 85 || !isFinite(editing.lon) || editing.lon < -180 || editing.lon > 180) {
                    setFormError('Укажите корректные координаты (широта −85…85, долгота −180…180).');
                    return;
                  }
                  if (editingNew) saveToDb(editing);
                  else {
                    setDbPoints((prev) => prev.map((p) => (p.id === editing.id ? editing : p)));
                    const supabase = getSupabase();
                    if (!editing.id.startsWith('i') && !editing.id.startsWith('d')) {
                      supabase
                        .from('geo_objects')
                        .update({
                          name: editing.name,
                          category: editing.cat,
                          address: editing.addr,
                          description: editing.desc,
                          site: editing.site,
                          source_name: editing.src,
                          lat: editing.lat,
                          lon: editing.lon,
                          checked_at: editing.chk || null,
                          status: editing.st,
                        })
                        .eq('id', editing.id)
                        .then(({ error }) => { if (error) setNote('Не удалось обновить объект: ' + error.message); });
                    }
                    setEditing(null);
                  }
                }}
              >
                {t('geo_save')}
              </Button>
              <Button variant="ghost" className="ha-btn ha-btn-ghost" onClick={() => setEditing(null)}>{t('geo_cancel')}</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
