import type { Metadata } from 'next';
import { HowView } from '@/components/public-pages';

export const metadata: Metadata = { title: 'Как это работает' };

export default function HowPage() {
  return <HowView />;
}
