'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  METRICS,
  METRIC_KEYS,
  COLORS,
  blankStudy,
  demoStudy,
  makeCompany,
  normalizeWeights,
  computeIndexes,
  hasSource,
  analyse,
  studyToCsv,
  downloadFile,
  type StudyState,
  type MetricKey,
} from '@/lib/radar';
import { RadarChart, RadarLegend, PositioningMatrix, MetricBars } from '@/components/radar-charts';
import { getSupabase } from '@/lib/supabase/client';
import { useAuth } from '@/lib/supabase/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

type Props = { initialState?: StudyState };

export function RadarWorkbench({ initialState }: Props) {
  const { user } = useAuth();
  const [study, setStudy] = useState<StudyState>(initialState ?? blankStudy());
  const [shown, setShown] = useState(false);
  const [error, setError] = useState('');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  const analysis = useMemo(() => (shown && study.companies.length > 1 ? analyse(study) : null), [study, shown]);

  const update = (fn: (s: StudyState) => void) => {
    setStudy((prev) => {
      const next = structuredClone(prev);
      next.isDemo = false;
      fn(next);
      return next;
    });
    setNote('');
  };

  const validate = (): string => {
    if (!study.companies[0].name.trim()) return 'Укажите название вашей компании.';
    if (study.companies.length < 2) return 'Добавьте хотя бы одного конкурента.';
    if (study.companies.some((c) => !c.name.trim())) return 'У каждого конкурента должно быть название.';
    return '';
  };

  const generate = () => {
    const e = validate();
    setError(e);
    if (!e) setShown(true);
  };

  const save = async () => {
    const e = validate();
    if (e || !shown) {
      setNote(`Сначала сформируйте анализ${e ? `: ${e}` : ''}`);
      return;
    }
    if (!user) {
      setNote('Сохранение в облаке доступно после входа. Откройте «Войти» в правом верхнем углу.');
      return;
    }
    setSaving(true);
    setNote('');
    const supabase = getSupabase();
    const m = study.meta;
    const payload = {
      title: m.title || `${m.company || study.companies[0].name}: конкурентный анализ`,
      company_name: m.company || study.companies[0].name,
      sector: m.sector,
      city: m.city,
      description: m.description,
      weights: study.weights,
      is_demo: study.isDemo,
    };
    const { data, error: err } = await supabase.from('studies').insert(payload).select('id').maybeSingle();
    if (err || !data) {
      setNote('Не удалось сохранить исследование. Попробуйте ещё раз.');
      setSaving(false);
      return;
    }
    const rows = study.companies.map((c, i) => ({
      study_id: data.id,
      position: i,
      name: c.name,
      scores: c.scores,
      comments: c.comments,
      sources: c.sources,
    }));
    await supabase.from('study_companies').insert(rows);
    setNote('Исследование сохранено в библиотеку.');
    setSaving(false);
  };

  const W = normalizeWeights(study.weights);

  return (
    <div>
      <div className="flex flex-wrap gap-2 my-4">
        <Button variant="ghost" className="ha-btn ha-btn-sm ha-btn-ghost" onClick={() => { setStudy(demoStudy()); setShown(true); setError(''); }}>
          Заполнить пример
        </Button>
        <Button variant="ghost" className="ha-btn ha-btn-sm ha-btn-ghost" onClick={() => { if (confirm('Начать новый анализ? Несохранённые данные будут потеряны.')) { setStudy(blankStudy()); setShown(false); setError(''); setNote(''); } }}>
          Новый анализ
        </Button>
        <Button className="ha-btn ha-btn-sm" onClick={save} disabled={saving}>
          {saving ? 'Сохранение…' : 'Сохранить в библиотеку'}
        </Button>
      </div>
      {note && <p className="text-sm text-muted mb-3">{note}</p>}
      {study.isDemo && (
        <p className="ha-tag mb-3">Демонстрационные данные: компании вымышлены, это не результат реального исследования</p>
      )}

      {/* Setup */}
      <div className="ha-card">
        <div className="grid md:grid-cols-2 gap-x-6">
          <div>
            <label className="ha-label" htmlFor="mn">Название компании *</label>
            <Input id="mn" className="ha-input" value={study.meta.company} onChange={(e) => update((s) => { s.meta.company = e.target.value; s.companies[0].name = e.target.value; })} />
            <label className="ha-label" htmlFor="ms">Сфера деятельности</label>
            <Input id="ms" className="ha-input" value={study.meta.sector} onChange={(e) => update((s) => { s.meta.sector = e.target.value; })} />
            <label className="ha-label" htmlFor="mt">Название исследования</label>
            <Input id="mt" className="ha-input" value={study.meta.title} onChange={(e) => update((s) => { s.meta.title = e.target.value; })} />
          </div>
          <div>
            <label className="ha-label" htmlFor="mc">Город или регион</label>
            <Input id="mc" className="ha-input" value={study.meta.city} onChange={(e) => update((s) => { s.meta.city = e.target.value; })} />
            <label className="ha-label" htmlFor="md">Краткое описание бизнеса</label>
            <Input id="md" className="ha-input" value={study.meta.description} onChange={(e) => update((s) => { s.meta.description = e.target.value; })} />
          </div>
        </div>
      </div>

      <h3 className="text-lg font-semibold mt-6 mb-2">Компании и оценки (1–10)</h3>
      {study.companies.map((c, i) => (
        <div key={i} className="ha-card mb-3 border-l-4" style={{ borderLeftColor: COLORS[i] }}>
          <div className="flex gap-2 items-center">
            <Input
              className="ha-input"
              value={c.name}
              placeholder={i ? 'Название конкурента' : 'Ваша компания'}
              onChange={(e) => update((s) => { s.companies[i].name = e.target.value; })}
              aria-label="Название компании"
            />
            {i > 0 && (
              <Button variant="ghost" className="ha-btn ha-btn-sm ha-btn-ghost" onClick={() => update((s) => { s.companies.splice(i, 1); })}>
                Удалить
              </Button>
            )}
          </div>
          <div className="grid md:grid-cols-2 gap-x-6 mt-2">
            {METRICS.map((m) => (
              <div key={m.key} className="grid grid-cols-[130px_1fr_28px] items-center gap-2 my-1 text-sm" title={m.hint}>
                <span>{m.label}</span>
                <input
                  type="range" min={1} max={10} step={1}
                  value={c.scores[m.key]}
                  onChange={(e) => update((s) => { s.companies[i].scores[m.key as MetricKey] = +e.target.value; })}
                  aria-label={`${m.label}: ${c.name || ''}`}
                />
                <output className="text-right font-semibold">{c.scores[m.key]}</output>
              </div>
            ))}
          </div>
          <details className="mt-3">
            <summary className="text-sm text-muted cursor-pointer">
              Комментарии и источники ({METRIC_KEYS.filter((k) => hasSource(c, k)).length} / 8 подтверждено)
            </summary>
            <div className="grid md:grid-cols-2 gap-x-6 mt-2">
              {METRICS.map((m) => (
                <div key={m.key} className="grid gap-2 md:grid-cols-2 my-1">
                  <div>
                    <label className="ha-label" style={{ margin: 0 }}>{m.label}: комментарий</label>
                    <Input className="ha-input" value={c.comments[m.key] ?? ''} onChange={(e) => update((s) => { s.companies[i].comments[m.key as MetricKey] = e.target.value; })} />
                  </div>
                  <div>
                    <label className="ha-label" style={{ margin: 0 }}>Ссылка на источник (http…)</label>
                    <Input className="ha-input" inputMode="url" value={c.sources[m.key] ?? ''} onChange={(e) => update((s) => { s.companies[i].sources[m.key as MetricKey] = e.target.value; })} />
                  </div>
                </div>
              ))}
            </div>
            <p className="text-xs text-muted mt-2">Оценка считается подтверждённой, если указана ссылка на источник. Без ссылки это ваша субъективная оценка.</p>
          </details>
        </div>
      ))}
      <div className="flex flex-wrap gap-3 items-center">
        <Button variant="ghost" className="ha-btn ha-btn-sm ha-btn-ghost" disabled={study.companies.length >= 6} onClick={() => update((s) => { s.companies.push(makeCompany('')); })}>
          + Добавить конкурента
        </Button>
        <span className="text-sm text-muted">Конкурентов: {study.companies.length - 1} / 5</span>
      </div>

      <div className="ha-card mt-4">
        <h3 className="font-semibold mb-1">Веса показателей</h3>
        <p className="text-sm text-muted">Можно вводить любые числа: сумма автоматически приводится к 100%.</p>
        <div className="grid md:grid-cols-2 gap-x-6 mt-2">
          {METRICS.map((m) => (
            <div key={m.key} className="mb-3">
              <label className="ha-label" style={{ margin: 0 }} htmlFor={`w-${m.key}`}>{m.label}</label>
              <div className="text-xs text-muted">{m.hint}</div>
              <div className="flex items-center gap-2 mt-1">
                <input
                  id={`w-${m.key}`} type="number" min={0} max={100} style={{ width: 90 }}
                  className="ha-input"
                  value={study.weights[m.key as MetricKey]}
                  onChange={(e) => update((s) => { s.weights[m.key as MetricKey] = +e.target.value; })}
                />
                <span className="text-sm">→ {Math.round(W[m.key as MetricKey] * 100)}%</span>
              </div>
            </div>
          ))}
        </div>
      </div>
      {error && <p className="text-sm mt-3" style={{ color: 'var(--bad)' }}>{error}</p>}
      <Button className="ha-btn mt-4" onClick={generate}>Сформировать анализ</Button>

      {/* Results */}
      {analysis && (
        <div className="mt-8">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="ha-card">
              <h3 className="font-semibold mb-2">Радарная диаграмма</h3>
              <RadarChart companies={study.companies} />
              <RadarLegend companies={study.companies} />
            </div>
            <div className="ha-card">
              <h3 className="font-semibold mb-2">Итоговый рейтинг (индекс 0–10)</h3>
              <MetricBars companies={study.companies} indexes={analysis.indexes} order={analysis.order} />
              <h3 className="font-semibold mt-5 mb-2">Матрица позиционирования</h3>
              <PositioningMatrix companies={study.companies} />
            </div>
          </div>

          <div className="ha-card mt-4 overflow-x-auto">
            <h3 className="font-semibold mb-2">Сравнительная таблица</h3>
            <table className="w-full min-w-[640px] text-sm border-collapse">
              <thead>
                <tr>
                  <th className="text-left p-2 border-b border-hair text-muted font-medium">Компания</th>
                  {METRICS.map((m) => (
                    <th key={m.key} className="p-2 border-b border-hair text-muted font-medium">{m.short}</th>
                  ))}
                  <th className="p-2 border-b border-hair text-muted font-medium">Индекс</th>
                </tr>
              </thead>
              <tbody>
                {study.companies.map((c, j) => (
                  <tr key={j}>
                    <td className="p-2 border-b border-hair text-left">
                      <span className="inline-block h-2.5 w-2.5 rounded-full mr-2" style={{ background: COLORS[j] }} />
                      {c.name || 'Без названия'}
                    </td>
                    {METRIC_KEYS.map((k) => (
                      <td key={k} className="p-2 border-b border-hair text-center">
                        {c.scores[k]}
                        {hasSource(c, k) && <span title="подтверждено источником" style={{ color: 'var(--ok)' }}> ✓</span>}
                      </td>
                    ))}
                    <td className="p-2 border-b border-hair text-center"><b>{analysis.indexes[j].toFixed(1)}</b></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid md:grid-cols-2 gap-4 mt-4">
            <div className="ha-card">
              <h3 className="font-semibold mb-2">Сильные и слабые стороны</h3>
              <b className="text-sm">Три сильнейших:</b>
              <ul className="list-disc pl-5 my-1 text-sm">
                {analysis.top.map((k) => (
                  <li key={k}>{METRICS.find((m) => m.key === k)!.label}: {study.companies[0].scores[k]}</li>
                ))}
              </ul>
              <b className="text-sm">Три слабейших:</b>
              <ul className="list-disc pl-5 my-1 text-sm">
                {analysis.low.map((k) => (
                  <li key={k}>{METRICS.find((m) => m.key === k)!.label}: {study.companies[0].scores[k]}</li>
                ))}
              </ul>
            </div>
            <div className="ha-card">
              <h3 className="font-semibold mb-2">Сравнение с конкурентами</h3>
              <b className="text-sm">Конкуренты сильнее (от 1 балла):</b>
              {analysis.lag.length ? (
                <ul className="list-disc pl-5 my-1 text-sm">
                  {analysis.lag.map((k) => (
                    <li key={k}>{METRICS.find((m) => m.key === k)!.label}: {analysis.best[k].name} ({analysis.best[k].value} против {study.companies[0].scores[k]})</li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted my-1">нет</p>
              )}
              <b className="text-sm">Преимущество компании (от 1 балла):</b>
              {analysis.lead.length ? (
                <ul className="list-disc pl-5 my-1 text-sm">
                  {analysis.lead.map((k) => (
                    <li key={k}>{METRICS.find((m) => m.key === k)!.label}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted my-1">нет</p>
              )}
              <b className="text-sm">Паритет:</b>
              {analysis.par.length ? (
                <ul className="list-disc pl-5 my-1 text-sm">
                  {analysis.par.map((k) => (
                    <li key={k}>{METRICS.find((m) => m.key === k)!.label}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted my-1">нет</p>
              )}
              <p className="text-xs text-muted mt-2">
                Подтверждено источниками: {analysis.confirmedCount} / {analysis.totalCount}. Оценка считается подтверждённой только при наличии ссылки на источник.
              </p>
            </div>
          </div>

          <div className="ha-card mt-4">
            <h3 className="font-semibold mb-2">Аналитическое заключение</h3>
            <p>{analysis.text}</p>
            <div className="flex flex-wrap gap-2 mt-3">
              <Button variant="ghost" className="ha-btn ha-btn-sm ha-btn-ghost" onClick={() => navigator.clipboard?.writeText(analysis.text)}>
                Копировать заключение
              </Button>
              <Button variant="ghost" className="ha-btn ha-btn-sm ha-btn-ghost" onClick={() => downloadFile('market-radar.csv', studyToCsv(study), 'text/csv;charset=utf-8')}>
                Скачать CSV
              </Button>
              <Button variant="ghost" className="ha-btn ha-btn-sm ha-btn-ghost" onClick={() => window.print()}>
                PDF-отчёт (печать)
              </Button>
            </div>
            <details className="ha-card mt-4" style={{ padding: 14 }}>
              <summary className="cursor-pointer font-semibold">Методика и ограничения индекса</summary>
              <ul className="list-disc pl-5 my-2 text-sm text-muted">
                <li>Индекс = сумма (оценка × нормализованный вес), шкала 0–10.</li>
                <li>Ценовая привлекательность: 10 — самая выгодная цена для клиента при сопоставимом предложении, 1 — заметно дороже. Это не абсолютный уровень цены.</li>
                <li>Преимущество или отставание фиксируется при разнице с лучшим конкурентом не менее 1 балла, меньшая разница считается паритетом.</li>
                <li>Оценка считается подтверждённой только при наличии ссылки на источник. Платформа сами ссылки не проверяет.</li>
                <li>Индекс не является рыночным рейтингом и не доказывает успешность компании.</li>
              </ul>
            </details>
          </div>
        </div>
      )}
    </div>
  );
}
