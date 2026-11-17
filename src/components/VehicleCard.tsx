'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Vehicle } from '@/types';
import {
  Users,
  Briefcase,
  Wind,
  Check,
  ChevronRight,
  Anchor,
  Gauge,
  Shield,
  Layers,
} from 'lucide-react';

interface VehicleCardProps {
  vehicle: Vehicle;
  totalDays?: number;
  pickupLocation?: string;
  dropoffLocation?: string;
  startDate?: string;
  endDate?: string;
}

export default function VehicleCard({
  vehicle,
  totalDays = 2,
  pickupLocation = 'malaga-airport',
  dropoffLocation = 'malaga-airport',
  startDate,
  endDate,
}: VehicleCardProps) {
  // Toggle switch Pago online -15% comme sur la capture Solo Rent a Car
  const [onlineDiscountActive, setOnlineDiscountActive] = useState(true);

  const basePricePerDay = vehicle.pricePerDay;
  const effectivePricePerDay = onlineDiscountActive
    ? Math.round(basePricePerDay * 0.85 * 100) / 100
    : basePricePerDay;

  const totalCalculated = Math.round(effectivePricePerDay * totalDays * 100) / 100;

  const isBoat = vehicle.type === 'boat';
  const isVan = vehicle.type === 'van';

  const queryParams = new URLSearchParams({
    days: totalDays.toString(),
    pickup: pickupLocation,
    dropoff: dropoffLocation,
    discount: onlineDiscountActive ? '15' : '0',
    ...(startDate && { start: startDate }),
    ...(endDate && { end: endDate }),
  }).toString();

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md transition-all duration-200 p-5 sm:p-6 flex flex-col lg:flex-row items-center justify-between gap-6">
      {/* 1. COLONNE GAUCHE : Visuel Voiture / Bateau détouré */}
      <div className="w-full lg:w-3/12 flex flex-col items-center justify-center relative">
        <div className="w-full max-w-[260px] h-40 sm:h-44 flex items-center justify-center relative group">
          <img
            src={vehicle.image}
            alt={vehicle.name}
            className="max-h-full max-w-full object-contain filter drop-shadow-md group-hover:scale-105 transition-transform duration-300"
          />
        </div>
        {/* Ombre au sol réaliste */}
        <div className="w-3/4 h-3 bg-black/10 rounded-full blur-sm -mt-2" />
      </div>

      {/* 2. COLONNE CENTRALE : Titre, Icônes & Options Disponibles */}
      <div className="w-full lg:w-5/12 flex flex-col justify-center space-y-3">
        {/* Titre & Sous-titre */}
        <div>
          <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight leading-none">
            {vehicle.name}
          </h3>
          <span className="text-xs text-slate-400 font-medium tracking-wide mt-1 block">
            o similar
          </span>
        </div>

        {/* Ligne d'icônes techniques exactes (Style Solo Rent a Car) */}
        <div className="flex items-center flex-wrap gap-4 text-xs font-semibold text-slate-700 py-1 border-y border-slate-100">
          {/* Places */}
          <div className="flex items-center gap-1.5" title="Passagers">
            <Users className="w-4 h-4 text-slate-500 stroke-[2.2]" />
            <span>{vehicle.seats}</span>
          </div>

          {/* Portes / Longueur si bateau */}
          {isBoat ? (
            <div className="flex items-center gap-1.5" title="Longueur">
              <Anchor className="w-4 h-4 text-slate-500 stroke-[2.2]" />
              <span>{vehicle.lengthMeters}m</span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5" title="Portes">
              <Layers className="w-4 h-4 text-slate-500 stroke-[2.2]" />
              <span>{vehicle.doors || 5}</span>
            </div>
          )}

          {/* Bagages / Puissance */}
          {isBoat ? (
            <div className="flex items-center gap-1.5" title="Puissance">
              <Gauge className="w-4 h-4 text-slate-500 stroke-[2.2]" />
              <span>{vehicle.enginePowerHp} CV</span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5" title="Valises">
              <Briefcase className="w-4 h-4 text-slate-500 stroke-[2.2]" />
              <span>{vehicle.luggage || 2}</span>
            </div>
          )}

          {/* Climatisation */}
          <div className="flex items-center gap-1.5" title="Climatisation">
            <Wind className="w-4 h-4 text-slate-500 stroke-[2.2]" />
            <span>A/C</span>
          </div>

          {/* Transmission / Permis */}
          <div className="flex items-center gap-1.5" title="Transmission">
            <span className="capitalize font-bold text-slate-800">
              {isBoat
                ? vehicle.requiresLicense
                  ? 'Permis requis'
                  : 'Sans permis'
                : vehicle.transmission === 'automatic'
                ? 'Automático'
                : 'Manual'}
            </span>
          </div>
        </div>

        {/* Opciones disponibles (Style Solo) */}
        <div className="space-y-1 text-xs">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
            Opciones disponibles:
          </span>
          <ul className="space-y-1 text-slate-600">
            {vehicle.features.slice(0, 4).map((feat, idx) => (
              <li key={idx} className="flex items-center gap-2">
                <span className="text-emerald-600">
                  <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                </span>
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* 3. COLONNE DROITE : Tarifs, Toggle Switch & Bouton Continuar >> */}
      <div className="w-full lg:w-4/12 flex flex-col justify-between self-stretch lg:border-l lg:border-slate-100 lg:pl-6 space-y-4">
        {/* Tarifs (Por día & Por X días) */}
        <div className="space-y-1">
          <div className="flex items-baseline justify-between">
            <span className="text-xs font-bold text-slate-800">Por día</span>
            <span className="text-2xl font-black text-[#dc2626] tracking-tight">
              {effectivePricePerDay.toFixed(2)}€
            </span>
          </div>

          <div className="flex items-baseline justify-between text-xs text-slate-700 font-bold border-b border-slate-100 pb-2">
            <span>Por {totalDays} {totalDays > 1 ? 'días' : 'día'}</span>
            <span className="text-sm font-black text-slate-900">
              {totalCalculated.toFixed(2)}€
            </span>
          </div>
        </div>

        {/* Switch Pago Online -15% (Réplique exacte de Solo Rent a Car) */}
        <div className="flex items-center justify-between py-1 px-1 text-xs">
          <span className="font-bold text-slate-800">
            Pago online <strong className="text-[#dc2626] font-black">-15%</strong>
          </span>

          <button
            type="button"
            onClick={() => setOnlineDiscountActive(!onlineDiscountActive)}
            className={`w-14 h-7 rounded-full transition-colors relative flex items-center px-1 cursor-pointer ${
              onlineDiscountActive ? 'bg-[#374151]' : 'bg-slate-300'
            }`}
          >
            <span
              className={`text-[9px] font-bold uppercase transition-opacity absolute ${
                onlineDiscountActive ? 'left-2 text-white' : 'right-2 text-slate-600'
              }`}
            >
              {onlineDiscountActive ? 'ON' : 'OFF'}
            </span>
            <div
              className={`w-5 h-5 bg-white rounded-full shadow-md transform transition-transform ${
                onlineDiscountActive ? 'translate-x-7' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* Bouton Continuar >> */}
        <Link
          href={`/book/${vehicle.id}?${queryParams}`}
          className="w-full flex items-center justify-between bg-[#e11d48] hover:bg-[#be123c] text-white px-6 py-3.5 rounded-xl font-black text-sm tracking-wide shadow-md hover:shadow-lg transition-all active:scale-98 group"
        >
          <span>Continuar</span>
          <div className="flex items-center text-white/90 group-hover:translate-x-1 transition-transform">
            <ChevronRight className="w-5 h-5 -mr-2 stroke-[3]" />
            <ChevronRight className="w-5 h-5 stroke-[3]" />
          </div>
        </Link>
      </div>
    </div>
  );
}
