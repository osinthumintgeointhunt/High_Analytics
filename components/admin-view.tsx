'use client';

import { useCallback, useEffect, useState } from 'react';
import { getSupabase } from '@/lib/supabase/client';
import { useAuth } from '@/lib/supabase/auth';
import { useI18n } from '@/lib/i18n';
import { Button } from '@/components/ui/button';

type AdminUser = {
  id: string;
  email: string | null;
  display_name: string | null;
  role: string;
  is_disabled: boolean;
  created_at: string;
  studies_count: number;
  geo_count: number;
};

type Stats = {
  users_count: number;
  studies_count: number;
  companies_count: number;
  geo_objects_count: number;
  leads_count: number;
  demo_studies_count: number;
};

type Lead = {
  id: string;
  name: string;
  email: string;
  company: string | null;
  topic: string | null;
  message: string;
  created_at: string;
};

const SOURCES = [
  { name: 'OpenStreetMap Overpass API', status: 'connected', note: 'Без ключа' },
  { name: 'Esri / OSM / OpenTopoMap tiles', status: 'connected', note: 'Без ключа' },
  { name: 'ЕГРЮЛ / ФНС', status: 'planned', note: 'Требуется ключ' },
  { name: 'zakupki.gov.ru', status: 'planned', note: 'Требуется ключ' },
  { name: 'Росстат', status: 'planned', note: 'Требуется ключ' },
];

const fmt = (d: string) => new Date(d).toLocaleString();

