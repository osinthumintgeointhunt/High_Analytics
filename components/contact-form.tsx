'use client';

import { useState } from 'react';
import { getSupabase } from '@/lib/supabase/client';
import { useI18n } from '@/lib/i18n';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function ContactForm() {
  const { t } = useI18n();
  const topics = [t('ct_topic1'), t('ct_topic2'), t('ct_topic3'), t('ct_topic4')];
  const [form, setForm] = useState({ name: '', company: '', email: '', topic: '', message: '' });
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  const topicValue = form.topic || topics[0];

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((p) => ({ ...p, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (form.name.trim().length < 2) return setError(t('ct_err_name'));
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) return setError(t('ct_err_email'));
    if (form.message.trim().length < 10) return setError(t('ct_err_msg'));
    setBusy(true);
    const { error: err } = await getSupabase().from('leads').insert({
      name: form.name.trim(),
      company: form.company.trim(),
      email: form.email.trim(),
      topic: topicValue,
      message: form.message.trim(),
    });
    setBusy(false);
    if (err) {
      setError(t('ct_err_send'));
      return;
    }
    setSent(true);
  };

  if (sent) {
    return (
      <div className="ha-card max-w-[640px]">
        <p><b>{t('ct_ok_title')}</b> {t('ct_ok_text')}</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="ha-card max-w-[640px]">
      <label className="ha-label" htmlFor="cn">{t('ct_name')}</label>
      <Input id="cn" autoComplete="name" className="ha-input" value={form.name} onChange={set('name')} />
      <label className="ha-label" htmlFor="cc">{t('ct_company')}</label>
      <Input id="cc" autoComplete="organization" className="ha-input" value={form.company} onChange={set('company')} />
      <label className="ha-label" htmlFor="ce">{t('ct_email')}</label>
      <Input id="ce" type="email" autoComplete="email" className="ha-input" value={form.email} onChange={set('email')} />
      <label className="ha-label" htmlFor="ci">{t('ct_topic')}</label>
      <select id="ci" className="ha-input" value={topicValue} onChange={set('topic')}>
        {topics.map((tp) => (
          <option key={tp}>{tp}</option>
        ))}
      </select>
      <label className="ha-label" htmlFor="ct">{t('ct_task')}</label>
      <textarea id="ct" rows={4} className="ha-input" value={form.message} onChange={set('message')} />
      {error && <p className="text-sm mt-2" style={{ color: 'var(--bad)' }}>{error}</p>}
      <Button className="ha-btn mt-4" disabled={busy}>{busy ? t('auth_sending') : t('ct_send')}</Button>
      <p className="text-xs text-muted mt-2">{t('ct_note')}</p>
    </form>
  );
}
