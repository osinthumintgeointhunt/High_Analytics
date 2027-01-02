import type { Metadata } from 'next';
import { PrivacyView } from '@/components/public-pages';

export const metadata: Metadata = { title: 'Privacy Policy' };

export default function PrivacyPage() {
  return <PrivacyView />;
}
