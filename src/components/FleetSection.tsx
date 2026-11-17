'use client';

import React, { useState, useMemo } from 'react';
import { Vehicle } from '@/types';
import VehicleCard from './VehicleCard';
import { Car, Truck, Anchor, Sparkles } from 'lucide-react';

interface FleetSectionProps {
  initialVehicles: Vehicle[];
}

export default function FleetSection({ initialVehicles }: FleetSectionProps) {
  const [filterType, setFilterType] = useState<'all' | 'car' | 'van' | 'boat'>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'price_asc' | 'price_desc' | 'popular'>('popular');

  const filteredVehicles = useMemo(() => {
    return initialVehicles
      .filter((v) => {
        if (filterType !== 'all' && v.type !== filterType) return false;
        if (selectedCategory !== 'all' && v.category !== selectedCategory) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price_asc') return a.pricePerDay - b.pricePerDay;
        if (sortBy === 'price_desc') return b.pricePerDay - a.pricePerDay;
        return 0;
      });
  }, [initialVehicles, filterType, selectedCategory, sortBy]);

  return (
    <section id="fleet-listing" className="py-20 bg-slate-50 border-t border-slate-200/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-1.5 bg-prime-100 text-prime-800 text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full mb-3">
            <Sparkles className="w-3.5 h-3.5 text-prime-600" />
            Flotte Récente & Parfaitement Entretenue
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-dark-900 tracking-tight">
            Choisissez Votre Véhicule ou Bateau sur la Costa del Sol
          </h2>
          <p className="mt-3 text-slate-600 text-base">
            De la citadine agile pour sillonner Málaga, au van 9 places pour les familles et golfeurs, jusqu’au bateau à moteur pour les criques de Benalmádena.
          </p>
        </div>

        {/* Filter Navigation Bar */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-3 rounded-2xl border border-slate-200/80 shadow-sm mb-10">
          {/* Main Category Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 w-full md:w-auto">
            <button
              onClick={() => {
                setFilterType('all');
                setSelectedCategory('all');
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                filterType === 'all'
                  ? 'bg-dark-900 text-white shadow'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Tous ({initialVehicles.length})
            </button>
            <button
              onClick={() => {
                setFilterType('car');
                setSelectedCategory('all');
              }}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                filterType === 'car'
                  ? 'bg-prime-500 text-white shadow-md shadow-prime-500/20'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Car className="w-3.5 h-3.5" />
              Voitures ({initialVehicles.filter((v) => v.type === 'car').length})
            </button>
            <button
              onClick={() => {
                setFilterType('van');
                setSelectedCategory('all');
              }}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                filterType === 'van'
                  ? 'bg-prime-500 text-white shadow-md shadow-prime-500/20'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Truck className="w-3.5 h-3.5" />
              Utilitaires ({initialVehicles.filter((v) => v.type === 'van').length})
            </button>
            <button
              onClick={() => {
                setFilterType('boat');
                setSelectedCategory('all');
              }}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                filterType === 'boat'
                  ? 'bg-cyan-600 text-white shadow-md shadow-cyan-600/20'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Anchor className="w-3.5 h-3.5" />
              Bateaux ({initialVehicles.filter((v) => v.type === 'boat').length})
            </button>
          </div>

          {/* Sort Select */}
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 w-full md:w-auto justify-end">
            <span>Trier par :</span>
            <select
              value={sortBy}
              onChange={(e: any) => setSortBy(e.target.value)}
              className="bg-slate-50 border border-slate-200 text-slate-900 rounded-xl px-3 py-2 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-prime-500 cursor-pointer"
            >
              <option value="popular">Recommandés</option>
              <option value="price_asc">Prix croissant</option>
              <option value="price_desc">Prix décroissant</option>
            </select>
          </div>
        </div>

        {/* Vehicles Grid */}
        {filteredVehicles.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredVehicles.map((vehicle) => (
              <VehicleCard key={vehicle.id} vehicle={vehicle} totalDays={5} />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 max-w-md mx-auto">
            <Car className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-slate-800">Aucun véhicule dans cette sélection</h3>
            <p className="text-xs text-slate-500 mt-1">
              Essayez de changer de catégorie ou contactez-nous directement pour une demande sur mesure.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
