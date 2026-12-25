import type { Metadata } from 'next';
import { ComingSoon } from '@/components/coming-soon';

export const metadata: Metadata = { title: 'Partnership Radar' };

export default function PartnershipPage() {
  return <ComingSoon title="Partnership Radar" />;
}
