'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { useTheme } from '@/lib/theme';
import { useI18n, LangSwitch } from '@/lib/i18n';

function MtBanner() {
  const { lang, t } = useI18n();
  const [hidden, setHidden] = useState(false);
  const dismissed = typeof window !== 'undefined' && window.localStorage.getItem('ha_mt_dismissed') === '1';
  const msg = t('mt');
  if (hidden || dismissed || !msg) return null;
  return (
    <div className="border-b border-hair" style={{ background: 'var(--surface2, transparent)' }}>
      <div className="mx-auto max-w-[1100px] px-5 py-2 flex items-center gap-3 text-xs text-muted">
        <span className="flex-1">{msg}</span>
        <button
          className="text-accent whitespace-nowrap font-semibold"
          onClick={() => {
            window.localStorage.setItem('ha_mt_dismissed', '1');
            setHidden(true);
          }}
        >
          {t('mt_dismiss')}
        </button>
      </div>
    </div>
  );
}
import { useAuth } from '@/lib/supabase/auth';
import { Button } from '@/components/ui/button';

const NAV = [
  { href: '/dashboard', label: 'nav_dashboard' },
  { href: '/radar', label: 'nav_radar' },
  { href: '/geo', label: 'nav_geo' },
  { href: '/directory', label: 'nav_directory' },
  { href: '/procurement', label: 'nav_procurement', demo: true },
  { href: '/partnership', label: 'nav_partnership', demo: true },
  { href: '/counterparty', label: 'nav_counterparty', demo: true },
  { href: '/risk', label: 'nav_risk', demo: true },
  { href: '/library', label: 'nav_library' },
  { href: '/sources', label: 'nav_sources' },
  { href: '/sources/import', label: 'nav_import' },
  { href: '/how', label: 'nav_how' },
  { href: '/about', label: 'nav_about' },
  { href: '/contact', label: 'nav_contact' },
  { href: '/admin', label: 'nav_admin', owner: true },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { theme, toggle } = useTheme();
  const { user, profile, loading } = useAuth();
  const { t } = useI18n();
  const [open, setOpen] = useState(false);

  const visible = NAV.filter((n) => !n.owner || profile?.role === 'owner');
  const main = visible.filter((n) => !n.demo).slice(0, 6);
  const more = visible.slice(6);

  return (
    <div className="min-h-screen flex flex-col">
      <MtBanner />
      <header
        className="sticky top-0 z-40 border-b border-hair backdrop-blur"
        style={{ background: 'color-mix(in srgb, var(--bg) 88%, transparent)' }}
      >
        <div className="mx-auto max-w-[1100px] px-5 flex items-center gap-4 h-14">
          <Link href="/" className="font-extrabold tracking-[0.18em] text-main whitespace-nowrap">
            HIGH <span className="text-accent">ANALYTICS</span>
          </Link>

          <nav className="hidden lg:flex items-center gap-1 flex-1 overflow-x-auto">
            {main.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className={`px-3 py-2 rounded-lg text-sm whitespace-nowrap transition-colors ${
                  pathname === n.href
                    ? 'text-main bg-surface2'
                    : 'text-muted hover:text-main hover:bg-surface2'
                }`}
              >
                {t(n.label)}
              </Link>
            ))}
            {more.length > 0 && (
              <div className="relative group">
                <button className="px-3 py-2 rounded-lg text-sm text-muted hover:text-main hover:bg-surface2 whitespace-nowrap">
                  {t('nav_more')} ▾
                </button>
                <div className="absolute right-0 top-full hidden group-hover:block pt-1 z-50">
                  <div className="bg-surface border border-hair rounded-xl shadow-lg py-2 min-w-[220px]">
                    {more.map((n) => (
                      <Link
                        key={n.href}
                        href={n.href}
                        className="flex items-center justify-between px-4 py-2 text-sm text-muted hover:text-main hover:bg-surface2"
                      >
                        {t(n.label)}
                        {n.demo && <span className="ha-badge-demo">DEMO</span>}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <LangSwitch />
            <button
              onClick={toggle}
              aria-label={t('nav_theme')}
              className="p-2 rounded-lg text-muted hover:text-main hover:bg-surface2"
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            {!loading && user ? (
              <Button asChild variant="ghost" className="ha-btn-sm border border-hair">
                <Link href="/account">{t('nav_account')}</Link>
              </Button>
            ) : (
              !loading && (
                <Button asChild className="ha-btn ha-btn-sm">
                  <Link href="/auth/login">{t('nav_signin')}</Link>
                </Button>
              )
            )}
            <button
              className="lg:hidden p-2 rounded-lg text-muted hover:text-main"
              onClick={() => setOpen(!open)}
              aria-label={t('nav_menu')}
            >
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {open && (
          <nav className="lg:hidden border-t border-hair bg-surface px-4 py-3 flex flex-col gap-1">
            {visible.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                onClick={() => setOpen(false)}
                className={`flex items-center justify-between px-3 py-2 rounded-lg text-sm ${
                  pathname === n.href ? 'text-main bg-surface2' : 'text-muted'
                }`}
              >
                {t(n.label)}
                {n.demo && <span className="ha-badge-demo">DEMO</span>}
              </Link>
            ))}
          </nav>
        )}
      </header>

      <main key={pathname} className="ha-page flex-1">{children}</main>

      <footer className="border-t border-hair py-6 text-muted text-sm">
        <div className="mx-auto max-w-[1100px] px-5 flex flex-wrap gap-4 justify-between">
          <span>© High Analytics</span>
          <div className="flex gap-4">
            <Link href="/privacy" className="hover:text-main">
              {t('footer_privacy')}
            </Link>
            <Link href="/terms" className="hover:text-main">
              {t('footer_terms')}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
