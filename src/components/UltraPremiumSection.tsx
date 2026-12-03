'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { SeasonConfig, Vehicle } from '@/types';
import { DEFAULT_SEASON_CONFIG, SEASON_INFO, getVehicleEffectiveRate } from '@/lib/pricing';
import {
  Sparkles,
  Gauge,
  Zap,
  Users,
  Check,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  ShieldCheck,
  Plane,
} from 'lucide-react';

interface UltraPremiumSectionProps {
  vehicles: Vehicle[];
  seasonConfig?: SeasonConfig;
  startDate?: string;
  endDate?: string;
  totalDays?: number;
  pickupLocation?: string;
  dropoffLocation?: string;
}

function UltraPremiumCard({
  vehicle,
  seasonConfig = DEFAULT_SEASON_CONFIG,
  startDate,
  endDate,
  totalDays = 2,
  pickupLocation = 'malaga-airport',
  dropoffLocation = 'malaga-airport',
}: {
  vehicle: Vehicle;
  seasonConfig?: SeasonConfig;
  startDate?: string;
  endDate?: string;
  totalDays?: number;
  pickupLocation?: string;
  dropoffLocation?: string;
}) {
  const photos =
    vehicle.gallery && vehicle.gallery.length > 0 ? vehicle.gallery : [vehicle.image];
  const [photoIdx, setPhotoIdx] = useState(0);
  const [onlineDiscount, setOnlineDiscount] = useState(true);

  const { dailyRate: seasonBaseRate, season } = getVehicleEffectiveRate(
    vehicle,
    startDate,
    seasonConfig
  );
  const seasonMeta = SEASON_INFO[season];

  const effectiveDaily = onlineDiscount
    ? Math.round(seasonBaseRate * 0.85)
    : seasonBaseRate;

  const prevPhoto = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setPhotoIdx((prev) => (prev === 0 ? photos.length - 1 : prev - 1));
  };

  const nextPhoto = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setPhotoIdx((prev) => (prev === photos.length - 1 ? 0 : prev + 1));
  };

  const whatsappUrl = `https://wa.me/34635016253?text=${encodeURIComponent(
    `Hola Costa Prime Cars, quisiera información y disponibilidad VIP para el ${vehicle.name} (${effectiveDaily}€/día).`
  )}`;

  return (
    <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm hover:shadow-xl hover:border-prime-300 transition-all duration-300 overflow-hidden flex flex-col justify-between group">
      <div>
        {/* Zone Photo + Carrousel si plusieurs angles */}
        <div className="relative aspect-[16/10] w-full bg-slate-100 overflow-hidden">
          <img
            src={photos[photoIdx]}
            alt={`${vehicle.name} - vue ${photoIdx + 1}`}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />

          {/* Badges Haut Gauche */}
          <div className="absolute top-3.5 left-3.5 flex flex-wrap items-center gap-1.5 z-10">
            <span className="bg-white/95 backdrop-blur-md text-slate-900 border border-slate-200 text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full shadow-xs flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-prime-500" />
              {vehicle.categoryLabel}
            </span>
            {vehicle.colorLabel && (
              <span className="bg-prime-500 text-white text-[10px] font-extrabold px-2.5 py-1 rounded-full shadow-xs">
                {vehicle.colorLabel}
              </span>
            )}
          </div>

          {/* Contrôles Galerie si plusieurs photos (ex: RSQ8 2026 & AMG GT 63 S) */}
          {photos.length > 1 && (
            <>
              <button
                type="button"
                onClick={prevPhoto}
                aria-label="Photo précédente"
                className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-slate-900 flex items-center justify-center shadow-md opacity-90 hover:opacity-100 transition-all cursor-pointer z-10"
              >
                <ChevronLeft className="w-4 h-4 stroke-[2.5]" />
              </button>
              <button
                type="button"
                onClick={nextPhoto}
                aria-label="Photo suivante"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-slate-900 flex items-center justify-center shadow-md opacity-90 hover:opacity-100 transition-all cursor-pointer z-10"
              >
                <ChevronRight className="w-4 h-4 stroke-[2.5]" />
              </button>

              {/* Indicateurs de photos */}
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-white/85 backdrop-blur-xs px-2.5 py-1 rounded-full shadow-xs z-10">
                {photos.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      setPhotoIdx(idx);
                    }}
                    aria-label={`Voir photo ${idx + 1}`}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      idx === photoIdx ? 'w-5 bg-prime-500' : 'w-1.5 bg-slate-400'
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        {/* Contenu Fiche Supercar */}
        <div className="p-6 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="text-[11px] font-black uppercase tracking-widest text-prime-600">
                {vehicle.brand}
              </span>
              <h3 className="text-xl font-black text-slate-900 tracking-tight leading-snug">
                {vehicle.name}
              </h3>
              <p className="text-xs text-slate-500 font-medium">{vehicle.model}</p>
            </div>
          </div>

          {/* Barre de Performances */}
          <div className="grid grid-cols-3 gap-2 bg-[#f8f9fa] border border-slate-100 rounded-2xl p-3 text-center">
            <div>
              <div className="flex items-center justify-center gap-1 text-prime-500 font-black text-sm">
                <Gauge className="w-3.5 h-3.5" />
                <span>{vehicle.horsePower || 600} CV</span>
              </div>
              <span className="text-[10px] font-bold uppercase text-slate-400 block">
                Potencia
              </span>
            </div>

            <div className="border-x border-slate-200/80">
              <div className="flex items-center justify-center gap-1 text-slate-900 font-black text-sm">
                <Zap className="w-3.5 h-3.5 text-prime-500" />
                <span>{vehicle.zeroToHundred || '3.4s'}</span>
              </div>
              <span className="text-[10px] font-bold uppercase text-slate-400 block">
                0-100 km/h
              </span>
            </div>

            <div>
              <div className="flex items-center justify-center gap-1 text-slate-900 font-black text-sm">
                <Users className="w-3.5 h-3.5 text-slate-500" />
                <span>{vehicle.seats} pl.</span>
              </div>
              <span className="text-[10px] font-bold uppercase text-slate-400 block">
                Auto
              </span>
            </div>
          </div>

          {/* Points clés */}
          <ul className="space-y-1.5 text-xs text-slate-600 font-medium">
            {vehicle.features.slice(0, 3).map((feat, i) => (
              <li key={i} className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-prime-500 shrink-0 stroke-[3]" />
                <span className="line-clamp-1">{feat}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Pied de carte : Prix + Toggle -15% + Actions */}
      <div className="px-6 pb-6 pt-3 border-t border-slate-100 space-y-3 bg-slate-50/40">
        <div className="flex items-center justify-between">
          <div>
            <span
              className={`inline-block text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border mb-1 ${seasonMeta.badgeBg} ${seasonMeta.badgeText} ${seasonMeta.border}`}
            >
              {seasonMeta.labelEs}
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black text-prime-500 tracking-tight">
                {effectiveDaily}€
              </span>
              <span className="text-[11px] font-bold text-slate-400">/ día</span>
              {onlineDiscount && (
                <span className="text-xs text-slate-400 line-through font-semibold">
                  {seasonBaseRate}€
                </span>
              )}
            </div>
          </div>

          {/* Toggle -15% Online */}
          <div className="flex flex-col items-end gap-1">
            <span className="text-[10px] font-extrabold text-slate-700">
              Online <span className="text-prime-500">-15%</span>
            </span>
            <button
              type="button"
              onClick={() => setOnlineDiscount(!onlineDiscount)}
              className={`w-12 h-6 rounded-full transition-colors relative flex items-center px-1 cursor-pointer ${
                onlineDiscount ? 'bg-prime-500' : 'bg-slate-300'
              }`}
            >
              <span
                className={`text-[8px] font-black uppercase absolute ${
                  onlineDiscount ? 'left-1.5 text-white' : 'right-1.5 text-slate-600'
                }`}
              >
                {onlineDiscount ? 'ON' : 'OFF'}
              </span>
              <div
                className={`w-4 h-4 bg-white rounded-full shadow-xs transform transition-transform ${
                  onlineDiscount ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-5 gap-2 pt-1">
          <Link
            href={`/book/${vehicle.id}?days=${totalDays}&pickup=${pickupLocation}&dropoff=${dropoffLocation}&discount=${
              onlineDiscount ? '15' : '0'
            }${startDate ? `&start=${startDate}` : ''}${endDate ? `&end=${endDate}` : ''}`}
            className="col-span-3 flex items-center justify-between bg-prime-500 hover:bg-prime-600 text-white px-4 py-3 rounded-xl font-black text-xs uppercase tracking-wider shadow-md shadow-prime-500/20 transition-all active:scale-98"
          >
            <span>Reservar</span>
            <div className="flex items-center">
              <ChevronRight className="w-4 h-4 -mr-1.5 stroke-[3]" />
              <ChevronRight className="w-4 h-4 stroke-[3]" />
            </div>
          </Link>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="col-span-2 flex items-center justify-center gap-1.5 bg-white hover:bg-slate-100 text-slate-800 border border-slate-200 px-3 py-3 rounded-xl font-bold text-xs transition-colors"
          >
            <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
            <span>VIP Chat</span>
          </a>
        </div>
      </div>
    </div>
  );
}

export default function UltraPremiumSection({
  vehicles,
  seasonConfig = DEFAULT_SEASON_CONFIG,
  startDate,
  endDate,
  totalDays = 2,
  pickupLocation = 'malaga-airport',
  dropoffLocation = 'malaga-airport',
}: UltraPremiumSectionProps) {
  const [brandFilter, setBrandFilter] = useState<
    'all' | 'ferrari_lambo' | 'amg_brabus' | 'audi'
  >('all');

  const filtered = useMemo(() => {
    return vehicles.filter((v) => {
      if (brandFilter === 'all') return true;
      const b = v.brand.toLowerCase();
      if (brandFilter === 'ferrari_lambo')
        return b.includes('lamborghini') || b.includes('ferrari');
      if (brandFilter === 'amg_brabus') return b.includes('mercedes') || b.includes('brabus');
      if (brandFilter === 'audi') return b.includes('audi');
      return true;
    });
  }, [vehicles, brandFilter]);

  if (vehicles.length === 0) return null;

  return (
    <section id="ultra-premium" className="py-16 sm:py-20 bg-white border-t border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* En-tête minimaliste clair aux couleurs Costa Prime */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-prime-50 border border-prime-200 text-prime-700 text-xs font-black uppercase tracking-widest px-3.5 py-1.5 rounded-full">
              <Sparkles className="w-3.5 h-3.5 text-prime-500" />
              <span>Collection Ultra Premium • Marbella, Puerto Banús & Málaga VIP</span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight leading-[1.08]">
              Supercars & SUV <span className="text-prime-500">Ultra Premium</span>
            </h2>

            <p className="text-sm sm:text-base text-slate-600 font-medium">
              Ferrari Portofino, Lamborghini Huracán & Urus S, Brabus G800, Mercedes-AMG GT 63 S, Audi RS Q8 2026 & RS3 Sportback. Entrega personalizada en la terminal privada de Málaga (AGP), hoteles 5★ o villas en Marbella.
            </p>
          </div>

          {/* Filtres rapides par marque */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setBrandFilter('all')}
              className={`px-4 py-2.5 rounded-xl text-xs font-black transition-all border cursor-pointer ${
                brandFilter === 'all'
                  ? 'bg-prime-500 text-white border-prime-500 shadow-sm'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
              }`}
            >
              Todos ({vehicles.length})
            </button>

            <button
              type="button"
              onClick={() => setBrandFilter('ferrari_lambo')}
              className={`px-4 py-2.5 rounded-xl text-xs font-black transition-all border cursor-pointer ${
                brandFilter === 'ferrari_lambo'
                  ? 'bg-prime-500 text-white border-prime-500 shadow-sm'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
              }`}
            >
              🐎 Ferrari & Lamborghini
            </button>

            <button
              type="button"
              onClick={() => setBrandFilter('amg_brabus')}
              className={`px-4 py-2.5 rounded-xl text-xs font-black transition-all border cursor-pointer ${
                brandFilter === 'amg_brabus'
                  ? 'bg-prime-500 text-white border-prime-500 shadow-sm'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
              }`}
            >
              AMG GT 63S & Brabus G800
            </button>

            <button
              type="button"
              onClick={() => setBrandFilter('audi')}
              className={`px-4 py-2.5 rounded-xl text-xs font-black transition-all border cursor-pointer ${
                brandFilter === 'audi'
                  ? 'bg-prime-500 text-white border-prime-500 shadow-sm'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
              }`}
            >
              🍏 Audi RS (RSQ8 2026 & RS3)
            </button>
          </div>
        </div>

        {/* Bandeau Réassurance Conciergerie VIP (Fond clair épuré) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-[#f8f9fa] border border-slate-200/70 rounded-2xl p-4 sm:p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-prime-50 border border-prime-200 flex items-center justify-center text-prime-600 shrink-0">
              <Plane className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-black text-slate-900 uppercase">Entrega VIP Inmediata</h4>
              <p className="text-xs text-slate-500">Aeropuerto Málaga AGP, Puerto Banús o tu Villa</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-prime-50 border border-prime-200 flex items-center justify-center text-prime-600 shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-black text-slate-900 uppercase">Flota Propia Verificada</h4>
              <p className="text-xs text-slate-500">Modelos exactos garantizados (color y acabado)</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-prime-50 border border-prime-200 flex items-center justify-center text-prime-600 shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-black text-slate-900 uppercase">Conciergerie 24/7</h4>
              <p className="text-xs text-slate-500">Atención personalizada en FR • ES • EN</p>
            </div>
          </div>
        </div>

        {/* Grille des Véhicules Ultra Premium */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filtered.map((vehicle) => (
            <UltraPremiumCard
              key={vehicle.id}
              vehicle={vehicle}
              seasonConfig={seasonConfig}
              startDate={startDate}
              endDate={endDate}
              totalDays={totalDays}
              pickupLocation={pickupLocation}
              dropoffLocation={dropoffLocation}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
