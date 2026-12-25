'use client';

import { useState } from 'react';
import { CATS, type CatKey } from '@/lib/geo';
import { getSupabase } from '@/lib/supabase/client';
import { useAuth } from '@/lib/supabase/auth';
import { useI18n } from '@/lib/i18n';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

type Found = {
  osm_id: number;
  name: string;
  lat: number;
  lon: number;
  addr: string;
  site: string;
  phone: string;
};

export function SourceImport() {
  const { user } = useAuth();
  const { t } = useI18n();
  const [cat, setCat] = useState<CatKey>('rest');
  const [bbox, setBbox] = useState({ south: 54.64, west: 20.35, north: 54.75, east: 20.6 });
  const [found, setFound] = useState<Found[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchOverpass = async () => {
    setError('');
    setNote('');
    setFound(null);
    setBusy(true);
    try {
      const res = await fetch('/api/sources/overpass', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cat, ...bbox }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || t('im_err_source'));
      } else if (Array.isArray(json.objects)) {
        setFound(json.objects);
        setNote(t('im_received').replace('{n}', String(json.objects.length)).replace('{src}', json.source).replace('{lic}', json.license));
      } else {
        setError(t('im_err_unexpected'));
      }
    } catch {
      setError(t('im_err_net'));
    }
    setBusy(false);
  };

  const saveAll = async () => {
    if (!user) {
      setError(t('im_need_auth'));
      return;
    }
    if (!found?.length) return;
    setSaving(true);
    setError('');
    const supabase = getSupabase();
    const now = new Date().toISOString().slice(0, 10);
    const candidates = found.slice(0, 200);
    const candidateUrls = candidates.map((f) => `https://www.openstreetmap.org/node/${f.osm_id}`);
    const { data: existing, error: exErr } = await supabase
      .from('geo_objects')
      .select('source_url')
      .in('source_url', candidateUrls);
    if (exErr) {
      setSaving(false);
      setError(t('im_dupe_check_err') + exErr.message);
      return;
    }
    const known = new Set((existing ?? []).map((r) => r.source_url));
    const fresh = candidates.filter((f) => !known.has(`https://www.openstreetmap.org/node/${f.osm_id}`));
    let saved = 0;
    for (const f of fresh) {
      const { data, error } = await supabase
        .from('geo_objects')
        .insert({
          name: f.name,
          category: cat,
          address: f.addr,
          site: f.site || f.phone,
          source_name: 'OpenStreetMap (Overpass API)',
          source_url: `https://www.openstreetmap.org/node/${f.osm_id}`,
          lat: f.lat,
          lon: f.lon,
          checked_at: now,
          status: 'unverified',
          visibility: 'public',
        })
        .select('id')
        .maybeSingle();
      if (!error && data) saved++;
    }
    setSaving(false);
    const skipped = candidates.length - fresh.length;
    setNote(
      t('im_saved')
        .replace('{saved}', String(saved))
        .replace('{total}', String(found.length))
        .replace('{skipped}', String(skipped))
    );
    setFound(null);
  };

  return (
    <div className="ha-card max-w-[720px]">
      <p className="text-sm text-muted">{t('im_desc')}</p>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-3">
        <div>
          <label className="ha-label" htmlFor="si-s">{t('im_south')}</label>
          <Input id="si-s" className="ha-input" inputMode="decimal" value={bbox.south} onChange={(e) => setBbox({ ...bbox, south: +e.target.value })} />
        </div>
        <div>
          <label className="ha-label" htmlFor="si-w">{t('im_west')}</label>
          <Input id="si-w" className="ha-input" inputMode="decimal" value={bbox.west} onChange={(e) => setBbox({ ...bbox, west: +e.target.value })} />
        </div>
        <div>
          <label className="ha-label" htmlFor="si-n">{t('im_north')}</label>
          <Input id="si-n" className="ha-input" inputMode="decimal" value={bbox.north} onChange={(e) => setBbox({ ...bbox, north: +e.target.value })} />
        </div>
        <div>
          <label className="ha-label" htmlFor="si-e">{t('im_east')}</label>
          <Input id="si-e" className="ha-input" inputMode="decimal" value={bbox.east} onChange={(e) => setBbox({ ...bbox, east: +e.target.value })} />
        </div>
      </div>
      <label className="ha-label" htmlFor="si-cat">{t('geo_category')}</label>
      <select id="si-cat" className="ha-input" value={cat} onChange={(e) => setCat(e.target.value as CatKey)}>
        {CATS.map((c) => (
          <option key={c.key} value={c.key}>{t(`cat_${c.key}`)}</option>
        ))}
      </select>
      <div className="flex flex-wrap gap-2 mt-4">
        <Button className="ha-btn" onClick={fetchOverpass} disabled={busy}>
          {busy ? t('c_loading') : t('im_fetch')}
        </Button>
        {found && found.length > 0 && (
          <Button className="ha-btn" onClick={saveAll} disabled={saving}>
            {saving ? t('im_saving') : t('im_save_n').replace('{n}', String(Math.min(found.length, 200)))}
          </Button>
        )}
      </div>
      {error && <p className="text-sm mt-3" style={{ color: 'var(--bad)' }}>{error}</p>}
      {note && <p className="text-sm text-muted mt-3">{note}</p>}
      {found && found.length > 0 && (
        <div className="overflow-auto max-h-[320px] mt-4 border border-hair rounded-[10px]">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr>
                {[t('im_col_name'), t('im_col_addr'), t('im_col_coords')].map((h) => (
                  <th key={h} className="text-left p-2 border-b border-hair text-muted font-medium sticky top-0 bg-surface">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {found.slice(0, 100).map((f) => (
                <tr key={f.osm_id}>
                  <td className="p-2 border-b border-hair">{f.name}</td>
                  <td className="p-2 border-b border-hair">{f.addr || '—'}</td>
                  <td className="p-2 border-b border-hair">{f.lat.toFixed(5)}, {f.lon.toFixed(5)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
