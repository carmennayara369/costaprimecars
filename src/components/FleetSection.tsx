'use client';

import { useCategories } from '@/lib/categories';
import { useI18n } from '@/lib/i18n';
import React, { useState, useMemo, useEffect } from 'react';
import { SeasonConfig, Vehicle } from '@/types';
import ShowcaseCard from './ShowcaseCard';
import { DEFAULT_SEASON_CONFIG } from '@/lib/pricing';
import { SlidersHorizontal, Sparkles } from 'lucide-react';

interface FleetSectionProps {
  initialVehicles: Vehicle[];
  /** Présélection demandée par la bannière Ultra Premium. */
  preset?: { brand: string | null } | null;
  seasonConfig?: SeasonConfig;
  startDate?: string;
  endDate?: string;
  totalDays?: number;
  pickupLocation?: string;
  dropoffLocation?: string;
}

export default function FleetSection({
  initialVehicles,
  preset,
  seasonConfig = DEFAULT_SEASON_CONFIG,
  startDate,
  endDate,
  totalDays = 2,
  pickupLocation = 'malaga-airport',
  dropoffLocation = 'malaga-airport',
}: FleetSectionProps) {
  const categories = useCategories();
  const { t } = useI18n();
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterType, setFilterType] = useState<string>('all');
  const [brand, setBrand] = useState<string | null>(null);

  useEffect(() => {
    if (!preset) return;
    setFilterCategory('ultra_premium');
    setFilterType('all');
    setBrand(preset.brand);
    document.getElementById('fleet-listing')?.scrollIntoView({ behavior: 'smooth' });
  }, [preset]);

  const filteredVehicles = useMemo(() => {
    return initialVehicles.filter((v) => {
      if (filterCategory !== 'all') {
        if (filterCategory === 'ultra_premium' && v.category !== 'ultra_premium') return false;
        if (filterCategory === 'ultra_premium' && brand && v.brand !== brand) return false;
        if (
          filterCategory === 'cabrio' &&
          !v.categoryLabel.toLowerCase().includes('cabrio') &&
          !v.name.toLowerCase().includes('cabrio')
        )
          return false;
        if (filterCategory === 'suv' && v.category !== 'suv') return false;
        if (
          filterCategory === 'standard' &&
          (v.type !== 'car' || v.category === 'ultra_premium')
        )
          return false;
        if (filterCategory === 'vans' && v.type !== 'van') return false;
        if (filterCategory === 'boats' && v.type !== 'boat') return false;
      }
      if (filterType !== 'all' && v.type !== filterType) return false;
      return true;
    });
  }, [initialVehicles, filterCategory, filterType, brand]);

  return (
    <section id="fleet-listing" className="scroll-mt-20 py-12 bg-slate-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Header Filter Bar (Reproduction exacte Solo Rent a Car avec tons Costa Prime) */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">
              {t("Véhicules, supercars & bateaux", "Flota de vehículos, supercars & barcos", "Vehicles, supercars & boats")}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {filteredVehicles.length} {t("offres disponibles pour vos dates", "opciones disponibles para tus fechas", "options available for your dates")}
            </p>
          </div>

          {/* Boutons de filtres aux tons Costa Prime Cars */}
          <div className="flex items-center gap-2 self-end sm:self-auto flex-wrap">
            {/* Bouton Todos */}
            <button
              onClick={() => {
                setFilterCategory('all');
                setFilterType('all');
              }}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                filterCategory === 'all'
                  ? 'border-prime-500 text-prime-600 bg-white shadow-sm'
                  : 'border-slate-200 text-slate-700 bg-white hover:border-slate-300'
              }`}
            >
              {t("↓ Tous", "↓ Todos", "↓ All")}
            </button>

            {/* Bouton Ultra Premium & Supercars */}
            {categories.luxury && (
            <button
              onClick={() => {
                setFilterCategory('ultra_premium');
                setFilterType('all');
                setBrand(null);
              }}
              className={`px-4 py-2.5 rounded-xl text-xs font-black transition-all border flex items-center gap-1.5 cursor-pointer ${
                filterCategory === 'ultra_premium'
                  ? 'border-prime-500 text-white bg-prime-500 shadow-sm'
                  : 'border-prime-200 text-prime-700 bg-prime-50/70 hover:bg-prime-50'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Ultra Premium & Supercars</span>
            </button>
            )}

            {/* Bouton Turismos & SUV (les 13 voitures classiques du parc) */}
            {categories.car && (
            <button
              onClick={() => {
                setFilterCategory('standard');
                setFilterType('car');
              }}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                filterCategory === 'standard'
                  ? 'border-prime-500 text-prime-600 bg-white shadow-sm'
                  : 'border-slate-200 text-slate-700 bg-white hover:border-slate-300'
              }`}
            >
              {t("Voitures", "Turismos", "Cars")} ({initialVehicles.filter((v) => v.type === 'car' && v.category !== 'ultra_premium').length})
            </button>
            )}

            {/* Bouton Cabriolets */}
            {categories.cabrio && (
            <button
              onClick={() => {
                setFilterCategory('cabrio');
                setFilterType('all');
              }}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                filterCategory === 'cabrio'
                  ? 'border-prime-500 text-prime-600 bg-white shadow-sm'
                  : 'border-slate-200 text-slate-700 bg-white hover:border-slate-300'
              }`}
            >
              {t("☀️ Cabriolets", "☀️ Descapotables", "☀️ Convertibles")}
            </button>
            )}

            {/* Bouton SUV & 7 Places */}
            {categories.suv && (
            <button
              onClick={() => {
                setFilterCategory('suv');
                setFilterType('car');
              }}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                filterCategory === 'suv'
                  ? 'border-prime-500 text-prime-600 bg-white shadow-sm'
                  : 'border-slate-200 text-slate-700 bg-white hover:border-slate-300'
              }`}
            >
              {t("SUV & 7 places", "SUV & 7 plazas", "SUV & 7 seats")}
            </button>
            )}

            {/* Bouton Furgonetas */}
            {categories.van && (
            <button
              onClick={() => {
                setFilterCategory('vans');
                setFilterType('all');
              }}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                filterCategory === 'vans'
                  ? 'border-prime-500 text-prime-600 bg-white shadow-sm'
                  : 'border-slate-200 text-slate-700 bg-white hover:border-slate-300'
              }`}
            >
              {t("Utilitaires (9 places)", "Furgonetas (9 plazas)", "Vans (9 seats)")}
            </button>
            )}

            {/* Bouton Barcos */}
            {categories.boat && (
            <button
              onClick={() => {
                setFilterCategory('boats');
                setFilterType('all');
              }}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                filterCategory === 'boats'
                  ? 'border-prime-500 text-prime-600 bg-prime-50/60 shadow-sm'
                  : 'border-slate-200 text-slate-700 bg-white hover:border-slate-300'
              }`}
            >
              🚤 Yacht Cranchi 44T
            </button>
            )}

            {/* Bouton Icône Filtres */}
            <button
              onClick={() => {
                setFilterCategory('all');
                setFilterType('all');
              }}
              title={t("Réinitialiser les filtres", "Restablecer filtros", "Reset filters")}
              className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:border-slate-400 hover:text-slate-900 shadow-sm transition-all cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4 stroke-[2]" />
            </button>
          </div>
        </div>

        {filterCategory === 'ultra_premium' && brand && (
          <button
            type="button"
            onClick={() => setBrand(null)}
            className="mb-6 inline-flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-xs font-bold text-white cursor-pointer"
          >
            {brand} <span aria-hidden="true">✕</span>
          </button>
        )}

        {/* Grille vitrine : le détail est sur la fiche du véhicule */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10">
          {filteredVehicles.map((vehicle) => (
            <ShowcaseCard
              key={vehicle.id}
              vehicle={vehicle}
              seasonConfig={seasonConfig}
              totalDays={totalDays}
              pickupLocation={pickupLocation}
              dropoffLocation={dropoffLocation}
              startDate={startDate}
              endDate={endDate}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
