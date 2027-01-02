import type { Metadata } from 'next';
import { AboutView } from '@/components/public-pages';

export const metadata: Metadata = { title: 'О компании' };

export default function AboutPage() {
  return <AboutView />;
}
