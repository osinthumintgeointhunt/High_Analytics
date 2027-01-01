'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useI18n } from '@/lib/i18n';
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
import { LC } from '@/lib/i18n';
import { getSupabase } from '@/lib/supabase/client';
import { useAuth } from '@/lib/supabase/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

type Props = { initialState?: StudyState };

export function RadarWorkbench({ initialState }: Props) {
  const { user } = useAuth();
  const { t, lang } = useI18n();
  const M = useMemo(
    () => METRICS.map((m) => ({ ...m, label: t(`m_${m.key}`), short: t(`ms_${m.key}`), hint: t(`mh_${m.key}`) })),
    [t, lang]
  );
  const labelOf = (k: MetricKey) => t(`m_${k}`);
  const shorts = useMemo(() => Object.fromEntries(M.map((m) => [m.key, m.short])), [M]);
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
    if (!study.companies[0].name.trim()) return t('rd_err_company');
    if (study.companies.length < 2) return t('rd_err_competitor');
    if (study.companies.some((c) => !c.name.trim())) return t('rd_err_names');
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
      setNote(`${t('rd_save_first')}${e ? `. ${e}` : ''}`);
      return;
    }
    if (!user) {
      setNote(t('rd_need_login_save'));
      return;
    }
    setSaving(true);
    setNote('');
    const supabase = getSupabase();
    const m = study.meta;
    const payload = {
      title: m.title || `${m.company || study.companies[0].name} — ${t('nav_radar')}`,
      company_name: m.company || study.companies[0].name,
      sector: m.sector,
      city: m.city,
      description: m.description,
      weights: study.weights,
      is_demo: study.isDemo,
    };
    const { data, error: err } = await supabase.from('studies').insert(payload).select('id').maybeSingle();
    if (err || !data) {
      setNote(t('rd_save_err'));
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
    setNote(t('rd_saved'));
    setSaving(false);
  };

  const W = normalizeWeights(study.weights);

  return (
    <div>
      <div className="flex flex-wrap gap-2 my-4">
        <Button variant="ghost" className="ha-btn ha-btn-sm ha-btn-ghost" onClick={() => { setStudy(demoStudy()); setShown(true); setError(''); }}>
          {t('rd_fill_demo')}
        </Button>
        <Button variant="ghost" className="ha-btn ha-btn-sm ha-btn-ghost" onClick={() => { if (confirm(t('rd_new_confirm'))) { setStudy(blankStudy()); setShown(false); setError(''); setNote(''); } }}>
          {t('rd_new')}
        </Button>
        <Button className="ha-btn ha-btn-sm" onClick={save} disabled={saving}>
          {saving ? t('im_saving') : t('rd_save_lib')}
        </Button>
      </div>
      {note && <p className="text-sm text-muted mb-3">{note}</p>}
      {study.isDemo && <p className="ha-tag mb-3">{t('rd_demo_tag')}</p>}

      {/* Setup */}
      <div className="ha-card">
        <div className="grid md:grid-cols-2 gap-x-6">
          <div>
            <label className="ha-label" htmlFor="mn">{t('rd_company_name')}</label>
            <Input id="mn" className="ha-input" value={study.meta.company} onChange={(e) => update((s) => { s.meta.company = e.target.value; s.companies[0].name = e.target.value; })} />
            <label className="ha-label" htmlFor="ms">{t('rd_sector')}</label>
            <Input id="ms" className="ha-input" value={study.meta.sector} onChange={(e) => update((s) => { s.meta.sector = e.target.value; })} />
            <label className="ha-label" htmlFor="mt">{t('rd_title')}</label>
            <Input id="mt" className="ha-input" value={study.meta.title} onChange={(e) => update((s) => { s.meta.title = e.target.value; })} />
          </div>
          <div>
            <label className="ha-label" htmlFor="mc">{t('rd_city')}</label>
            <Input id="mc" className="ha-input" value={study.meta.city} onChange={(e) => update((s) => { s.meta.city = e.target.value; })} />
            <label className="ha-label" htmlFor="md">{t('rd_desc')}</label>
            <Input id="md" className="ha-input" value={study.meta.description} onChange={(e) => update((s) => { s.meta.description = e.target.value; })} />
          </div>
        </div>
      </div>

      <h3 className="text-lg font-semibold mt-6 mb-2">{t('rd_companies_scores')}</h3>
      {study.companies.map((c, i) => (
        <div key={i} className="ha-card mb-3 border-l-4" style={{ borderLeftColor: COLORS[i] }}>
          <div className="flex gap-2 items-center">
            <Input
              className="ha-input"
              value={c.name}
              placeholder={i ? t('rd_competitor_ph') : t('rd_your_company')}
              onChange={(e) => update((s) => { s.companies[i].name = e.target.value; })}
              aria-label={t('rd_company_name')}
            />
            {i > 0 && (
              <Button variant="ghost" className="ha-btn ha-btn-sm ha-btn-ghost" onClick={() => update((s) => { s.companies.splice(i, 1); })}>
                {t('rd_delete')}
              </Button>
            )}
          </div>
          <div className="grid md:grid-cols-2 gap-x-6 mt-2">
            {M.map((m) => (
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
              {t('rd_comments_sources').replace('{n}', String(METRIC_KEYS.filter((k) => hasSource(c, k)).length))}
            </summary>
            <div className="grid md:grid-cols-2 gap-x-6 mt-2">
              {M.map((m) => (
                <div key={m.key} className="grid gap-2 md:grid-cols-2 my-1">
                  <div>
                    <label className="ha-label" style={{ margin: 0 }}>{m.label}: {t('rd_comment')}</label>
                    <Input className="ha-input" value={c.comments[m.key] ?? ''} onChange={(e) => update((s) => { s.companies[i].comments[m.key as MetricKey] = e.target.value; })} />
                  </div>
                  <div>
                    <label className="ha-label" style={{ margin: 0 }}>{t('rd_source_link')}</label>
                    <Input className="ha-input" inputMode="url" value={c.sources[m.key] ?? ''} onChange={(e) => update((s) => { s.companies[i].sources[m.key as MetricKey] = e.target.value; })} />
                  </div>
                </div>
              ))}
            </div>
            <p className="text-xs text-muted mt-2">{t('rd_confirmed_hint')}</p>
          </details>
        </div>
      ))}
      <div className="flex flex-wrap gap-3 items-center">
        <Button variant="ghost" className="ha-btn ha-btn-sm ha-btn-ghost" disabled={study.companies.length >= 6} onClick={() => update((s) => { s.companies.push(makeCompany('')); })}>
          {t('rd_add_competitor')}
        </Button>
        <span className="text-sm text-muted">{t('rd_competitors_n').replace('{n}', String(study.companies.length - 1))}</span>
      </div>

      <div className="ha-card mt-4">
        <h3 className="font-semibold mb-1">{t('rd_weights')}</h3>
        <p className="text-sm text-muted">{t('rd_weights_hint')}</p>
        <div className="grid md:grid-cols-2 gap-x-6 mt-2">
          {M.map((m) => (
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
      <Button className="ha-btn mt-4" onClick={generate}>{t('rd_generate')}</Button>

      {/* Results */}
      {analysis && (
        <div className="mt-8">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="ha-card">
              <h3 className="font-semibold mb-2">{t('rd_chart')}</h3>
              <RadarChart companies={study.companies} shorts={shorts} ariaChart={t('rd_chart_aria')} />
              <RadarLegend companies={study.companies} unnamed={t('rd_unnamed')} />
            </div>
            <div className="ha-card">
              <h3 className="font-semibold mb-2">{t('rd_rating')}</h3>
              <MetricBars companies={study.companies} indexes={analysis.indexes} order={analysis.order} locale={LC[lang]} />
              <h3 className="font-semibold mt-5 mb-2">{t('rd_matrix')}</h3>
              <PositioningMatrix companies={study.companies} axisPrice={t('rd_axis_price')} axisQuality={t('rd_axis_quality')} ariaMatrix={t('rd_matrix_aria')} />
            </div>
          </div>

          <div className="ha-card mt-4 overflow-x-auto">
            <h3 className="font-semibold mb-2">{t('rd_table')}</h3>
            <table className="w-full min-w-[640px] text-sm border-collapse">
              <thead>
                <tr>
                  <th className="text-left p-2 border-b border-hair text-muted font-medium">{t('rd_col_company')}</th>
                  {M.map((m) => (
                    <th key={m.key} className="p-2 border-b border-hair text-muted font-medium">{m.short}</th>
                  ))}
                  <th className="p-2 border-b border-hair text-muted font-medium">{t('rd_col_index')}</th>
                </tr>
              </thead>
              <tbody>
                {study.companies.map((c, j) => (
                  <tr key={j}>
                    <td className="p-2 border-b border-hair text-left">
                      <span className="inline-block h-2.5 w-2.5 rounded-full mr-2" style={{ background: COLORS[j] }} />
                      {c.name || t('rd_unnamed')}
                    </td>
                    {METRIC_KEYS.map((k) => (
                      <td key={k} className="p-2 border-b border-hair text-center">
                        {c.scores[k]}
                        {hasSource(c, k) && <span title={t('rd_confirmed_src')} style={{ color: 'var(--ok)' }}> ✓</span>}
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
              <h3 className="font-semibold mb-2">{t('rd_strengths')}</h3>
              <b className="text-sm">{t('rd_top3')}</b>
              <ul className="list-disc pl-5 my-1 text-sm">
                {analysis.top.map((k) => (
                  <li key={k}>{labelOf(k)}: {study.companies[0].scores[k]}</li>
                ))}
              </ul>
              <b className="text-sm">{t('rd_low3')}</b>
              <ul className="list-disc pl-5 my-1 text-sm">
                {analysis.low.map((k) => (
                  <li key={k}>{labelOf(k)}: {study.companies[0].scores[k]}</li>
                ))}
              </ul>
            </div>
            <div className="ha-card">
              <h3 className="font-semibold mb-2">{t('rd_vs_competitors')}</h3>
              <b className="text-sm">{t('rd_comps_stronger')}</b>
              {analysis.lag.length ? (
                <ul className="list-disc pl-5 my-1 text-sm">
                  {analysis.lag.map((k) => (
                    <li key={k}>{labelOf(k)}: {analysis.best[k].name} ({analysis.best[k].value} → {study.companies[0].scores[k]})</li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted my-1">{t('c_none')}</p>
              )}
              <b className="text-sm">{t('rd_advantage')}</b>
              {analysis.lead.length ? (
                <ul className="list-disc pl-5 my-1 text-sm">
                  {analysis.lead.map((k) => (
                    <li key={k}>{labelOf(k)}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted my-1">{t('c_none')}</p>
              )}
              <b className="text-sm">{t('rd_parity')}</b>
              {analysis.par.length ? (
                <ul className="list-disc pl-5 my-1 text-sm">
                  {analysis.par.map((k) => (
                    <li key={k}>{labelOf(k)}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted my-1">{t('c_none')}</p>
              )}
              <p className="text-xs text-muted mt-2">
                {t('rd_confirmed_n').replace('{n}', String(analysis.confirmedCount)).replace('{total}', String(analysis.totalCount))}
              </p>
            </div>
          </div>

          <div className="ha-card mt-4">
            <h3 className="font-semibold mb-2">{t('rd_conclusion')}</h3>
            <p>{analysis.text}</p>
            <div className="flex flex-wrap gap-2 mt-3">
              <Button variant="ghost" className="ha-btn ha-btn-sm ha-btn-ghost" onClick={() => navigator.clipboard?.writeText(analysis.text)}>
                {t('rd_copy_conclusion')}
              </Button>
              <Button variant="ghost" className="ha-btn ha-btn-sm ha-btn-ghost" onClick={() => downloadFile('market-radar.csv', studyToCsv(study), 'text/csv;charset=utf-8')}>
                {t('rd_csv')}
              </Button>
              <Button variant="ghost" className="ha-btn ha-btn-sm ha-btn-ghost" onClick={() => window.print()}>
                {t('rd_pdf')}
              </Button>
            </div>
            <details className="ha-card mt-4" style={{ padding: 14 }}>
              <summary className="cursor-pointer font-semibold">{t('rd_methodology')}</summary>
              <ul className="list-disc pl-5 my-2 text-sm text-muted">
                <li>{t('rd_m_1')}</li>
                <li>{t('rd_m_2')}</li>
                <li>{t('rd_m_3')}</li>
                <li>{t('rd_m_4')}</li>
                <li>{t('rd_m_5')}</li>
              </ul>
            </details>
          </div>
        </div>
      )}
    </div>
  );
}
