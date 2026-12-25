import type { Metadata } from 'next';
import { AccountView } from '@/components/account-view';

export const metadata: Metadata = { title: 'Личный кабинет' };

export default function AccountPage() {
  return (
    <div className="mx-auto max-w-[1100px] px-5 py-10">
      <h1 className="text-3xl font-extrabold tracking-tight mb-5">Личный кабинет</h1>
      <AccountView />
    </div>
  );
}
