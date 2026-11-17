'use client';

import React, { useState } from 'react';
import { LOCATIONS } from '@/lib/data';
import { VehicleType } from '@/types';
import { Car, Truck, Anchor, Calendar, Clock, MapPin, ChevronRight, CheckCircle2 } from 'lucide-react';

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
  // Dates par défaut (aujourd'hui + 3 jours pour 5 jours de location)
  const today = new Date();
  const defaultStart = new Date(today.getTime() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const defaultEnd = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  const [activeType, setActiveType] = useState<VehicleType>('car');
  const [pickupLocation, setPickupLocation] = useState('malaga-airport');
  const [sameLocation, setSameLocation] = useState(true);
  const [dropoffLocation, setDropoffLocation] = useState('malaga-airport');
  const [startDate, setStartDate] = useState(defaultStart);
  const [endDate, setEndDate] = useState(defaultEnd);
  const [pickupTime, setPickupTime] = useState('10:00');
  const [dropoffTime, setDropoffTime] = useState('10:00');
  const [withSkipper, setWithSkipper] = useState(false);

  // Calcul du nombre de jours
  const startTimestamp = new Date(`${startDate}T${pickupTime}`).getTime();
  const endTimestamp = new Date(`${endDate}T${dropoffTime}`).getTime();
  const calculatedDays = Math.max(1, Math.ceil((endTimestamp - startTimestamp) / (1000 * 60 * 60 * 24)));

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSearch) {
      onSearch({
        type: activeType,
        pickupLocation,
        dropoffLocation: sameLocation ? pickupLocation : dropoffLocation,
        startDate,
        endDate,
        withSkipper,
      });
    }

    // Scroll automatique vers la flotte
    const targetElement = document.getElementById('fleet-listing');
    if (targetElement) {
      targetElement.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden">
      {/* Top Tabs - Categories inspired by Solo Rent a Car */}
      <div className="grid grid-cols-3 bg-slate-900 border-b border-slate-800 text-white p-1.5 gap-1.5">
        <button
          type="button"
          onClick={() => {
            setActiveType('car');
            if (pickupLocation === 'puerto-marina') setPickupLocation('malaga-airport');
          }}
          className={`flex items-center justify-center gap-2.5 py-3.5 px-4 rounded-2xl font-bold text-sm transition-all ${
            activeType === 'car'
              ? 'bg-prime-500 text-white shadow-lg shadow-prime-500/30'
              : 'text-slate-300 hover:text-white hover:bg-white/5'
          }`}
        >
          <Car className="w-5 h-5" />
          <span>Voitures & SUV</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveType('van');
            if (pickupLocation === 'puerto-marina') setPickupLocation('malaga-airport');
          }}
          className={`flex items-center justify-center gap-2.5 py-3.5 px-4 rounded-2xl font-bold text-sm transition-all ${
            activeType === 'van'
              ? 'bg-prime-500 text-white shadow-lg shadow-prime-500/30'
              : 'text-slate-300 hover:text-white hover:bg-white/5'
          }`}
        >
          <Truck className="w-5 h-5" />
          <span>Utilitaires & 9 Places</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveType('boat');
            setPickupLocation('puerto-marina');
            setDropoffLocation('puerto-marina');
          }}
          className={`flex items-center justify-center gap-2.5 py-3.5 px-4 rounded-2xl font-bold text-sm transition-all relative ${
            activeType === 'boat'
              ? 'bg-prime-500 text-white shadow-lg shadow-prime-500/30'
              : 'text-slate-300 hover:text-white hover:bg-white/5'
          }`}
        >
          <Anchor className="w-5 h-5" />
          <span>Location Bateaux</span>
          <span className="hidden sm:inline-block bg-white/20 text-[10px] px-1.5 py-0.5 rounded font-bold uppercase">
            Marina
          </span>
        </button>
      </div>

      {/* Form Content */}
      <form onSubmit={handleSearch} className="p-6 md:p-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Pickup Location */}
          <div className="space-y-1.5">
            <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
              <MapPin className="w-3.5 h-3.5 text-prime-500" />
              Lieu de Prise en Charge
            </label>
            <div className="relative">
              <select
                value={pickupLocation}
                onChange={(e) => setPickupLocation(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-xl px-3.5 py-3 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-prime-500 focus:bg-white transition-all appearance-none cursor-pointer"
              >
                {LOCATIONS.filter((l) => (activeType === 'boat' ? l.type === 'port' : true)).map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.name}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-400">
                <ChevronRight className="w-4 h-4 rotate-90" />
              </div>
            </div>
            {pickupLocation === 'malaga-airport' && (
              <span className="text-[11px] font-semibold text-emerald-600 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Livraison VIP gratuite au terminal
              </span>
            )}
          </div>

          {/* Dropoff Location (if different) */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                Lieu de Restitution
              </label>
              {activeType !== 'boat' && (
                <label className="text-[11px] text-slate-500 cursor-pointer flex items-center gap-1">
                  <input
                    type="checkbox"
                    checked={sameLocation}
                    onChange={(e) => setSameLocation(e.target.checked)}
                    className="rounded text-prime-500 focus:ring-prime-500"
                  />
                  <span>Même lieu</span>
                </label>
              )}
            </div>
            <div className="relative">
              <select
                disabled={sameLocation && activeType !== 'boat'}
                value={sameLocation ? pickupLocation : dropoffLocation}
                onChange={(e) => setDropoffLocation(e.target.value)}
                className={`w-full border rounded-xl px-3.5 py-3 text-sm font-semibold transition-all appearance-none ${
                  sameLocation && activeType !== 'boat'
                    ? 'bg-slate-100/70 border-slate-200 text-slate-400 cursor-not-allowed'
                    : 'bg-slate-50 border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-prime-500 focus:bg-white cursor-pointer'
                }`}
              >
                {LOCATIONS.filter((l) => (activeType === 'boat' ? l.type === 'port' : true)).map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.name}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-400">
                <ChevronRight className="w-4 h-4 rotate-90" />
              </div>
            </div>
          </div>

          {/* Pickup Date & Time */}
          <div className="space-y-1.5">
            <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
              <Calendar className="w-3.5 h-3.5 text-prime-500" />
              Départ (Date & Heure)
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              <input
                type="date"
                value={startDate}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => setStartDate(e.target.value)}
                className="col-span-2 bg-slate-50 border border-slate-200 text-slate-900 rounded-xl px-3 py-2.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-prime-500 focus:bg-white transition-all cursor-pointer"
              />
              <select
                value={pickupTime}
                onChange={(e) => setPickupTime(e.target.value)}
                className="bg-slate-50 border border-slate-200 text-slate-900 rounded-xl px-2 py-2.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-prime-500 cursor-pointer"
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

          {/* Dropoff Date & Time */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                <Calendar className="w-3.5 h-3.5 text-prime-500" />
                Retour (Date & Heure)
              </label>
              <span className="text-[11px] font-bold text-prime-600 bg-prime-50 px-2 py-0.5 rounded-full">
                {calculatedDays} {calculatedDays > 1 ? 'Jours' : 'Jour'}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              <input
                type="date"
                value={endDate}
                min={startDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="col-span-2 bg-slate-50 border border-slate-200 text-slate-900 rounded-xl px-3 py-2.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-prime-500 focus:bg-white transition-all cursor-pointer"
              />
              <select
                value={dropoffTime}
                onChange={(e) => setDropoffTime(e.target.value)}
                className="bg-slate-50 border border-slate-200 text-slate-900 rounded-xl px-2 py-2.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-prime-500 cursor-pointer"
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
        </div>

        {/* Boat Extra Options if Boat selected */}
        {activeType === 'boat' && (
          <div className="bg-prime-50/70 border border-prime-200 rounded-2xl p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-prime-500 text-white rounded-xl">
                <Anchor className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">Option Skipper Professionnel (Capitaine)</h4>
                <p className="text-xs text-slate-600">
                  Idéal si vous n'avez pas de permis bateau ou souhaitez simplement profiter sans stress.
                </p>
              </div>
            </div>
            <label className="flex items-center gap-2 cursor-pointer font-bold text-sm text-slate-800 bg-white px-4 py-2 rounded-xl border border-slate-200 shadow-sm">
              <input
                type="checkbox"
                checked={withSkipper}
                onChange={(e) => setWithSkipper(e.target.checked)}
                className="w-4 h-4 text-prime-500 rounded focus:ring-prime-500"
              />
              <span>Ajouter un Skipper (+150€/j)</span>
            </label>
          </div>
        )}

        {/* Submit Bar */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-2 border-t border-slate-100">
          <div className="flex items-center gap-4 text-xs text-slate-500">
            <span className="flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Annulation flexible
            </span>
            <span className="flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Zéro frais cachés
            </span>
            <span className="flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Assurance incluse
            </span>
          </div>

          <button
            type="submit"
            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-dark-900 hover:bg-prime-500 hover:text-dark-900 text-white px-8 py-4 rounded-2xl font-black text-sm tracking-wide uppercase transition-all shadow-xl shadow-slate-900/10 active:scale-95 group"
          >
            <span>Afficher les {activeType === 'boat' ? 'Bateaux' : activeType === 'van' ? 'Utilitaires' : 'Véhicules'} Disponibles</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </form>
    </div>
  );
}
