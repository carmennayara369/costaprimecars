import type { Metadata } from 'next';
import { getExtraKmPrice } from '@/lib/storage';
import ConditionsContent from '@/components/ConditionsContent';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Costa Prime Cars | Conditions de location' };

export default function ConditionsPage() {
  return <ConditionsContent extraKmPrice={getExtraKmPrice()} />;
}
