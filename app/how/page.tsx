import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: 'Как это работает' };

export default function HowPage() {
  return (
    <div className="mx-auto max-w-[1100px] px-5 py-10">
      <h1 className="text-3xl font-extrabold tracking-tight mb-5">Как это работает</h1>
      <div className="grid sm:grid-cols-2 gap-4">
        {[
          ['1. Вы вводите данные', 'Название, сфера, город, до 5 конкурентов и ваши оценки от 1 до 10.'],
          ['2. Вы задаёте веса', 'Показатели можно сделать важнее или менее важными. Сумма весов автоматически приводится к 100%.'],
          ['3. Платформа считает', 'Индекс = сумма (оценка × вес). Строятся таблица, радар, рейтинг и матрица «цена и качество».'],
          ['4. Вы получаете выводы', 'Текст заключения формируется из ваших значений и меняется вместе с ними.'],
        ].map(([t, d]) => (
          <div key={t} className="ha-card">
            <h3 className="font-semibold mb-1">{t}</h3>
            <p className="text-muted">{d}</p>
          </div>
        ))}
      </div>
      <div className="ha-card mt-4 max-w-[720px]">
        <h3 className="font-semibold mb-1">Ограничения</h3>
        <p className="text-muted">
          Платформа не собирает данные о рынке сама и не мониторит конкурентов в интернете
          автоматически. Индекс отражает только введённые вами субъективные оценки и не является
          рыночным рейтингом. Подключение открытых источников выполняется постепенно, статусы
          видны на странице <Link href="/sources" className="text-accent">Источники данных</Link>.
        </p>
      </div>
    </div>
  );
}
