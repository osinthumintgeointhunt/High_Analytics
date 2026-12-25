import type { Metadata } from 'next';
import { LibraryView } from '@/components/library-view';

export const metadata: Metadata = { title: 'Research Library' };

export default function LibraryPage() {
  return (
    <div className="mx-auto max-w-[1100px] px-5 py-10">
      <h1 className="text-3xl font-extrabold tracking-tight mb-2">Research Library</h1>
      <p className="text-muted mb-5 max-w-[70ch]">
        Сохранённые исследования Market Radar. Откройте исследование, чтобы продолжить работу, или экспортируйте его.
      </p>
      <LibraryView />
    </div>
  );
}
