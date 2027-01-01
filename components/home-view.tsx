'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/supabase/auth';
import { demoStudy, computeIndexes, METRICS, METRIC_KEYS, COLORS } from '@/lib/radar';
import { RadarChart, RadarLegend } from '@/components/radar-charts';
import { useI18n } from '@/lib/i18n';
import { makeDemoPoints } from '@/lib/geo';

export function HomeView() {
  const { user } = useAuth();
  const { t } = useI18n();
  const [stats, setStats] = useState({ studies: null as number | null, objects: null as number | null });

  useEffect(() => {
    getSupabaseSafe();
    async function getSupabaseSafe() {
      const { getSupabase } = await import('@/lib/supabase/client');
      const supabase = getSupabase();
      const [{ count: sc }, { count: gc }] = await Promise.all([
        supabase.from('demo_studies').select('*', { count: 'exact', head: true }),
        supabase.from('geo_objects').select('*', { count: 'exact', head: true }),
      ]);
      setStats({ studies: sc, objects: gc });
    }
  }, []);

  const demo = demoStudy();
  const indexes = computeIndexes(demo);

  return (
    <div>
      <div className="grid md:grid-cols-[1.1fr_.9fr] gap-8 items-center py-10">
        <div>
          <span className="ha-tag">Market & Competitor Radar</span>
          <h1 className="text-[clamp(38px,8vw,84px)] leading-none tracking-tight font-extrabold mt-4 mb-3">
            HIGH ANALYTICS
          </h1>
          <p className="text-2xl mb-2">{t('hm_tagline')}</p>
          <p className="text-lg text-muted max-w-[62ch]">{t('hm_intro')}</p>
          <div className="flex flex-wrap gap-3 mt-6">
            <Link href="/radar" className="ha-btn">{t('hm_start')}</Link>
            <Link href="/radar" className="ha-btn ha-btn-ghost">{t('hm_demo')}</Link>
          </div>
        </div>
        <div className="ha-card">
          <div className="flex justify-between items-center mb-2">
            <b>{t('hm_example')}</b>
            <span className="ha-tag">{t('hm_demo_data')}</span>
          </div>
          <RadarChart companies={demo.companies} shorts={Object.fromEntries(METRICS.map((m) => [m.key, t(`ms_${m.key}`)]))} ariaChart={t('rd_chart_aria')} />
          <RadarLegend companies={demo.companies} unnamed={t('rd_unnamed')} />
          <p className="text-xs text-muted mt-2">{t('hm_demo_note').replace('{n}', indexes.map((v) => v.toFixed(1)).join(', '))}</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4 my-6">
        <div className="ha-card">
          <h3 className="font-semibold mb-2">Что позволяет делать High Analytics</h3>
          <ul className="list-disc pl-5 text-muted">
            <li>Анализировать конкурентную среду</li>
            <li>Сравнивать компании по ключевым показателям</li>
            <li>Оценивать собственное позиционирование</li>
            <li>Выявлять преимущества, слабые места и точки роста</li>
            <li>Получать структурированные выводы</li>
          </ul>
        </div>
        <div className="ha-card">
          <h3 className="font-semibold mb-2">Почему это удобно</h3>
          <ul className="list-disc pl-5 text-muted">
            <li>Интерактивный формат и понятная визуализация</li>
            <li>Самостоятельная работа без аналитика</li>
            <li>Экономия времени на первичном анализе</li>
            <li>Сохранение результатов в облако, экспорт в CSV и PDF</li>
          </ul>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-4 my-6">
        <Link href="/radar" className="ha-card hover:border-accent transition-colors">
          <h3 className="font-semibold">Market Radar</h3>
          <p className="text-sm text-muted">Сравнительная модель по 8 показателям с настраиваемыми весами.</p>
        </Link>
        <Link href="/geo" className="ha-card hover:border-accent transition-colors">
          <h3 className="font-semibold">Business GeoRadar</h3>
          <p className="text-sm text-muted">Карта объектов, кластеры, фильтры, импорт и экспорт данных.</p>
        </Link>
        <Link href="/directory" className="ha-card hover:border-accent transition-colors">
          <h3 className="font-semibold">Business Directory</h3>
          <p className="text-sm text-muted">Каталог организаций с источниками и статусами проверки.</p>
        </Link>
      </div>

      <div className="ha-card text-center my-8">
        <h2 className="text-2xl font-bold mb-3">Начните с анализа собственного рынка</h2>
        <Link href="/radar" className="ha-btn">Начать анализ</Link>
      </div>
    </div>
  );
}
