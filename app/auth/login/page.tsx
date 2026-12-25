import type { Metadata } from 'next';
import { LoginForm } from '@/components/auth-forms';

export const metadata: Metadata = { title: 'Вход' };

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-[1100px] px-5 py-12">
      <h1 className="text-3xl font-extrabold tracking-tight mb-4">Вход</h1>
      <LoginForm />
    </div>
  );
}
