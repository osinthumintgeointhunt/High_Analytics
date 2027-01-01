'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getSupabase } from '@/lib/supabase/client';
import { useAuth } from '@/lib/supabase/auth';
import { useI18n } from '@/lib/i18n';
import { Button } from '@/components/ui/button';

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

export function LibraryView() {
  const { user, loading } = useAuth();
  const { t } = useI18n();
  const [rows, setRows] = useState<LibRow[]>([]);
  const [loadingLib, setLoadingLib] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (loading) return;
    if (!user) {
      setLoadingLib(false);
      return;
    }
    getSupabase()
      .from('studies')
      .select('id, title, city, company_name, is_demo, created_at, updated_at, companies(position, name)')
      .order('updated_at', { ascending: false })
      .then(({ data, error }) => {
        if (error) setError(t('ac_err_load') + error.message);
        else setRows((data ?? []) as unknown as LibRow[]);
        setLoadingLib(false);
      });
  }, [user, loading, t]);

  if (!loading && !user) {
    return (
      <div className="ha-card max-w-[520px]">
        <p>{t('lb_need_login')}</p>
        <div className="flex gap-2 mt-3">
          <Link href="/auth/login" className="ha-btn ha-btn-sm">{t('auth_login_btn')}</Link>
          <Link href="/auth/register" className="ha-btn ha-btn-sm ha-btn-ghost">{t('auth_register_link')}</Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      {error && <p className="text-sm" style={{ color: 'var(--bad)' }}>{error}</p>}
      {loadingLib && <p className="text-muted">{t('c_loading')}</p>}
      {!loadingLib && !rows.length && <p className="text-muted">{t('ac_none')}</p>}
      {rows.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm border-collapse">
            <thead>
              <tr>
                {[t('ac_col_title'), t('lb_col_created'), t('c_reg'), t('ac_col_competitors'), t('ac_col_updated'), ''].map((h, i) => (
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
                  <td className="p-2 border-b border-hair">{new Date(r.created_at).toLocaleDateString('ru-RU')}</td>
                  <td className="p-2 border-b border-hair">{r.city || '—'}</td>
                  <td className="p-2 border-b border-hair">{Math.max(0, r.companies.length - 1)}</td>
                  <td className="p-2 border-b border-hair">{new Date(r.updated_at).toLocaleString('ru-RU')}</td>
                  <td className="p-2 border-b border-hair">
                    <Link href={`/radar?study=${r.id}`} className="ha-btn ha-btn-sm ha-btn-ghost">{t('ac_open')}</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
