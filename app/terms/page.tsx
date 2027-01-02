import type { Metadata } from 'next';
import { TermsView } from '@/components/public-pages';

export const metadata: Metadata = { title: 'Terms of Use' };

export default function TermsPage() {
  return <TermsView />;
}
