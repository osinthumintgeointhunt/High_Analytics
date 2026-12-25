'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { getSupabase } from '@/lib/supabase/client';
import { useI18n } from '@/lib/i18n';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function LoginForm() {
  const router = useRouter();
  const { t } = useI18n();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    const supabase = getSupabase();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setBusy(false);
      setError(t('auth_login_error'));
      return;
    }
    const { data: prof } = await supabase
      .from('profiles')
      .select('is_disabled')
      .eq('id', (await supabase.auth.getUser()).data.user?.id ?? '')
      .maybeSingle();
    if (prof?.is_disabled) {
      await supabase.auth.signOut();
      setBusy(false);
      setError(t('auth_disabled_error'));
      return;
    }
    setBusy(false);
    router.push('/dashboard');
    router.refresh();
  };

  return (
    <form onSubmit={submit} className="ha-card max-w-[460px]">
      <label className="ha-label" htmlFor="email">{t('auth_email')}</label>
      <Input id="email" type="email" required autoComplete="email" className="ha-input" value={email} onChange={(e) => setEmail(e.target.value)} />
      <label className="ha-label" htmlFor="password">{t('auth_password')}</label>
      <Input id="password" type="password" required autoComplete="current-password" className="ha-input" value={password} onChange={(e) => setPassword(e.target.value)} />
      {error && <p className="text-sm mt-2" style={{ color: 'var(--bad)' }}>{error}</p>}
      <Button className="ha-btn mt-4 w-full" disabled={busy}>{busy ? t('auth_logging') : t('auth_login_btn')}</Button>
      <p className="text-sm text-muted mt-3">
        {t('auth_no_account')} <Link href="/auth/register" className="text-accent">{t('auth_register_link')}</Link>.<br />
        <Link href="/auth/reset" className="text-accent">{t('auth_forgot')}</Link>
      </p>
    </form>
  );
}

export function RegisterForm() {
  const router = useRouter();
  const { t } = useI18n();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password.length < 8) {
      setError(t('auth_password_hint'));
      return;
    }
    setBusy(true);
    const supabase = getSupabase();
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) {
      setError(t('auth_register_error'));
      setBusy(false);
      return;
    }
    if (data.user) {
      await supabase.from('profiles').insert({ id: data.user.id, display_name: name || email });
    }
    setBusy(false);
    router.push('/dashboard');
    router.refresh();
  };

  return (
    <form onSubmit={submit} className="ha-card max-w-[460px]">
      <label className="ha-label" htmlFor="name">{t('auth_name')}</label>
      <Input id="name" autoComplete="name" className="ha-input" value={name} onChange={(e) => setName(e.target.value)} />
      <label className="ha-label" htmlFor="remail">{t('auth_email')}</label>
      <Input id="remail" type="email" required autoComplete="email" className="ha-input" value={email} onChange={(e) => setEmail(e.target.value)} />
      <label className="ha-label" htmlFor="rpassword">{t('auth_password_hint')}</label>
      <Input id="rpassword" type="password" required minLength={8} autoComplete="new-password" className="ha-input" value={password} onChange={(e) => setPassword(e.target.value)} />
      {error && <p className="text-sm mt-2" style={{ color: 'var(--bad)' }}>{error}</p>}
      <Button className="ha-btn mt-4 w-full" disabled={busy}>{busy ? t('auth_creating') : t('auth_register_btn')}</Button>
      <p className="text-sm text-muted mt-3">
        {t('auth_have_account')} <Link href="/auth/login" className="text-accent">{t('auth_login_link')}</Link>.
      </p>
    </form>
  );
}

export function ResetForm() {
  const { t } = useI18n();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    const supabase = getSupabase();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin + '/auth/reset',
    });
    setBusy(false);
    if (error) {
      setError(t('auth_reset_error'));
      return;
    }
    setSent(true);
  };

  if (sent) {
    return (
      <div className="ha-card max-w-[460px]">
        <p>{t('auth_reset_sent').replace('{email}', email)}</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="ha-card max-w-[460px]">
      <label className="ha-label" htmlFor="femail">{t('auth_email')}</label>
      <Input id="femail" type="email" required className="ha-input" value={email} onChange={(e) => setEmail(e.target.value)} />
      {error && <p className="text-sm mt-2" style={{ color: 'var(--bad)' }}>{error}</p>}
      <Button className="ha-btn mt-4 w-full" disabled={busy}>{busy ? t('auth_sending') : t('auth_reset_btn')}</Button>
      <p className="text-sm text-muted mt-3">
        <Link href="/auth/login" className="text-accent">{t('auth_back_login')}</Link>
      </p>
    </form>
  );
}

export function SignOutButton() {
  const router = useRouter();
  const { t } = useI18n();
  return (
    <Button
      variant="ghost"
      className="ha-btn ha-btn-sm ha-btn-ghost"
      onClick={async () => {
        await getSupabase().auth.signOut();
        router.push('/');
        router.refresh();
      }}
    >
      {t('auth_signout')}
    </Button>
  );
}
