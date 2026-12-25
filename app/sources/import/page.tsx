import type { Metadata } from 'next';
import { SourceImport } from '@/components/source-import';

export const metadata = {
  title: 'Импорт из открытых источников',
  description: 'Получение реальных данных из открытых источников: OpenStreetMap (Overpass API).',
};

export default function SourceImportPage() {
  return (
    <div className="mx-auto max-w-[1100px] px-5 py-10">
      <h1 className="text-3xl font-extrabold tracking-tight mb-2">Импорт из открытых источников</h1>
      <p className="text-muted max-w-[70ch] mb-6">
        Первый подключённый коннектор — OpenStreetMap через официальный Overpass API. Полученные
        объекты сохраняются со статусом «не проверено» и ссылкой на первоисточник. Импорт в базу
        доступен после входа.
      </p>
      <SourceImport />
    </div>
  );
}
