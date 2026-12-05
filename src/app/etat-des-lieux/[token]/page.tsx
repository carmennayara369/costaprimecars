import type { Metadata } from 'next';
import ClientInspection from '@/components/ClientInspection';

// Lien personnel : jamais indexé, et l'adresse n'est pas transmise à d'autres sites
export const metadata: Metadata = {
  title: 'Costa Prime Cars | État des lieux',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
};

export default async function Page({ params }: { params: Promise<{ token: string }> }) {
  return <ClientInspection token={(await params).token} />;
}
