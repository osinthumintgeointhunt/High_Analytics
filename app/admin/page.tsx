import type { Metadata } from 'next';
import { AdminView } from '@/components/admin-view';

export const metadata: Metadata = { title: 'Админ-панель' };

export default function AdminPage() {
  return (
    <div className="mx-auto max-w-[1100px] px-5 py-10">
      <h1 className="text-3xl font-extrabold tracking-tight mb-5">Админ-панель</h1>
      <AdminView />
    </div>
  );
}
