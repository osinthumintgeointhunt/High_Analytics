'use client';

import { useEffect, useMemo, useState } from 'react';
import { CATS, CAT_MAP, STATUS_LABEL, type CatKey } from '@/lib/geo';
import { getSupabase } from '@/lib/supabase/client';
import { useI18n } from '@/lib/i18n';
import { downloadFile } from '@/lib/radar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

type DirRow = {
  id: string;
  name: string;
  category: string;
  address: string;
  site: string;
  source_name: string;
  source_url: string;
  checked_at: string | null;
  status: 'unverified' | 'verified' | 'demo';
};

export function DirectoryView() {
  const { t } = useI18n();
  const [rows, setRows] = useState<DirRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const [favorites, setFavorites] = useState<Record<string, boolean>>(() => {
    if (typeof window === 'undefined') return {};
    try {
      return JSON.parse(window.localStorage.getItem('ha_fav') ?? '{}');
    } catch {
      return {};
    }
  });

  useEffect(() => {
    getSupabase()
      .from('geo_objects')
      .select('id, name, category, address, site, source_name, source_url, checked_at, status')
      .limit(1000)
      .then(({ data, error }) => {
        if (error) setError(t('dir_load_err') + error.message);
        else setRows(data ?? []);
        setLoading(false);
      });
  }, []);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return rows.filter(
      (r) =>
        (!cat || r.category === cat) &&
        (!query || (r.name + ' ' + r.address).toLowerCase().includes(query))
    );
  }, [rows, q, cat]);

  const toggleFav = (id: string) => {
    setFavorites((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      window.localStorage.setItem('ha_fav', JSON.stringify(next));
      return next;
    });
  };

  const exportCsv = () => {
    const esc = (v: unknown) => {
      const s = String(v ?? '');
      return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const header = 'name,category,address,lat,lon,site,source,checked,status';
    const lines = filtered.map((r) =>
      [r.name, CAT_MAP[r.category]?.label ?? r.category, r.address, r.site, r.source_name, r.checked_at ?? '', t(STATUS_LABEL[r.status])]
        .map(esc)
        .join(',')
    );
    downloadFile('directory.csv', '\uFEFF' + [header, ...lines].join('\r\n'), 'text/csv;charset=utf-8');
  };

  return (
    <div>
      <div className="flex flex-wrap gap-2 items-center mb-4">
        <Input
          type="search"
          className="ha-input flex-1 min-w-[220px]"
          placeholder={t('geo_search')}
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <select className="ha-input w-auto" value={cat} onChange={(e) => setCat(e.target.value)} aria-label={t('geo_category')}>
          <option value="">{t('dir_all_cats')}</option>
          {CATS.map((c) => (
            <option key={c.key} value={c.key}>{t(`cat_${c.key}`)}</option>
          ))}
        </select>
        <Button variant="ghost" className="ha-btn ha-btn-sm ha-btn-ghost" onClick={exportCsv}>{t('geo_export_csv')}</Button>
      </div>

      {error && <p className="text-sm mb-3" style={{ color: 'var(--bad)' }}>{error}</p>}
      {loading && <p className="text-muted">{t('c_loading')}</p>}
      {!loading && !filtered.length && <p className="text-muted">{t('dir_no_results')}</p>}

      <div className="grid md:grid-cols-2 gap-3">
        {filtered.slice(0, 100).map((r) => (
          <div key={r.id} className="ha-card">
            <div className="flex items-start justify-between gap-2">
              <b>{r.name}</b>
              <div className="flex items-center gap-2">
                {r.status === 'demo' && <span className="ha-badge-demo">DEMO</span>}
                <button className="text-lg" onClick={() => toggleFav(r.id)} aria-label={t('dir_fav')}>
                  {favorites[r.id] ? '★' : '☆'}
                </button>
              </div>
            </div>
            <p className="text-sm text-muted my-1">
              <i className="inline-block w-2.5 h-2.5 rounded-full mr-1" style={{ background: CAT_MAP[r.category]?.color }} />
              {CAT_MAP[r.category]?.label ?? r.category} · {t(STATUS_LABEL[r.status])}
            </p>
            {r.address && <p className="text-sm">{r.address}</p>}
            {(r.source_name || r.source_url) && (
              <p className="text-xs text-muted mt-1">
                {t('dir_source')}: {r.source_url ? (
                  <a href={r.source_url} target="_blank" rel="noopener noreferrer" className="text-accent break-all">{r.source_name || r.source_url}</a>
                ) : (
                  r.source_name
                )}
                {r.checked_at ? ` · ${r.checked_at}` : ''}
              </p>
            )}
          </div>
        ))}
      </div>
      {filtered.length > 100 && <p className="text-sm text-muted mt-3">{t('geo_first100')}</p>}
    </div>
  );
}
