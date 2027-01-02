'use client';

import Link from 'next/link';
import { useI18n } from '@/lib/i18n';

export function HowView() {
  const { t } = useI18n();
  const steps: [string, string][] = [
    [t('hp_s1_t'), t('hp_s1_d')],
    [t('hp_s2_t'), t('hp_s2_d')],
    [t('hp_s3_t'), t('hp_s3_d')],
    [t('hp_s4_t'), t('hp_s4_d')],
  ];
  return (
    <div className="mx-auto max-w-[1100px] px-5 py-10">
      <h1 className="text-3xl font-extrabold tracking-tight mb-5">{t('nav_how')}</h1>
      <div className="grid sm:grid-cols-2 gap-4">
        {steps.map(([title, d]) => (
          <div key={title} className="ha-card">
            <h3 className="font-semibold mb-1">{title}</h3>
            <p className="text-muted">{d}</p>
          </div>
        ))}
      </div>
      <div className="ha-card mt-4 max-w-[720px]">
        <h3 className="font-semibold mb-1">{t('hp_limits_t')}</h3>
        <p className="text-muted">
          {t('hp_limits_d1')}{' '}
          <Link href="/sources" className="text-accent">{t('nav_sources')}</Link>
          {t('hp_limits_d2')}
        </p>
      </div>
    </div>
  );
}

export function AboutView() {
  const { t } = useI18n();
  return (
    <div className="mx-auto max-w-[1100px] px-5 py-10">
      <h1 className="text-3xl font-extrabold tracking-tight mb-4">{t('nav_about')}</h1>
      <p className="text-lg text-muted max-w-[70ch]">{t('ab_text')}</p>
    </div>
  );
}

export function PrivacyView() {
  const { t } = useI18n();
  return (
    <div className="mx-auto max-w-[820px] px-5 py-10">
      <h1 className="text-3xl font-extrabold tracking-tight mb-5">{t('footer_privacy')}</h1>
      <div className="text-muted space-y-4">
        <p>{t('pv_1')}</p>
        <p>{t('pv_2')}</p>
        <p>{t('pv_3')}</p>
        <p>{t('pv_4')}</p>
      </div>
    </div>
  );
}

export function TermsView() {
  const { t } = useI18n();
  return (
    <div className="mx-auto max-w-[820px] px-5 py-10">
      <h1 className="text-3xl font-extrabold tracking-tight mb-5">{t('footer_terms')}</h1>
      <div className="text-muted space-y-4">
        <p>{t('tm_1')}</p>
        <p>{t('tm_2')}</p>
        <p>{t('tm_3')}</p>
        <p>{t('tm_4')}</p>
      </div>
    </div>
  );
}