export function AdminView() {
  const { user, profile } = useAuth();
  const { t } = useI18n();
  const [tab, setTab] = useState<'stats' | 'users' | 'leads' | 'sources'>('stats');
  const [stats, setStats] = useState<Stats | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [err, setErr] = useState('');
  const [note, setNote] = useState('');

  const load = useCallback(async () => {
    setErr('');
    const supabase = getSupabase();
    const [s, u, l] = await Promise.all([
      supabase.rpc('admin_platform_stats'),
      supabase.rpc('admin_list_users'),
      supabase.rpc('admin_list_leads'),
    ]);
    if (s.error || u.error || l.error) {
      setErr(
        t('ad_load_error') + ' ' +
          [s.error, u.error, l.error].filter(Boolean).map((e) => (e as { message: string }).message).join(' ')
      );
      return;
    }
    setStats(s.data?.[0] ?? null);
    setUsers(u.data ?? []);
    setLeads(l.data ?? []);
  }, []);

  useEffect(() => {
    if (profile?.role === 'owner') load();
  }, [profile, load]);

  const toggleUser = async (u: AdminUser) => {
    setNote(t('c_loading'));
    const supabase = getSupabase();
    const { data: sess } = await supabase.auth.getSession();
    const token = sess.session?.access_token;
    if (!token) {
      setNote(t('auth_login_error'));
      return;
    }
    const fnUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? 'https://gfpyjjhwwkcwigxdymlp.supabase.co') + '/functions/v1/admin-set-user-disabled';
    let resp: Response;
    try {
      resp = await fetch(fnUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ target: u.id, disabled: !u.is_disabled }),
      });
    } catch {
      setNote(t('ct_err_send'));
      return;
    }
    const json = await resp.json().catch(() => ({} as { error?: string }));
    if (!resp.ok || !json.ok) {
      setNote(t('ad_disable_error') + (json.error || `HTTP ${resp.status}`));
      return;
    }
    setNote(u.is_disabled ? t('ad_enabled_note') : t('ad_disabled_note'));
    load();
  };

  if (!user) {
    return <p className="text-muted">{t('ad_need_owner')}</p>;
  }
  if (profile === null) {
    return <p className="text-muted">{t('c_loading')}</p>;
  }
  if (profile.role !== 'owner') {
    return <p className="text-muted">{t('ad_forbidden')}</p>;
  }

  const isOwner = profile.role === 'owner';

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-4">
        {(
          [
            ['stats', 'Статистика'],
            ['users', 'Пользователи'],
            ['leads', 'Заявки'],
            ['sources', 'Источники'],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            className={`px-4 min-h-[40px] text-sm font-semibold border rounded-[10px] transition-colors ${
              tab === k ? 'bg-accent text-[#06201F] border-accent' : 'bg-surface text-main border-hair'
            }`}
          >
            {t(k === 'stats' ? 'ad_tab_stats' : k === 'users' ? 'ad_tab_users' : k === 'leads' ? 'ad_tab_leads' : 'ad_tab_sources')}
          </button>
        ))}
        <Button variant="ghost" className="ha-btn ha-btn-sm ha-btn-ghost ml-auto" onClick={load}>
          {t('c_refresh')}
        </Button>
      </div>

      {err && <p className="text-sm mb-3" style={{ color: 'var(--bad)' }}>{err}</p>}
      {note && <p className="text-sm mb-3 text-muted">{note}</p>}

      {!isOwner ? null : tab === 'stats' && (
        <div className="grid gap-3" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))' }}>
          {stats ? (
            (
              [
                [t('ad_stat_users'), stats.users_count],
                [t('ad_stat_studies'), stats.studies_count],
                [t('ad_stat_companies'), stats.companies_count],
                [t('ad_stat_geo'), stats.geo_objects_count],
                [t('ad_stat_leads'), stats.leads_count],
                [t('ad_stat_demo'), stats.demo_studies_count],
              ] as const
            ).map(([label, v]) => (
              <div key={label} className="ha-card">
                <div className="text-sm text-muted">{label}</div>
                <div className="text-3xl font-extrabold">{v}</div>
              </div>
            ))
          ) : (
            <p className="text-muted">{t('c_loading')}</p>
          )}
        </div>
      )}

      {tab === 'users' && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm" style={{ minWidth: 640 }}>
            <thead>
              <tr className="text-muted">
                <th className="text-left py-2 pr-3 font-semibold">{t('ad_col_email')}</th>
                <th className="text-left py-2 pr-3 font-semibold">{t('ad_col_role')}</th>
                <th className="text-left py-2 pr-3 font-semibold">{t('ad_col_created')}</th>
                <th className="text-right py-2 px-3 font-semibold">{t('ad_col_studies')}</th>
                <th className="text-right py-2 px-3 font-semibold">{t('ad_col_geo')}</th>
                <th className="py-2 font-semibold">{t('c_status')}</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-t border-hair">
                  <td className="py-2 pr-3">{u.email ?? u.id}</td>
                  <td className="py-2 pr-3">{u.role === 'owner' ? t('ad_role_owner') : t('ad_role_user')}</td>
                  <td className="py-2 pr-3 text-muted">{fmt(u.created_at)}</td>
                  <td className="py-2 px-3 text-right">{u.studies_count}</td>
                  <td className="py-2 px-3 text-right">{u.geo_count}</td>
                  <td className="py-2 text-center">
                    {u.id === user.id ? (
                      <span className="text-muted text-xs">{t('ad_this_is_you')}</span>
                    ) : (
                      <Button variant="ghost" className="ha-btn ha-btn-sm ha-btn-ghost" onClick={() => toggleUser(u)}>
                        {u.is_disabled ? t('ad_enable') : t('ad_disable')}
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
              {!users.length && (
                <tr>
                  <td colSpan={6} className="py-4 text-muted">{t('ad_users_none')}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'leads' && (
        <div className="flex flex-col gap-3">
          {leads.map((l) => (
            <div key={l.id} className="ha-card">
              <b>{l.name}</b> <span className="text-muted text-sm">· {l.email}{l.company ? ` · ${l.company}` : ''}</span>
              <div className="text-sm text-muted mt-1">{l.topic}</div>
              <p className="text-sm mt-1">{l.message}</p>
              <div className="text-xs text-muted mt-1">{fmt(l.created_at)}</div>
            </div>
          ))}
          {!leads.length && <p className="text-muted">{t('ad_leads_none')}</p>}
        </div>
      )}

      {tab === 'sources' && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm" style={{ minWidth: 560 }}>
            <thead>
              <tr className="text-muted">
                <th className="text-left py-2 pr-3 font-semibold">{t('ad_col_source')}</th>
                <th className="text-left py-2 pr-3 font-semibold">{t('ad_col_status')}</th>
                <th className="text-left py-2 font-semibold">{t('ad_col_note')}</th>
              </tr>
            </thead>
            <tbody>
              {SOURCES.map((s) => (
                <tr key={s.name} className="border-t border-hair">
                  <td className="py-2 pr-3">{s.name}</td>
                  <td className="py-2 pr-3" style={{ color: s.status === 'connected' ? 'var(--ok)' : 'var(--m)' }}>
                    {s.status === 'connected' ? t('ad_st_connected') : t('ad_st_planned')}
                  </td>
                  <td className="py-2 text-muted">{s.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
