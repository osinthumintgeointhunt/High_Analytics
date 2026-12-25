import type { Metadata } from 'next';
import { GeoRadarWorkbench } from '@/components/geo-workbench';

export const metadata: Metadata = {
  title: 'Business GeoRadar',
  description:
    'Интерактивная карта объектов: поиск, фильтры по категориям, кластеры, карточки организаций, импорт и экспорт CSV / GeoJSON.',
};

export default function GeoPage() {
  return (
    <div className="mx-auto max-w-[1100px] px-5 py-10">
      <h1 className="text-3xl font-extrabold tracking-tight mb-1">Business GeoRadar</h1>
      <p className="text-xs text-muted mb-4">
        Объекты с пометкой DEMO вымышлены. Импортированные объекты получают статус «не проверено».
      </p>
      <GeoRadarWorkbench />
    </div>
  );
}
