'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { SlidersHorizontal } from 'lucide-react';
import { LOCATIONS } from '@/lib/data';
import { getVehicleEffectiveRate } from '@/lib/pricing';
import { SeasonConfig, Vehicle } from '@/types';
import VehicleCard from './VehicleCard';

export interface Search {
  start: string;
  end: string;
  startTime: string;
  endTime: string;
  pickup: string;
  dropoff: string;
  type: string;
}

type Filter = 'all' | 'luxury' | 'cabrio' | 'suv' | 'van' | 'boat';

const TIMES = ['08:00', '09:00', '10:00', '11:00', '12:00', '14:00', '16:00', '18:00', '20:00', '22:00'];

const EXTRA_FILTERS: { id: Filter; label: string }[] = [
  { id: 'cabrio', label: 'Cabriolets' },
  { id: 'suv', label: 'SUV & 7 plazas' },
  { id: 'van', label: 'Furgonetas' },
  { id: 'boat', label: 'Yacht' },
];

function matches(v: Vehicle, filter: Filter) {
  if (filter === 'luxury') return v.category === 'ultra_premium';
  if (filter === 'cabrio') return /cabrio/i.test(`${v.name} ${v.categoryLabel}`);
  if (filter === 'suv') return v.category === 'suv';
  if (filter === 'van' || filter === 'boat') return v.type === filter;
  return true;
}

const fieldClass =
  'w-full bg-transparent border-b border-slate-200 pb-1.5 text-sm font-extrabold text-slate-900 focus:outline-none focus:border-prime-500 cursor-pointer';
const labelClass = 'block text-xs text-slate-500 mb-1';

export default function ResultsList({
  vehicles,
  seasonConfig,
  search,
}: {
  vehicles: Vehicle[];
  seasonConfig: SeasonConfig;
  search: Search;
}) {
  const router = useRouter();
  const [form, setForm] = useState(search);
  const [sameLocation, setSameLocation] = useState(search.pickup === search.dropoff);
  const [filter, setFilter] = useState<Filter>(
    search.type === 'van' || search.type === 'boat' ? search.type : 'all'
  );
  const [showMore, setShowMore] = useState(filter === 'van' || filter === 'boat');

  const set = (key: keyof Search) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm({ ...form, [key]: e.target.value });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const query = new URLSearchParams({ ...form, dropoff: sameLocation ? form.pickup : form.dropoff });
    router.push(`/resultats?${query}`);
  };

  const days = Math.max(
    1,
    Math.ceil((new Date(search.end).getTime() - new Date(search.start).getTime()) / 86400000)
  );

  // Voitures de la moins chère à la plus chère, puis utilitaires, luxe et bateau
  const rank = (v: Vehicle) =>
    v.type === 'boat' ? 3 : v.category === 'ultra_premium' ? 2 : v.type === 'van' ? 1 : 0;
  const price = (v: Vehicle) => getVehicleEffectiveRate(v, search.start, seasonConfig).dailyRate;
  const results = vehicles
    .filter((v) => matches(v, filter))
    .sort((a, b) => rank(a) - rank(b) || price(a) - price(b));

  const pill = (active: boolean) =>
    `px-6 py-2.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
      active
        ? 'border-prime-500 bg-prime-50 text-slate-900'
        : 'border-transparent bg-slate-50 text-slate-700 hover:bg-slate-100'
    }`;

  return (
    <main className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 flex-1">
      <form
        onSubmit={submit}
        className="rounded-2xl bg-white border border-slate-100 shadow-lg shadow-slate-200/60 p-5 sm:p-6"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-end">
          <label className="md:col-span-4">
            <span className={labelClass}>
              {sameLocation ? 'Lugar de recogida/devolución' : 'Lugar de recogida'}
            </span>
            <select value={form.pickup} onChange={set('pickup')} className={fieldClass}>
              {LOCATIONS.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </select>
          </label>

          {(
            [
              ['Recogida', 'start', 'startTime'],
              ['Devolución', 'end', 'endTime'],
            ] as const
          ).map(([label, date, time]) => (
            <div key={date} className="md:col-span-3">
              <span className={labelClass}>{label}</span>
              <div className="flex gap-3">
                <input
                  type="date"
                  required
                  aria-label={`Fecha de ${label.toLowerCase()}`}
                  min={date === 'end' ? form.start : undefined}
                  value={form[date]}
                  onChange={set(date)}
                  className={fieldClass}
                />
                <select
                  aria-label={`Hora de ${label.toLowerCase()}`}
                  value={form[time]}
                  onChange={set(time)}
                  className={`${fieldClass} w-auto`}
                >
                  {TIMES.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </div>
            </div>
          ))}

          <button
            type="submit"
            className="md:col-span-2 h-11 rounded-lg bg-gradient-to-r from-prime-500 to-prime-600 text-white font-extrabold text-sm cursor-pointer"
          >
            Ver ofertas
          </button>
        </div>

        <div className="mt-4 flex flex-col sm:flex-row sm:items-center gap-3">
          <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={sameLocation}
              onChange={(e) => setSameLocation(e.target.checked)}
              className="w-4 h-4 accent-prime-500"
            />
            Devolución en el mismo lugar
          </label>
          {!sameLocation && (
            <select
              aria-label="Lugar de devolución"
              value={form.dropoff}
              onChange={set('dropoff')}
              className={`${fieldClass} sm:max-w-sm`}
            >
              {LOCATIONS.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </select>
          )}
        </div>
      </form>

      <div className="mt-8 mb-5 flex flex-wrap justify-end gap-2">
        <button type="button" className={pill(filter === 'all')} onClick={() => setFilter('all')}>
          Todos
        </button>
        <button type="button" className={pill(filter === 'luxury')} onClick={() => setFilter('luxury')}>
          Luxury & Sport
        </button>
        <button
          type="button"
          aria-label="Más filtros"
          aria-expanded={showMore}
          onClick={() => setShowMore(!showMore)}
          className="p-2.5 rounded-lg border border-prime-500 text-prime-600 cursor-pointer"
        >
          <SlidersHorizontal className="w-4 h-4" />
        </button>
        {showMore && (
          <div className="w-full flex flex-wrap justify-end gap-2">
            {EXTRA_FILTERS.map((f) => (
              <button key={f.id} type="button" className={pill(filter === f.id)} onClick={() => setFilter(f.id)}>
                {f.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-5">
        {results.map((vehicle) => (
          <VehicleCard
            key={vehicle.id}
            vehicle={vehicle}
            seasonConfig={seasonConfig}
            totalDays={days}
            pickupLocation={search.pickup}
            dropoffLocation={search.dropoff}
            startDate={search.start}
            endDate={search.end}
          />
        ))}
        {results.length === 0 && (
          <p className="py-12 text-center text-sm text-slate-500">No hay vehículos para este filtro.</p>
        )}
      </div>
    </main>
  );
}
