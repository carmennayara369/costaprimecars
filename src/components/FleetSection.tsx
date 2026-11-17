'use client';

import React, { useState, useMemo } from 'react';
import { Vehicle } from '@/types';
import VehicleCard from './VehicleCard';
import { SlidersHorizontal, ArrowUpDown } from 'lucide-react';

interface FleetSectionProps {
  initialVehicles: Vehicle[];
}

export default function FleetSection({ initialVehicles }: FleetSectionProps) {
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterType, setFilterType] = useState<string>('all');
  const [totalDays, setTotalDays] = useState<number>(2);

  const filteredVehicles = useMemo(() => {
    return initialVehicles.filter((v) => {
      if (filterCategory !== 'all') {
        if (filterCategory === 'luxury' && v.category !== 'sedan') return false;
        if (filterCategory === 'suv' && v.category !== 'suv') return false;
        if (filterCategory === 'vans' && v.type !== 'van') return false;
        if (filterCategory === 'boats' && v.type !== 'boat') return false;
      }
      if (filterType !== 'all' && v.type !== filterType) return false;
      return true;
    });
  }, [initialVehicles, filterCategory, filterType]);

  return (
    <section id="fleet-listing" className="py-12 bg-[#f8fafc]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Header Filter Bar (Reproduction exacte de la capture Solo Rent a Car) */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">
              Flota de Vehículos & Barcos
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {filteredVehicles.length} opciones disponibles para tus fechas
            </p>
          </div>

          {/* Boutons en haut à droite comme sur la capture */}
          <div className="flex items-center gap-2 self-end sm:self-auto flex-wrap">
            {/* Bouton Todos */}
            <button
              onClick={() => {
                setFilterCategory('all');
                setFilterType('all');
              }}
              className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all border ${
                filterCategory === 'all'
                  ? 'border-[#e11d48] text-[#e11d48] bg-white shadow-sm'
                  : 'border-slate-200 text-slate-700 bg-white hover:border-slate-300'
              }`}
            >
              ↓ Todos
            </button>

            {/* Bouton Lujo & Deportivos */}
            <button
              onClick={() => setFilterCategory('luxury')}
              className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all border ${
                filterCategory === 'luxury'
                  ? 'border-[#e11d48] text-[#e11d48] bg-white shadow-sm'
                  : 'border-slate-200 text-slate-700 bg-white hover:border-slate-300'
              }`}
            >
              Lujo & Deportivos
            </button>

            {/* Bouton SUV */}
            <button
              onClick={() => setFilterCategory('suv')}
              className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all border ${
                filterCategory === 'suv'
                  ? 'border-[#e11d48] text-[#e11d48] bg-white shadow-sm'
                  : 'border-slate-200 text-slate-700 bg-white hover:border-slate-300'
              }`}
            >
              SUV
            </button>

            {/* Bouton Furgonetas */}
            <button
              onClick={() => setFilterCategory('vans')}
              className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all border ${
                filterCategory === 'vans'
                  ? 'border-[#e11d48] text-[#e11d48] bg-white shadow-sm'
                  : 'border-slate-200 text-slate-700 bg-white hover:border-slate-300'
              }`}
            >
              Furgonetas (9 Plazas)
            </button>

            {/* Bouton Barcos */}
            <button
              onClick={() => setFilterCategory('boats')}
              className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all border ${
                filterCategory === 'boats'
                  ? 'border-cyan-600 text-cyan-700 bg-cyan-50 shadow-sm'
                  : 'border-slate-200 text-slate-700 bg-white hover:border-slate-300'
              }`}
            >
              🚤 Barcos Puerto Marina
            </button>

            {/* Bouton Icône Filtres */}
            <button
              onClick={() => {
                // Toggle simple de filtre
                setFilterCategory('all');
                setFilterType('all');
              }}
              title="Filtres avancés"
              className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:border-slate-400 hover:text-slate-900 shadow-sm transition-all"
            >
              <SlidersHorizontal className="w-4 h-4 stroke-[2]" />
            </button>
          </div>
        </div>

        {/* LISTE DES CARTES VÉHICULES (Format Ligne Horizontale comme Solo Rent a Car) */}
        <div className="space-y-4">
          {filteredVehicles.map((vehicle) => (
            <VehicleCard
              key={vehicle.id}
              vehicle={vehicle}
              totalDays={totalDays}
              pickupLocation="malaga-airport"
              dropoffLocation="malaga-airport"
            />
          ))}
        </div>
      </div>
    </section>
  );
}
