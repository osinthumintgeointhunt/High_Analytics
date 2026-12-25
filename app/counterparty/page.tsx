import type { Metadata } from 'next';
import { ComingSoon } from '@/components/coming-soon';

export const metadata: Metadata = { title: 'Counterparty Radar' };

export default function CounterpartyPage() {
  return <ComingSoon title="Counterparty Radar" />;
}
