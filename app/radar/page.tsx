import type { Metadata } from 'next';
import { Suspense } from 'react';
import { RadarClient } from '@/components/radar-client';

export const metadata: Metadata = {
  title: 'Market Radar',
  description:
    'Сравнительная модель конкурентов: 8 показателей, настраиваемые веса, радарная диаграмма, матрица «цена — качество», аналитическое заключение, экспорт CSV и PDF.',
};

export default function RadarPage() {
  return (
    <div className="mx-auto max-w-[1100px] px-5 py-10">
      <h1 className="text-3xl font-extrabold tracking-tight mb-2">Market Radar</h1>
      <p className="text-muted max-w-[70ch]">
        Внесите оценки вашей компании и конкурентов по 8 показателям. Расчёты и графики обновляются
        сразу. Это внутренняя сравнительная модель на ваших данных, а не рыночное исследование.
      </p>
      <Suspense fallback={<p className="text-muted mt-6">Загрузка…</p>}>
        <RadarClient />
      </Suspense>
    </div>
  );
}
