'use client';

import { useCategories } from '@/lib/categories';
import { useI18n } from '@/lib/i18n';
import React, { useRef, useState } from 'react';
import LocationOptions from './LocationOptions';
import { locationRegion, regionOfLocationId } from '@/lib/regions';
import { VehicleType } from '@/types';

/** Types de véhicules, plus la collection Ultra Premium (voitures). */
type SearchType = VehicleType | 'luxury';

interface SearchWidgetProps {
  onSearch?: (filters: {
    type: SearchType;
    pickupLocation: string;
    dropoffLocation: string;
    startDate: string;
    endDate: string;
    withSkipper?: boolean;
  }) => void;
}

const TIMES = ['08:00', '09:00', '10:00', '11:00', '12:00', '14:00', '16:00', '18:00', '20:00', '22:00'];

export default function BookingSearchWidget({ onSearch }: SearchWidgetProps) {
  const categories = useCategories();
  const { t, d } = useI18n();
  const today = new Date();
  const defaultStart = new Date(today.getTime() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const defaultEnd = new Date(today.getTime() + 9 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  const [activeType, setActiveType] = useState<SearchType>('car');
  // Lieux choisis avant de passer sur le yacht (qui impose un port)
  const landLocations = useRef({ pickup: 'malaga-airport', dropoff: 'malaga-airport' });
  const [pickupLocation, setPickupLocation] = useState('malaga-airport');
  const [sameLocation, setSameLocation] = useState(true);
  const [dropoffLocation, setDropoffLocation] = useState('malaga-airport');
  const [startDate, setStartDate] = useState(defaultStart);
  const [endDate, setEndDate] = useState(defaultEnd);
  const [pickupTime, setPickupTime] = useState('10:00');
  const [dropoffTime, setDropoffTime] = useState('10:00');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSearch) {
      onSearch({
        type: activeType,
        pickupLocation,
        dropoffLocation: sameLocation ? pickupLocation : dropoffLocation,
        startDate,
        endDate,
      });
    }
  };

  const labelClass = 'block text-[11px] font-semibold text-slate-400 mb-1.5';
  const fieldClass =
    'w-full min-w-0 h-11 rounded-lg bg-slate-50 border border-transparent px-3 text-sm font-bold text-slate-900 cursor-pointer focus:outline-none focus:border-prime-500 focus:bg-white';
  const tabClass = (active: boolean) =>
    `pb-2 border-b-2 text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
      active ? 'border-prime-500 text-slate-900' : 'border-transparent text-slate-400 hover:text-slate-700'
    }`;

  const selectType = (type: SearchType) => {
    if (type === 'boat' && activeType !== 'boat') {
      landLocations.current = { pickup: pickupLocation, dropoff: dropoffLocation };
      setPickupLocation('marbella-puerto-banus');
      setDropoffLocation('marbella-puerto-banus');
    } else if (type !== 'boat' && activeType === 'boat') {
      setPickupLocation(landLocations.current.pickup);
      setDropoffLocation(landLocations.current.dropoff);
    }
    setActiveType(type);
  };

  return (
    <div className="w-full max-w-6xl mx-auto rounded-2xl bg-white border border-slate-100 shadow-lg shadow-slate-200/60 p-5 sm:p-6">
      <div className="mb-5 flex items-center gap-6 sm:gap-8 overflow-x-auto no-scrollbar">
        <button type="button" onClick={() => selectType('car')} className={tabClass(activeType === 'car')}>
          {t("Voitures", "Turismos", "Cars")}
        </button>
        {categories.luxury && (
          <button type="button" onClick={() => selectType('luxury')} className={tabClass(activeType === 'luxury')}>
            Ultra Premium
          </button>
        )}
        {categories.van && (
          <button type="button" onClick={() => selectType('van')} className={tabClass(activeType === 'van')}>
            {t("Utilitaires", "Furgonetas", "Vans")}
          </button>
        )}
        {categories.boat && (
          <button type="button" onClick={() => selectType('boat')} className={tabClass(activeType === 'boat')}>
            Yacht
          </button>
        )}
      </div>

      <form onSubmit={handleSearch}>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <label className="md:col-span-12 xl:col-span-4">
            <span className={labelClass}>
              {sameLocation
                ? t("Lieu de prise en charge et de retour", "Lugar de recogida/devolución", "Pick-up and drop-off location")
                : t("Lieu de prise en charge", "Lugar de recogida", "Pick-up location")}
            </span>
            <select
              value={pickupLocation}
              onChange={(e) => {
                const next = e.target.value;
                setPickupLocation(next);
                // Pas de retour d'une région à l'autre
                if (regionOfLocationId(next) !== regionOfLocationId(dropoffLocation)) setDropoffLocation(next);
              }}
              className={fieldClass}
            >
              <LocationOptions filter={(l) => activeType !== 'boat' || l.type === 'port'} />
            </select>
          </label>

          {[
            { label: t("Départ", "Recogida", "Pick-up"), date: startDate, setDate: setStartDate, min: new Date().toISOString().split('T')[0], time: pickupTime, setTime: setPickupTime },
            { label: t("Retour", "Devolución", "Drop-off"), date: endDate, setDate: setEndDate, min: startDate, time: dropoffTime, setTime: setDropoffTime },
          ].map((f) => (
            <div key={f.label} className="md:col-span-6 xl:col-span-3">
              <span className={labelClass}>{f.label}</span>
              <div className="flex gap-2">
                <input
                  type="date"
                  required
                  aria-label={`${t("Date", "Fecha", "Date")} - ${f.label}`}
                  value={f.date}
                  min={f.min}
                  onChange={(e) => f.setDate(e.target.value)}
                  className={fieldClass}
                />
                <select
                  aria-label={`${t("Heure", "Hora", "Time")} - ${f.label}`}
                  value={f.time}
                  onChange={(e) => f.setTime(e.target.value)}
                  className={`${fieldClass} !w-[5.5rem] shrink-0 !px-2`}
                >
                  {TIMES.map((time) => (
                    <option key={time}>{time}</option>
                  ))}
                </select>
              </div>
            </div>
          ))}

          <button
            type="submit"
            className="md:col-span-12 xl:col-span-2 h-11 rounded-lg bg-gradient-to-r from-prime-500 to-prime-600 hover:brightness-105 active:scale-[0.98] text-white font-extrabold text-sm transition cursor-pointer"
          >
            {t("Voir les offres", "Ver ofertas", "Show offers")}
          </button>
        </div>

        <div className="mt-4 flex flex-col sm:flex-row sm:items-center gap-3">
          <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={sameLocation}
              onChange={(e) => setSameLocation(e.target.checked)}
              className="w-4 h-4 accent-prime-500 cursor-pointer"
            />
            {t("Retour au même lieu", "Devolución en el mismo lugar", "Return to the same location")}
          </label>
          {!sameLocation && activeType !== 'boat' && (
            <select
              aria-label={t("Lieu de retour", "Lugar de devolución", "Drop-off location")}
              value={dropoffLocation}
              onChange={(e) => setDropoffLocation(e.target.value)}
              className={`${fieldClass} sm:!w-auto sm:min-w-72`}
            >
              <LocationOptions
                filter={(l) => l.type !== 'port' && locationRegion(l) === regionOfLocationId(pickupLocation)}
              />
            </select>
          )}
        </div>
      </form>
    </div>
  );
}
