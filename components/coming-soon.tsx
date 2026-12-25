'use client';

import Link from 'next/link';
import { useI18n } from '@/lib/i18n';

export function ComingSoon({ title, backHref = '/' }: { title: string; backHref?: string }) {
  const { t } = useI18n();
  const sections = [
    { href: '/procurement', title: 'Procurement Radar', textKey: 'cs_text_procurement' },
    { href: '/partnership', title: 'Partnership Radar', textKey: 'cs_text_partnership' },
    { href: '/counterparty', title: 'Counterparty Radar', textKey: 'cs_text_counterparty' },
    { href: '/risk', title: 'Risk Intelligence', textKey: 'cs_text_risk' },
  ];
  const current = sections.find((s) => s.title === title);

  return (
    <div className="mx-auto max-w-[1100px] px-5 py-12">
      <h1 className="text-3xl font-extrabold tracking-tight mb-3">{title}</h1>
      <p className="ha-tag mb-4">{t('cs_badge')}</p>
      <div className="ha-card max-w-[640px]">
        <p className="text-muted">
          {current ? t(current.textKey) : t('cs_generic')}
        </p>
        <p className="text-sm text-muted mt-3">{t('cs_honest')}</p>
        <Link href={backHref} className="ha-btn ha-btn-sm mt-4 inline-flex">{t('cs_home')}</Link>
      </div>
      <h2 className="text-xl font-semibold mt-8 mb-3">{t('cs_other')}</h2>
      <div className="grid sm:grid-cols-2 gap-3 max-w-[720px]">
        {sections.filter((s) => s.title !== title).map((s) => (
          <Link key={s.href} href={s.href} className="ha-card hover:border-accent transition-colors">
            <b>{s.title}</b>
            <p className="text-sm text-muted mt-1 line-clamp-2">{t(s.textKey)}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
