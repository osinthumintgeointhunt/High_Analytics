import type { Metadata } from 'next';
import { ComingSoon } from '@/components/coming-soon';

export const metadata: Metadata = { title: 'Risk Intelligence' };

export default function RiskPage() {
  return <ComingSoon title="Risk Intelligence" />;
}
