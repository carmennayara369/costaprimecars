'use client';

import { useI18n } from '@/lib/i18n';
import React, { useState, useMemo } from 'react';
import { SeasonConfig, Vehicle } from '@/types';
import { DEFAULT_SEASON_CONFIG } from '@/lib/pricing';
import ShowcaseCard from './ShowcaseCard';

interface UltraPremiumSectionProps {
  vehicles: Vehicle[];
  seasonConfig?: SeasonConfig;
  startDate?: string;
  endDate?: string;
  totalDays?: number;
  pickupLocation?: string;
  dropoffLocation?: string;
}

export default function UltraPremiumSection({
  vehicles,
  seasonConfig = DEFAULT_SEASON_CONFIG,
  startDate,
  endDate,
  totalDays = 2,
  pickupLocation = 'malaga-airport',
  dropoffLocation = 'malaga-airport',
}: UltraPremiumSectionProps) {
  const { t } = useI18n();
  const [brandFilter, setBrandFilter] = useState<
    'all' | 'ferrari_lambo' | 'amg_brabus' | 'audi'
  >('all');

  const filtered = useMemo(() => {
    return vehicles.filter((v) => {
      if (brandFilter === 'all') return true;
      const b = v.brand.toLowerCase();
      if (brandFilter === 'ferrari_lambo')
        return b.includes('lamborghini') || b.includes('ferrari');
      if (brandFilter === 'amg_brabus') return b.includes('mercedes') || b.includes('brabus');
      if (brandFilter === 'audi') return b.includes('audi');
      return true;
    });
  }, [vehicles, brandFilter]);

  if (vehicles.length === 0) return null;

  const brands = [
    { id: 'all', label: t("Tous", "Todos", "All") },
    { id: 'ferrari_lambo', label: 'Ferrari & Lamborghini' },
    { id: 'amg_brabus', label: 'AMG & Brabus' },
    { id: 'audi', label: 'Audi RS' },
  ] as const;

  return (
    <section id="ultra-premium" className="py-20 sm:py-28 bg-slate-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <header className="text-center">
          <p className="text-[11px] font-bold uppercase tracking-[0.35em] text-prime-400">
            {t("La collection", "La colección", "The collection")}
          </p>
          <h2 className="mt-4 text-4xl sm:text-5xl font-light tracking-tight text-white">Ultra Premium</h2>
          <p className="mt-4 text-sm text-slate-400">
            {t("Livraison personnalisée à Malaga, Marbella et Puerto Banús", "Entrega personalizada en Málaga, Marbella y Puerto Banús", "Personal delivery in Malaga, Marbella and Puerto Banús")}
          </p>
        </header>

        <div className="mt-10 flex flex-wrap justify-center gap-x-8 gap-y-3">
          {brands.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => setBrandFilter(b.id)}
              aria-pressed={brandFilter === b.id}
              className={`pb-2 border-b text-xs font-bold uppercase tracking-[0.15em] transition-colors cursor-pointer ${
                brandFilter === b.id
                  ? 'text-white border-prime-500'
                  : 'text-slate-500 border-transparent hover:text-slate-300'
              }`}
            >
              {b.label}
            </button>
          ))}
        </div>

        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
          {filtered.map((vehicle) => (
            <ShowcaseCard
              key={vehicle.id}
              tone="dark"
              vehicle={vehicle}
              seasonConfig={seasonConfig}
              startDate={startDate}
              endDate={endDate}
              totalDays={totalDays}
              pickupLocation={pickupLocation}
              dropoffLocation={dropoffLocation}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
