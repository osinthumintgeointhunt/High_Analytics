import type { Metadata } from 'next';
import { DashboardView } from '@/components/dashboard-view';

export const metadata: Metadata = { title: 'Dashboard' };

export default function DashboardPage() {
  return (
    <div className="mx-auto max-w-[1100px] px-5 py-10">
      <h1 className="text-3xl font-extrabold tracking-tight mb-5">Dashboard</h1>
      <DashboardView />
    </div>
  );
}
