'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { RadarWorkbench } from '@/components/radar-workbench';
import { useI18n } from '@/lib/i18n';
import { getSupabase } from '@/lib/supabase/client';
import { blankStudy, demoStudy, makeCompany, type StudyState, type MetricKey } from '@/lib/radar';

function Loader() {
  const { t } = useI18n();
  return <p className="text-muted mt-6">{t('rd_loading')}</p>;
}

function NotFound() {
  const { t } = useI18n();
  return (
    <div className="ha-card mt-6 max-w-[520px]">
      <p>{t('rd_not_found')}</p>
    </div>
  );
}

export function RadarClient() {
  const params = useSearchParams();
  const studyId = params.get('study');
  const [state, setState] = useState<StudyState | null | undefined>(studyId ? null : undefined);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    if (!studyId) return;
    setState(null);
    setMissing(false);
    (async () => {
      const supabase = getSupabase();
      const { data: study } = await supabase.from('studies').select('*').eq('id', studyId).maybeSingle();
      if (!study) {
        setMissing(true);
        return;
      }
      const { data: companies } = await supabase
        .from('study_companies')
        .select('*')
        .eq('study_id', studyId)
        .order('position');
      const first = companies?.[0];
      setState({
        meta: {
          title: study.title,
          company: study.company_name || first?.name || '',
          sector: study.sector,
          city: study.city,
          description: study.description,
        },
        companies: (companies ?? []).map((c) => ({
          name: c.name,
          scores: c.scores as Record<MetricKey, number>,
          comments: (c.comments ?? {}) as Record<MetricKey, string>,
          sources: (c.sources ?? {}) as Record<MetricKey, string>,
        })),
        weights: { ...blankStudy().weights, ...(study.weights ?? {}) },
        isDemo: study.is_demo,
      });
    })();
  }, [studyId]);

  if (state === null) return missing ? <NotFound /> : <Loader />;
  if (state === undefined) return <RadarWorkbench initialState={undefined} />;
  return <RadarWorkbench initialState={state} />;
}
