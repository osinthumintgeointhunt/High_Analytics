import './globals.css';
import type { Metadata } from 'next';
import { Manrope } from 'next/font/google';
import { ThemeProvider } from '@/lib/theme';
import { I18nProvider } from '@/lib/i18n';
import { AuthProvider } from '@/lib/supabase/auth';
import { AppShell } from '@/components/app-shell';

const manrope = Manrope({ subsets: ['latin', 'cyrillic'], variable: '--font-manrope' });

export const metadata: Metadata = {
  title: {
    default: 'High Analytics — Market & Competitor Radar',
    template: '%s · High Analytics',
  },
  description:
    'Аналитическая платформа для бизнеса: Market Radar сравнивает конкурентов по 8 показателям, Business GeoRadar показывает карту объектов, есть каталог компаний. Демо-данные помечены DEMO.',
  keywords: [
    'анализ конкурентов',
    'Market Radar',
    'бизнес-аналитика',
    'GeoRadar',
    'каталог компаний',
  ],
  openGraph: {
    title: 'High Analytics — Market & Competitor Radar',
    description:
      'Аналитическая платформа: сравнение конкурентов, гео-карта объектов, каталог компаний.',
    type: 'website',
  },
  viewport: {
    width: 'device-width',
    initialScale: 1,
    viewportFit: 'cover',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className={manrope.variable} suppressHydrationWarning>
      <body>
        <ThemeProvider>
          <I18nProvider>
            <AuthProvider>
              <AppShell>{children}</AppShell>
            </AuthProvider>
          </I18nProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
