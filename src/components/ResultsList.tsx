'use client';

import { categoriesOf, isCabrio } from '@/lib/catalog';
import LocationOptions from './LocationOptions';
import { locationRegion, regionOfLocationId, vehicleRegion } from '@/lib/regions';
import { useI18n } from '@/lib/i18n';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { SlidersHorizontal } from 'lucide-react';
import { getVehicleEffectiveRate } from '@/lib/pricing';
import { SeasonConfig, Vehicle } from '@/types';
import VehicleCard from './VehicleCard';
import ShowcaseCard from './ShowcaseCard';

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

const EXTRA_FILTERS: { id: Filter; label: [string, string, string] }[] = [
  { id: 'cabrio', label: ['Cabriolets', 'Descapotables', 'Convertibles'] },
  { id: 'suv', label: ['SUV & 7 places', 'SUV & 7 plazas', 'SUV & 7 seats'] },
  { id: 'van', label: ['Utilitaires', 'Furgonetas', 'Vans'] },
  { id: 'boat', label: ['Yacht', 'Yate', 'Yacht'] },
];

function matches(v: Vehicle, filter: Filter) {
  if (filter === 'luxury') return v.category === 'ultra_premium';
  if (filter === 'cabrio') return isCabrio(v);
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
  const { t } = useI18n();
  // Seuls les véhicules de la région choisie, avec les catégories correspondantes
  const region = regionOfLocationId(search.pickup);
  const local = vehicles.filter((v) => vehicleRegion(v) === region);
  const categories = categoriesOf(local);
  const router = useRouter();
  const [form, setForm] = useState(search);
  const [sameLocation, setSameLocation] = useState(search.pickup === search.dropoff);
  // Catégorie demandée par la recherche, si elle a des véhicules
  const [filter, setFilter] = useState<Filter>(() => {
    const asked = (['luxury', 'van', 'boat'] as const).find((f) => f === search.type);
    return asked && local.some((v) => matches(v, asked)) ? asked : 'all';
  });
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
  const results = local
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
              {sameLocation
                ? t("Lieu de prise en charge et de retour", "Lugar de recogida/devolución", "Pick-up and drop-off location")
                : t("Lieu de prise en charge", "Lugar de recogida", "Pick-up location")}
            </span>
            <select
              value={form.pickup}
              onChange={(e) => {
                const pickup = e.target.value;
                const sameRegion = regionOfLocationId(pickup) === regionOfLocationId(form.dropoff);
                setForm({ ...form, pickup, dropoff: sameRegion ? form.dropoff : pickup });
              }}
              className={fieldClass}
            >
              <LocationOptions />
            </select>
          </label>

          {(
            [
              [t("Départ", "Recogida", "Pick-up"), 'start', 'startTime'],
              [t("Retour", "Devolución", "Drop-off"), 'end', 'endTime'],
            ] as const
          ).map(([label, date, time]) => (
            <div key={date} className="md:col-span-3">
              <span className={labelClass}>{label}</span>
              <div className="flex gap-3">
                <input
                  type="date"
                  required
                  aria-label={`${t("Date", "Fecha", "Date")} - ${label}`}
                  min={date === 'end' ? form.start : undefined}
                  value={form[date]}
                  onChange={set(date)}
                  className={fieldClass}
                />
                <select
                  aria-label={`${t("Heure", "Hora", "Time")} - ${label}`}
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
            {t("Voir les offres", "Ver ofertas", "Show offers")}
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
            {t("Retour au même lieu", "Devolución en el mismo lugar", "Return to the same location")}
          </label>
          {!sameLocation && (
            <select
              aria-label={t("Lieu de retour", "Lugar de devolución", "Drop-off location")}
              value={form.dropoff}
              onChange={set('dropoff')}
              className={`${fieldClass} sm:max-w-sm`}
            >
              <LocationOptions filter={(l) => locationRegion(l) === regionOfLocationId(form.pickup)} />
            </select>
          )}
        </div>
      </form>

      <div className="mt-8 mb-5 flex flex-wrap justify-end gap-2">
        <button type="button" className={pill(filter === 'all')} onClick={() => setFilter('all')}>
          {t("Tous", "Todos", "All")}
        </button>
        {categories.luxury && (
        <button type="button" className={pill(filter === 'luxury')} onClick={() => setFilter('luxury')}>
          Luxury & Sport
        </button>
        )}
        <button
          type="button"
          aria-label={t("Plus de filtres", "Más filtros", "More filters")}
          aria-expanded={showMore}
          onClick={() => setShowMore(!showMore)}
          className="p-2.5 rounded-lg border border-prime-500 text-prime-600 cursor-pointer"
        >
          <SlidersHorizontal className="w-4 h-4" />
        </button>
        {showMore && (
          <div className="w-full flex flex-wrap justify-end gap-2">
            {EXTRA_FILTERS.filter((f) => categories[f.id as keyof typeof categories]).map((f) => (
              <button key={f.id} type="button" className={pill(filter === f.id)} onClick={() => setFilter(f.id)}>
                {t(...f.label)}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Catégorie premium : cartes vitrine ; les autres gardent la liste détaillée */}
      <div className={filter === 'luxury' ? 'grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-10' : 'space-y-5'}>
        {results.map((vehicle) => {
          const Card = filter === 'luxury' ? ShowcaseCard : VehicleCard;
          return (
          <Card
            key={vehicle.id}
            vehicle={vehicle}
            seasonConfig={seasonConfig}
            totalDays={days}
            pickupLocation={search.pickup}
            dropoffLocation={search.dropoff}
            startDate={search.start}
            endDate={search.end}
          />
          );
        })}
        {results.length === 0 && (
          <p className="py-12 text-center text-sm text-slate-500">{t("Aucun véhicule pour ce filtre.", "No hay vehículos para este filtro.", "No vehicles match this filter.")}</p>
        )}
      </div>
    </main>
  );
}
