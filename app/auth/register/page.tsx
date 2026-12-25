import type { Metadata } from 'next';
import { RegisterForm } from '@/components/auth-forms';

export const metadata: Metadata = { title: 'Регистрация' };

export default function RegisterPage() {
  return (
    <div className="mx-auto max-w-[1100px] px-5 py-12">
      <h1 className="text-3xl font-extrabold tracking-tight mb-4">Регистрация</h1>
      <RegisterForm />
    </div>
  );
}
