import type { Metadata } from 'next';
import { DirectoryView } from '@/components/directory-view';

export const metadata: Metadata = { title: 'Business Directory' };

export default function DirectoryPage() {
  return (
    <div className="mx-auto max-w-[1100px] px-5 py-10">
      <h1 className="text-3xl font-extrabold tracking-tight mb-1">Business Directory</h1>
      <p className="text-sm text-muted mb-5">
        Каталог организаций из базы данных платформы. У каждой карточки указан источник и дата проверки, если они известны.
      </p>
      <DirectoryView />
    </div>
  );
}
