import type { Metadata } from 'next';
import { ComingSoon } from '@/components/coming-soon';

export const metadata: Metadata = { title: 'Procurement Radar' };

export default function ProcurementPage() {
  return <ComingSoon title="Procurement Radar" />;
}
