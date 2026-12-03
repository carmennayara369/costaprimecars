import { visibleVehicles } from '@/lib/catalog';
import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ResultsList from '@/components/ResultsList';
import { getAllVehicles, getSeasonConfig } from '@/lib/storage';

export const dynamic = 'force-dynamic';

const isDate = (v?: string) => !!v && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));
const isoInDays = (n: number) => new Date(Date.now() + n * 86400000).toISOString().split('T')[0];

export default async function ResultsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const one = (key: string) => (typeof params[key] === 'string' ? (params[key] as string) : undefined);

  const start = isDate(one('start')) ? one('start')! : isoInDays(2);
  const end = isDate(one('end')) && one('end')! > start ? one('end')! : isoInDays(9);
  const search = {
    start,
    end,
    startTime: one('startTime') || '10:00',
    endTime: one('endTime') || '10:00',
    pickup: one('pickup') || 'malaga-airport',
    dropoff: one('dropoff') || one('pickup') || 'malaga-airport',
    type: one('type') || 'car',
  };

  return (
    <div className="flex flex-col min-h-screen bg-white">
      <Header />
      <ResultsList
        // Une nouvelle recherche réinitialise le formulaire et les filtres
        key={JSON.stringify(search)}
        vehicles={visibleVehicles(getAllVehicles())}
        seasonConfig={getSeasonConfig()}
        search={search}
      />
      <Footer />
    </div>
  );
}
