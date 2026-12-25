import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'О компании' };

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-[1100px] px-5 py-10">
      <h1 className="text-3xl font-extrabold tracking-tight mb-4">О компании</h1>
      <p className="text-lg text-muted max-w-[70ch]">
        High Analytics создаёт аналитические инструменты, которые помогают предпринимателям
        быстрее понять своё положение на рынке и обоснованнее принимать решения. Сейчас доступны
        Market Radar, Business GeoRadar и Business Directory; следующие модули — Procurement
        Radar, Partnership Radar, Counterparty Radar и Risk Intelligence — находятся в разработке
        и помечены соответствующе.
      </p>
    </div>
  );
}
