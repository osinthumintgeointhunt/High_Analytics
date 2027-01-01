'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/supabase/auth';
import { getSupabase } from '@/lib/supabase/client';
import { useI18n } from '@/lib/i18n';

export function DashboardView() {
  const { user, loading } = useAuth();
  const { t } = useI18n();
  const [stats, setStats] = useState<{ label: string; value: number | string; href: string; demo?: boolean }[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (loading) return;
    const supabase = getSupabase();
    (async () => {
      const out: typeof stats = [];
      if (user) {
        const { count, error } = await supabase
          .from('studies')
          .select('*', { count: 'exact', head: true });
        if (error) setError(error.message);
        out.push({ label: t('db_my_studies'), value: count ?? 0, href: '/library' });
      } else {
        out.push({ label: t('db_my_studies'), value: t('db_signin'), href: '/auth/login' });
      }
      const { count: gc } = await supabase.from('geo_objects').select('*', { count: 'exact', head: true });
      out.push({ label: t('db_geo_public'), value: gc ?? 0, href: '/geo' });
      out.push({ label: t('db_geo_demo'), value: 36, href: '/geo', demo: true });
      out.push({ label: 'Procurement Radar', value: 'DEMO', href: '/procurement', demo: true });
      out.push({ label: 'Partnership Radar', value: 'DEMO', href: '/partnership', demo: true });
      out.push({ label: 'Counterparty Radar', value: 'DEMO', href: '/counterparty', demo: true });
      out.push({ label: 'Risk Intelligence', value: 'DEMO', href: '/risk', demo: true });
      out.push({ label: t('db_library'), value: user ? t('db_open') : t('db_signin'), href: '/library' });
      setStats(out);
    })();
  }, [user, loading, t]);

  return (
    <div>
      <p className="text-muted mb-4">{t('db_overview')}</p>
      {error && <p className="text-sm mb-3" style={{ color: 'var(--bad)' }}>{error}</p>}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="ha-card hover:border-accent transition-colors">
            <div className="text-xs text-muted">{s.label}</div>
            <div className="text-3xl font-extrabold my-1">{s.value}</div>
            {s.demo && <span className="ha-badge-demo">DEMO</span>}
            <span className="block text-xs text-accent mt-2">{t('db_open_arrow')}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
