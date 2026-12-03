'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { SeasonConfig, Vehicle } from '@/types';
import {
  DEFAULT_SEASON_CONFIG,
  SEASON_INFO,
  getVehicleEffectiveRate,
  getCharterRates,
  isCharterVehicle,
} from '@/lib/pricing';
import {
  Users,
  Briefcase,
  Wind,
  Check,
  ChevronLeft,
  ChevronRight,
  Anchor,
  Gauge,
  Layers,
  Sparkles,
} from 'lucide-react';

interface VehicleCardProps {
  vehicle: Vehicle;
  seasonConfig?: SeasonConfig;
  totalDays?: number;
  pickupLocation?: string;
  dropoffLocation?: string;
  startDate?: string;
  endDate?: string;
}

export default function VehicleCard({
  vehicle,
  seasonConfig = DEFAULT_SEASON_CONFIG,
  totalDays = 2,
  pickupLocation = 'malaga-airport',
  dropoffLocation = 'malaga-airport',
  startDate,
  endDate,
}: VehicleCardProps) {
  // Toggle switch Pago online -15% aux couleurs de Costa Prime Cars
  const [onlineDiscountActive, setOnlineDiscountActive] = useState(true);
  const photos =
    vehicle.gallery && vehicle.gallery.length > 0 ? vehicle.gallery : [vehicle.image];
  const [photoIdx, setPhotoIdx] = useState(0);

  const { dailyRate: basePricePerDay, season } = getVehicleEffectiveRate(
    vehicle,
    startDate,
    seasonConfig
  );
  const seasonMeta = SEASON_INFO[season];
  const effectivePricePerDay = onlineDiscountActive
    ? Math.round(basePricePerDay * 0.85 * 100) / 100
    : basePricePerDay;

  const totalCalculated = Math.round(effectivePricePerDay * totalDays * 100) / 100;

  const isBoat = vehicle.type === 'boat';
  const isUltraPremium = vehicle.category === 'ultra_premium';
  const isStudioFleet = vehicle.image.startsWith('/assets/fleet/');
  const isFullPhoto =
    !isStudioFleet &&
    (isUltraPremium ||
      vehicle.image.startsWith('/assets/ultra-premium/') ||
      vehicle.image.startsWith('/assets/boats/'));

  const fuelLabel =
    vehicle.fuel === 'diesel'
      ? 'Diésel'
      : vehicle.fuel === 'hybrid'
      ? 'Híbrido'
      : vehicle.fuel === 'electric'
      ? 'Eléctrico'
      : 'Gasolina';

  const queryParams = new URLSearchParams({
    days: totalDays.toString(),
    pickup: pickupLocation,
    dropoff: dropoffLocation,
    discount: onlineDiscountActive ? '15' : '0',
    ...(startDate && { start: startDate }),
    ...(endDate && { end: endDate }),
  }).toString();

  // --- YACHT CHARTER : formules 4h / 8h (modèle Sailing Me Marbella) ---
  if (isCharterVehicle(vehicle)) {
    const rates = getCharterRates(vehicle);
    const bookBase = `/book/${vehicle.id}?pickup=marbella-puerto-banus&dropoff=marbella-puerto-banus&days=1`;
    return (
      <div className="bg-white rounded-2xl border border-prime-200/90 ring-1 ring-prime-100/60 shadow-sm hover:shadow-md transition-all duration-200 p-5 sm:p-6 flex flex-col lg:flex-row items-center justify-between gap-6">
        <div className="w-full lg:w-3/12">
          <div className="w-full max-w-[270px] mx-auto h-44 overflow-hidden rounded-2xl">
            <img
              src={photos[photoIdx]}
              alt={vehicle.name}
              className="w-full h-full object-cover rounded-2xl"
            />
          </div>
        </div>

        <div className="w-full lg:w-5/12 space-y-3">
          <div>
            <span className="inline-flex items-center gap-1 bg-prime-50 border border-prime-200 text-prime-700 text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full mb-1.5">
              <Anchor className="w-3 h-3 text-prime-500" />
              {vehicle.categoryLabel}
            </span>
            <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight leading-none">
              {vehicle.name}
            </h3>
            <span className="text-xs text-slate-400 font-medium mt-1 block">
              {vehicle.portLocation}
            </span>
          </div>

          <div className="flex items-center flex-wrap gap-4 text-xs font-semibold text-slate-700 py-1 border-y border-slate-100">
            <div className="flex items-center gap-1.5">
              <Users className="w-4 h-4 text-slate-500" />
              <span>{vehicle.seats} invités</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Anchor className="w-4 h-4 text-prime-500" />
              <span>
                {vehicle.lengthMeters} m × {vehicle.beamMeters} m
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <Gauge className="w-4 h-4 text-prime-500" />
              <span>{vehicle.enginePowerHp} CV</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-slate-500" />
              <span>2 cabines</span>
            </div>
          </div>

          <div className="space-y-1 text-xs">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
              Inclus :
            </span>
            <ul className="space-y-1 text-slate-600 font-medium">
              {[
                'Skipper, TVA 21 % et carburant',
                'Boissons, bières, champagne et snacks',
                'Paddle surf',
                `Acompte ${rates.depositPercent} % pour garantir la réservation`,
              ].map((feat) => (
                <li key={feat} className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-prime-500 stroke-[3]" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="w-full lg:w-4/12 flex flex-col justify-between self-stretch lg:border-l lg:border-slate-100 lg:pl-6 space-y-3">
          <div className="space-y-1">
            <div className="flex items-baseline justify-between text-xs font-bold text-slate-700">
              <span>4 heures</span>
              <span className="text-2xl font-black text-prime-500">{rates.fourHours}€</span>
            </div>
            <div className="flex items-baseline justify-between text-xs font-bold text-slate-700 border-b border-slate-100 pb-2">
              <span>8 heures</span>
              <span className="text-2xl font-black text-prime-500">{rates.eightHours}€</span>
            </div>
          </div>

          <Link
            href={`${bookBase}&formula=4h`}
            className="w-full flex items-center justify-between bg-prime-500 hover:bg-prime-600 text-white px-6 py-3 rounded-xl font-black text-sm tracking-wide shadow-md shadow-prime-500/25 transition-all group"
          >
            <span>Reservar 4 h</span>
            <ChevronRight className="w-5 h-5 stroke-[3]" />
          </Link>
          <Link
            href={`${bookBase}&formula=8h`}
            className="w-full flex items-center justify-between bg-white hover:bg-prime-50 text-prime-600 border-2 border-prime-500 px-6 py-3 rounded-xl font-black text-sm tracking-wide transition-all"
          >
            <span>Reservar 8 h</span>
            <ChevronRight className="w-5 h-5 stroke-[3]" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`bg-white rounded-2xl border shadow-sm hover:shadow-md transition-all duration-200 p-5 sm:p-6 flex flex-col lg:flex-row items-center justify-between gap-6 ${
        isUltraPremium ? 'border-prime-200/90 ring-1 ring-prime-100/60' : 'border-slate-200/90'
      }`}
    >
      {/* 1. COLONNE GAUCHE : Visuel Voiture / Supercar / Bateau */}
      <div className="w-full lg:w-3/12 flex flex-col items-center justify-center relative">
        <div className="w-full max-w-[270px] h-44 flex items-center justify-center relative group overflow-hidden rounded-2xl">
          <img
            src={photos[photoIdx]}
            alt={vehicle.name}
            className={
              isFullPhoto
                ? 'w-full h-full object-cover rounded-2xl group-hover:scale-105 transition-transform duration-300'
                : 'max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300'
            }
          />

          {photos.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => setPhotoIdx((p) => (p === 0 ? photos.length - 1 : p - 1))}
                aria-label="Photo précédente"
                className="absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white/90 text-slate-900 flex items-center justify-center shadow-sm hover:bg-white cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setPhotoIdx((p) => (p === photos.length - 1 ? 0 : p + 1))}
                aria-label="Photo suivante"
                className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white/90 text-slate-900 flex items-center justify-center shadow-sm hover:bg-white cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1 bg-white/85 px-2 py-0.5 rounded-full">
                {photos.map((_, idx) => (
                  <span
                    key={idx}
                    className={`h-1.5 rounded-full transition-all ${
                      idx === photoIdx ? 'w-4 bg-prime-500' : 'w-1.5 bg-slate-400'
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
        {!isFullPhoto && !isStudioFleet && (
          <div className="w-3/4 h-3 bg-black/10 rounded-full blur-sm -mt-2" />
        )}
      </div>

      {/* 2. COLONNE CENTRALE : Titre, Spécifications & Options Disponibles */}
      <div className="w-full lg:w-5/12 flex flex-col justify-center space-y-3">
        {/* Titre & Sous-titre */}
        <div>
          <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
            <span
              className={`inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                isUltraPremium
                  ? 'bg-prime-50 border-prime-200 text-prime-700'
                  : 'bg-slate-50 border-slate-200 text-slate-600'
              }`}
            >
              {isUltraPremium && <Sparkles className="w-3 h-3 text-prime-500" />}
              {vehicle.categoryLabel}
            </span>
            {vehicle.colorLabel && (
              <span className="bg-prime-50/80 text-prime-800 border border-prime-200/70 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full">
                Couleur : {vehicle.colorLabel}
              </span>
            )}
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight leading-none">
            {vehicle.name}
          </h3>
          <span className="text-xs text-slate-400 font-medium tracking-wide mt-1 block">
            {vehicle.colorLabel
              ? `${vehicle.model} • Modelo exacto en flota`
              : 'o similar'}
          </span>
        </div>

        {/* Ligne d'icônes techniques en ligne */}
        <div className="flex items-center flex-wrap gap-4 text-xs font-semibold text-slate-700 py-1 border-y border-slate-100">
          {/* Puissance si Ultra Premium */}
          {vehicle.horsePower && (
            <div className="flex items-center gap-1 text-prime-600 font-black" title="Potencia">
              <Gauge className="w-4 h-4 text-prime-500 stroke-[2.3]" />
              <span>{vehicle.horsePower} CV</span>
            </div>
          )}

          {/* Places */}
          <div className="flex items-center gap-1.5" title="Passagers">
            <Users className="w-4 h-4 text-slate-500 stroke-[2.2]" />
            <span>{vehicle.seats}</span>
          </div>

          {/* Portes / Longueur si bateau */}
          {isBoat ? (
            <div className="flex items-center gap-1.5" title="Longueur">
              <Anchor className="w-4 h-4 text-prime-500 stroke-[2.2]" />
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
              <Gauge className="w-4 h-4 text-prime-500 stroke-[2.2]" />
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

          {/* Transmission / Carburant / Permis */}
          <div className="flex items-center gap-1.5" title="Transmission">
            <span className="capitalize font-bold text-slate-900">
              {isBoat
                ? vehicle.requiresLicense
                  ? 'Permis requis'
                  : 'Sans permis'
                : `${vehicle.transmission === 'automatic' ? 'Automático' : 'Manual'} • ${fuelLabel}`}
            </span>
          </div>
        </div>

        {/* Opciones disponibles */}
        <div className="space-y-1 text-xs">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
            Opciones disponibles:
          </span>
          <ul className="space-y-1 text-slate-600 font-medium">
            {vehicle.features.slice(0, 4).map((feat, idx) => (
              <li key={idx} className="flex items-center gap-2">
                <span className="text-prime-500">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </span>
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* 3. COLONNE DROITE : Tarifs, Toggle Switch & Bouton Continuar >> en Orange Costa Prime */}
      <div className="w-full lg:w-4/12 flex flex-col justify-between self-stretch lg:border-l lg:border-slate-100 lg:pl-6 space-y-4">
        {/* Tarifs (Por día & Por X días) */}
        <div className="space-y-1">
          <div className="flex items-center justify-between mb-1">
            <span
              className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${seasonMeta.badgeBg} ${seasonMeta.badgeText} ${seasonMeta.border}`}
            >
              {seasonMeta.labelEs}
            </span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-xs font-bold text-slate-700">Por día</span>
            <span className="text-2xl font-black text-prime-500 tracking-tight">
              {effectivePricePerDay.toFixed(2)}€
            </span>
          </div>

          <div className="flex items-baseline justify-between text-xs text-slate-700 font-bold border-b border-slate-100 pb-2">
            <span>
              Por {totalDays} {totalDays > 1 ? 'días' : 'día'}
            </span>
            <span className="text-sm font-black text-slate-900">
              {totalCalculated.toFixed(2)}€
            </span>
          </div>
        </div>

        {/* Switch Pago Online -15% aux tons Costa Prime Cars */}
        <div className="flex items-center justify-between py-1 px-1 text-xs">
          <span className="font-bold text-slate-800">
            Pago online <strong className="text-prime-500 font-black">-15%</strong>
          </span>

          <button
            type="button"
            onClick={() => setOnlineDiscountActive(!onlineDiscountActive)}
            className={`w-14 h-7 rounded-full transition-colors relative flex items-center px-1 cursor-pointer ${
              onlineDiscountActive ? 'bg-prime-500' : 'bg-slate-300'
            }`}
          >
            <span
              className={`text-[9px] font-black uppercase transition-opacity absolute ${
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

        {/* Bouton Continuar >> en Orange Costa Prime */}
        <Link
          href={`/book/${vehicle.id}?${queryParams}`}
          className="w-full flex items-center justify-between bg-prime-500 hover:bg-prime-600 text-white px-6 py-3.5 rounded-xl font-black text-sm tracking-wide shadow-md shadow-prime-500/25 hover:shadow-lg transition-all active:scale-98 group"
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
