'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { getSupabase } from '@/lib/supabase/client';
import { useAuth } from '@/lib/supabase/auth';
import { useI18n } from '@/lib/i18n';
import { downloadFile, type StudyState } from '@/lib/radar';
import { SignOutButton } from '@/components/auth-forms';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

type LibRow = {
  id: string;
  title: string;
  city: string;
  company_name: string;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
  companies: { position: number; name: string }[];
};

export function AccountView() {
  const { user, profile, loading } = useAuth();
  const { t } = useI18n();
  const router = useRouter();
  const [rows, setRows] = useState<LibRow[]>([]);
  const [loadingLib, setLoadingLib] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('studies')
      .select('id, title, city, company_name, is_demo, created_at, updated_at, companies(position, name)')
      .order('updated_at', { ascending: false });
    if (error) setError(t('ac_err_load') + error.message);
    else setRows((data ?? []) as unknown as LibRow[]);
    setLoadingLib(false);
  }, [t]);

  useEffect(() => {
    if (!loading && user) load();
    else if (!loading) setLoadingLib(false);
  }, [user, loading, load]);

  if (loading) return <p className="text-muted">{t('c_loading')}</p>;

  if (!user) {
    return (
      <div className="ha-card max-w-[520px]">
        <p>{t('ac_need_login')}</p>
        <div className="flex gap-2 mt-3">
          <Link href="/auth/login" className="ha-btn ha-btn-sm">{t('auth_login_btn')}</Link>
          <Link href="/auth/register" className="ha-btn ha-btn-sm ha-btn-ghost">{t('auth_register_link')}</Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="ha-card mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <b>{profile?.display_name || user.email}</b>
          <p className="text-sm text-muted">{user.email} · {t('ac_role')}: {profile?.role ?? 'user'}</p>
        </div>
        <SignOutButton />
      </div>

      <h2 className="text-xl font-semibold mb-3">{t('ac_mine')}</h2>
      {error && <p className="text-sm" style={{ color: 'var(--bad)' }}>{error}</p>}
      {loadingLib && <p className="text-muted">{t('c_loading')}</p>}
      {!loadingLib && !rows.length && <p className="text-muted">{t('ac_none')}</p>}
      {rows.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm border-collapse">
            <thead>
              <tr>
                {[t('ac_col_title'), t('c_reg'), t('ac_col_competitors'), t('ac_col_updated'), ''].map((h, i) => (
                  <th key={i} className="text-left p-2 border-b border-hair text-muted font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="p-2 border-b border-hair">
                    {r.title} {r.is_demo && <span className="ha-badge-demo">DEMO</span>}
                  </td>
                  <td className="p-2 border-b border-hair">{r.city || '—'}</td>
                  <td className="p-2 border-b border-hair">{Math.max(0, r.companies.length - 1)}</td>
                  <td className="p-2 border-b border-hair">{new Date(r.updated_at).toLocaleString('ru-RU')}</td>
                  <td className="p-2 border-b border-hair whitespace-nowrap">
                    <Button variant="ghost" className="ha-btn ha-btn-sm ha-btn-ghost mr-1" onClick={() => router.push(`/radar?study=${r.id}`)}>
                      {t('ac_open')}
                    </Button>
                    <Button
                      variant="ghost"
                      className="ha-btn ha-btn-sm ha-btn-ghost mr-1"
                      onClick={async () => {
                        const supabase = getSupabase();
                        const { data } = await supabase.from('studies').select('*, companies:study_companies(*)').eq('id', r.id).maybeSingle();
                        if (data) {
                          downloadFile(`study-${r.id}.json`, JSON.stringify(data, null, 1), 'application/json');
                        }
                      }}
                    >
                      {t('c_export')}
                    </Button>
                    <Button
                      variant="ghost"
                      className="ha-btn ha-btn-sm ha-btn-ghost"
                      onClick={async () => {
                        if (!confirm(t('ac_del_confirm'))) return;
                        const supabase = getSupabase();
                        const { error } = await supabase.from('studies').delete().eq('id', r.id);
                        if (error) setError(t('ac_del_err') + error.message);
                        else load();
                      }}
                    >
                      {t('c_delete')}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <h2 className="text-xl font-semibold mt-8 mb-3">{t('ac_profile')}</h2>
      <div className="ha-card max-w-[460px]">
        <label className="ha-label" htmlFor="dn">{t('ac_display_name')}</label>
        <Input id="dn" className="ha-input" defaultValue={profile?.display_name ?? ''} onBlur={async (e) => {
          const supabase = getSupabase();
          await supabase.from('profiles').update({ display_name: e.target.value }).eq('id', user.id);
        }} />
        <p className="text-xs text-muted mt-2">{t('ac_blur_hint')}</p>
      </div>
    </div>
  );
}
