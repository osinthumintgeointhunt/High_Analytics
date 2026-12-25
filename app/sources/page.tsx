import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Источники данных',
  description:
    'Реестр открытых источников данных High Analytics: тип, охват, статус подключения, условия использования и ссылка на первоисточник.',
};

const SOURCES = [
  {
    name: 'OpenStreetMap (Overpass API)',
    type: 'Открытые географические данные',
    coverage: 'Весь мир',
    status: 'Подключено',
    method: 'Открытый API Overpass (без ключа), чтение только публичных данных',
    terms: 'ODbL, стандартные условия OpenStreetMap Foundation',
    url: 'https://wiki.openstreetmap.org/wiki/Overpass_API',
  },
  {
    name: 'Esri World Street Map / Light Gray',
    type: 'Карта-подложка (тайлы)',
    coverage: 'Весь мир',
    status: 'Подключено',
    method: 'Публичные тайловые серверы Esri',
    terms: 'Условия Esri, атрибуция © Esri, HERE, Garmin, OpenStreetMap contributors',
    url: 'https://www.esri.com/en-us/home',
  },
  {
    name: 'Государственные реестры компаний',
    type: 'Открытые реестры',
    coverage: 'По стране регистрации',
    status: 'Планируется',
    method: 'Официальные API реестров (при доступности и разрешённых условиях)',
    terms: 'Определяются условиями каждого реестра',
    url: '',
  },
  {
    name: 'Открытые данные о закупках и тендерах',
    type: 'Государственные открытые данные',
    coverage: 'По региону действия',
    status: 'Планируется',
    method: 'Официальные порталы закупок с открытым API',
    terms: 'Определяются условиями портала',
    url: '',
  },
];

export default function SourcesPage() {
  return (
    <div className="mx-auto max-w-[1100px] px-5 py-10">
      <h1 className="text-3xl font-extrabold tracking-tight mb-2">Источники данных</h1>
      <p className="text-muted max-w-[72ch] mb-6">
        High Analytics получает данные только из легальных открытых источников: официальные API,
        открытые наборы данных и разрешённые способы доступа. Наличие ссылки не означает, что
        информация подтверждена: у каждого импортированного сведения сохраняются первоисточник,
        дата получения и статус проверки. Источники, требующие API-ключа, подключаются только
        после его настройки — данные в этом случае не имитируются.
      </p>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-sm border-collapse">
          <thead>
            <tr>
              {['Источник', 'Тип', 'Охват', 'Статус', 'Метод', 'Условия'].map((h) => (
                <th key={h} className="text-left p-2 border-b border-hair text-muted font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {SOURCES.map((s) => (
              <tr key={s.name}>
                <td className="p-2 border-b border-hair">
                  {s.url ? (
                    <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-accent">{s.name}</a>
                  ) : (
                    s.name
                  )}
                </td>
                <td className="p-2 border-b border-hair">{s.type}</td>
                <td className="p-2 border-b border-hair">{s.coverage}</td>
                <td className="p-2 border-b border-hair">
                  <span style={{ color: s.status === 'Подключено' ? 'var(--ok)' : 'var(--m)' }}>{s.status}</span>
                </td>
                <td className="p-2 border-b border-hair">{s.method}</td>
                <td className="p-2 border-b border-hair">{s.terms}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
