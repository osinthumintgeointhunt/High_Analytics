import type { Metadata } from 'next';
import { ResetForm } from '@/components/auth-forms';

export const metadata: Metadata = { title: 'Восстановление пароля' };

export default function ResetPage() {
  return (
    <div className="mx-auto max-w-[1100px] px-5 py-12">
      <h1 className="text-3xl font-extrabold tracking-tight mb-4">Восстановление пароля</h1>
      <ResetForm />
    </div>
  );
}
