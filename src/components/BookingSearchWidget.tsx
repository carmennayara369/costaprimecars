'use client';

import { useCategories } from '@/lib/categories';
import { useI18n } from '@/lib/i18n';
import React, { useState } from 'react';
import { LOCATIONS } from '@/lib/data';
import { VehicleType } from '@/types';
import { Car, Truck, Anchor, ChevronDown, Sparkles } from 'lucide-react';

interface SearchWidgetProps {
  onSearch?: (filters: {
    type: VehicleType;
    pickupLocation: string;
    dropoffLocation: string;
    startDate: string;
    endDate: string;
    withSkipper?: boolean;
  }) => void;
}

export default function BookingSearchWidget({ onSearch }: SearchWidgetProps) {
  const categories = useCategories();
  const { t, d } = useI18n();
  const today = new Date();
  const defaultStart = new Date(today.getTime() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const defaultEnd = new Date(today.getTime() + 9 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  const [activeType, setActiveType] = useState<VehicleType>('car');
  const [pickupLocation, setPickupLocation] = useState('malaga-airport');
  const [sameLocation, setSameLocation] = useState(true);
  const [dropoffLocation, setDropoffLocation] = useState('malaga-airport');
  const [startDate, setStartDate] = useState(defaultStart);
  const [endDate, setEndDate] = useState(defaultEnd);
  const [pickupTime, setPickupTime] = useState('10:00');
  const [dropoffTime, setDropoffTime] = useState('10:00');

  // Format date DD.MM.YYYY
  const formatDateDisplay = (dateStr: string) => {
    if (!dateStr) return '';
    const [y, m, d] = dateStr.split('-');
    return `${d}.${m}.${y}`;
  };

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

  return (
    <div className="w-full max-w-6xl mx-auto bg-white rounded-2xl sm:rounded-3xl shadow-xl shadow-slate-200/60 border border-slate-100 p-5 sm:p-7 transition-all">
      {/* 1. TABS (Exact Solo Rent a Car layout: TURISMOS, INDUSTRIALES, BARCOS with red/orange accent) */}
      <div className="flex items-center gap-6 sm:gap-10 border-b border-slate-100 pb-3 mb-5 overflow-x-auto no-scrollbar">
        {/* Tab: Turismos */}
        <button
          type="button"
          onClick={() => {
            setActiveType('car');
            if (pickupLocation === 'puerto-marina') setPickupLocation('malaga-airport');
          }}
          className={`flex items-center gap-2 pb-2 text-xs sm:text-sm font-black tracking-wider uppercase transition-all border-b-2 -mb-[14px] cursor-pointer whitespace-nowrap ${
            activeType === 'car'
              ? 'border-prime-500 text-prime-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Car className="w-4 h-4" />
          <span>{t("VOITURES", "TURISMOS", "CARS")}</span>
        </button>

        {/* Tab: Ultra Premium & Supercars */}
        {categories.luxury && (
        <a
          href="#ultra-premium"
          className="flex items-center gap-2 pb-2 text-xs sm:text-sm font-black tracking-wider uppercase transition-all border-b-2 border-transparent hover:border-prime-500 text-slate-700 hover:text-prime-600 -mb-[14px] cursor-pointer whitespace-nowrap"
        >
          <Sparkles className="w-4 h-4 text-prime-500" />
          <span>ULTRA PREMIUM & SUPERCARS</span>
          <span className="bg-prime-500 text-white text-[10px] font-black px-1.5 py-0.5 rounded-full">
            VIP
          </span>
        </a>
        )}

        {/* Tab: Industriales */}
        {categories.van && (
        <button
          type="button"
          onClick={() => {
            setActiveType('van');
            if (pickupLocation === 'puerto-marina') setPickupLocation('malaga-airport');
          }}
          className={`flex items-center gap-2.5 pb-2 text-xs sm:text-sm font-black tracking-wider uppercase transition-all border-b-2 -mb-[14px] cursor-pointer ${
            activeType === 'van'
              ? 'border-prime-500 text-prime-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Truck className="w-4 h-4" />
          <span>{t("UTILITAIRES", "INDUSTRIALES", "VANS")}</span>
        </button>
        )}

        {/* Tab: Barcos */}
        {categories.boat && (
        <button
          type="button"
          onClick={() => {
            setActiveType('boat');
            setPickupLocation('marbella-puerto-banus');
            setDropoffLocation('marbella-puerto-banus');
          }}
          className={`flex items-center gap-2.5 pb-2 text-xs sm:text-sm font-black tracking-wider uppercase transition-all border-b-2 -mb-[14px] cursor-pointer ${
            activeType === 'boat'
              ? 'border-prime-500 text-prime-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Anchor className="w-4 h-4" />
          <span>YACHT CRANCHI 44T</span>
          <span className="bg-prime-50 text-prime-600 text-[10px] font-black px-1.5 py-0.5 rounded-full border border-prime-200">
            2020
          </span>
        </button>
        )}
      </div>

      {/* 2. FORM ROW (Lugar, Recogida, Devolución, Botón Mostrar ofertas) */}
      <form onSubmit={handleSearch} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          {/* Col 1: Lugar de recogida/devolución */}
          <div className="md:col-span-4 space-y-1">
            <label className="text-[11px] sm:text-xs font-semibold text-slate-400 block">
              {t("Lieu de prise en charge et de retour", "Lugar de recogida/devolución", "Pick-up and drop-off location")}
            </label>
            <div className="relative">
              <select
                value={pickupLocation}
                onChange={(e) => setPickupLocation(e.target.value)}
                className="w-full bg-slate-50/80 hover:bg-slate-100/70 border border-slate-200/80 text-slate-900 rounded-xl px-3.5 py-3 text-sm font-extrabold focus:outline-none focus:ring-2 focus:ring-prime-500 focus:bg-white transition-all appearance-none cursor-pointer pr-10"
              >
                {LOCATIONS.filter((l) => (activeType === 'boat' ? l.type === 'port' : true)).map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {d(loc.name)}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            </div>
          </div>

          {/* Col 2: Fecha/hora de recogida */}
          <div className="md:col-span-3 space-y-1">
            <label className="text-[11px] sm:text-xs font-semibold text-slate-400 block">
              {t("Date et heure de départ", "Fecha/hora de recogida", "Pick-up date/time")}
            </label>
            <div className="flex items-center gap-1.5 bg-slate-50/80 hover:bg-slate-100/70 border border-slate-200/80 rounded-xl px-3 py-1.5 focus-within:ring-2 focus-within:ring-prime-500 focus-within:bg-white transition-all">
              <input
                type="date"
                value={startDate}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => setStartDate(e.target.value)}
                className="bg-transparent text-slate-900 font-extrabold text-sm focus:outline-none cursor-pointer w-full py-1.5"
              />
              <select
                value={pickupTime}
                onChange={(e) => setPickupTime(e.target.value)}
                className="bg-transparent text-slate-700 font-bold text-xs focus:outline-none cursor-pointer py-1.5 border-l border-slate-200 pl-2"
              >
                {['08:00', '09:00', '10:00', '11:00', '12:00', '14:00', '16:00', '18:00', '20:00', '22:00'].map(
                  (t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  )
                )}
              </select>
            </div>
          </div>

          {/* Col 3: Fecha/hora de devolución */}
          <div className="md:col-span-3 space-y-1">
            <label className="text-[11px] sm:text-xs font-semibold text-slate-400 block">
              {t("Date et heure de retour", "Fecha/hora de devolución", "Drop-off date/time")}
            </label>
            <div className="flex items-center gap-1.5 bg-slate-50/80 hover:bg-slate-100/70 border border-slate-200/80 rounded-xl px-3 py-1.5 focus-within:ring-2 focus-within:ring-prime-500 focus-within:bg-white transition-all">
              <input
                type="date"
                value={endDate}
                min={startDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="bg-transparent text-slate-900 font-extrabold text-sm focus:outline-none cursor-pointer w-full py-1.5"
              />
              <select
                value={dropoffTime}
                onChange={(e) => setDropoffTime(e.target.value)}
                className="bg-transparent text-slate-700 font-bold text-xs focus:outline-none cursor-pointer py-1.5 border-l border-slate-200 pl-2"
              >
                {['08:00', '09:00', '10:00', '11:00', '12:00', '14:00', '16:00', '18:00', '20:00', '22:00'].map(
                  (t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  )
                )}
              </select>
            </div>
          </div>

          {/* Col 4: Botón Mostrar ofertas */}
          <div className="md:col-span-2">
            <button
              type="submit"
              className="w-full h-[46px] flex items-center justify-center bg-prime-500 hover:bg-prime-600 active:scale-[0.98] text-white font-extrabold text-sm tracking-wide rounded-xl shadow-md shadow-prime-500/25 transition-all cursor-pointer"
            >
              {t("Voir les offres", "Mostrar ofertas", "Show offers")}
            </button>
          </div>
        </div>

        {/* 3. SUB-ROW: Checkbox "Devolución en la misma oficina" */}
        <div className="flex flex-wrap items-center justify-between pt-1 text-xs">
          <label className="inline-flex items-center gap-2 cursor-pointer select-none text-slate-700 hover:text-slate-900 font-medium">
            <input
              type="checkbox"
              checked={sameLocation}
              onChange={(e) => setSameLocation(e.target.checked)}
              className="w-4 h-4 rounded text-prime-500 focus:ring-prime-500 border-slate-300 accent-prime-500 cursor-pointer"
            />
            <span>{t("Retour au même lieu", "Devolución en la misma oficina", "Return to the same location")}</span>
          </label>

          {pickupLocation === 'malaga-airport' && (
            <span className="text-[11px] font-bold text-emerald-600 flex items-center gap-1">
              {t("✓ Livraison VIP au terminal de l’aéroport, sans file", "✓ Entrega VIP en la terminal del aeropuerto sin colas", "✓ VIP delivery at the airport terminal, no queues")}
            </span>
          )}
        </div>

        {/* Dropoff location selector if unchecked */}
        {!sameLocation && activeType !== 'boat' && (
          <div className="pt-2 animate-fadeIn">
            <label className="text-[11px] font-semibold text-slate-500 block mb-1">
              {t("Autre lieu de retour", "Lugar de devolución diferente", "Different drop-off location")}
            </label>
            <div className="relative max-w-md">
              <select
                value={dropoffLocation}
                onChange={(e) => setDropoffLocation(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-xl px-3.5 py-2.5 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-prime-500 cursor-pointer appearance-none pr-10"
              >
                {LOCATIONS.filter((l) => l.type !== 'port').map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {d(loc.name)}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
