'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { SeasonConfig, Vehicle } from '@/types';
import {
  DEFAULT_SEASON_CONFIG,
  getVehicleEffectiveRate,
  getCharterRates,
  isCharterVehicle,
} from '@/lib/pricing';

export interface ShowcaseCardProps {
  vehicle: Vehicle;
  seasonConfig?: SeasonConfig;
  totalDays?: number;
  pickupLocation?: string;
  dropoffLocation?: string;
  startDate?: string;
  endDate?: string;
  tone?: 'light' | 'dark';
}

/** Carte vitrine : photo, nom, prix. Tout le détail est sur la fiche. */
export default function ShowcaseCard({
  vehicle,
  seasonConfig = DEFAULT_SEASON_CONFIG,
  totalDays = 2,
  pickupLocation = 'malaga-airport',
  dropoffLocation = 'malaga-airport',
  startDate,
  endDate,
  tone = 'light',
}: ShowcaseCardProps) {
  const { t, d } = useI18n();
  const dark = tone === 'dark';
  const isCharter = isCharterVehicle(vehicle);
  // Photos d'ambiance (luxe, bateau) recadrées ; photos studio affichées entières
  const isFullPhoto =
    vehicle.image.startsWith('/assets/ultra-premium/') || vehicle.image.startsWith('/assets/boats/');

  // Remise en ligne de 15 % appliquée par défaut, comme sur la fiche
  const price = isCharter
    ? getCharterRates(vehicle).fourHours
    : Math.round(getVehicleEffectiveRate(vehicle, startDate, seasonConfig).dailyRate * 0.85);

  const href = isCharter
    ? `/book/${vehicle.id}?pickup=marbella-puerto-banus&dropoff=marbella-puerto-banus&days=1&formula=4h`
    : `/book/${vehicle.id}?${new URLSearchParams({
        days: String(totalDays),
        pickup: pickupLocation,
        dropoff: dropoffLocation,
        discount: '15',
        ...(startDate && { start: startDate }),
        ...(endDate && { end: endDate }),
      })}`;

  return (
    <Link href={href} className="group block">
      <div
        className={`aspect-[4/3] overflow-hidden rounded-2xl ${
          dark && isFullPhoto ? 'bg-white/5' : 'bg-white border border-slate-100'
        } ${isFullPhoto ? '' : 'p-3'}`}
      >
        <img
          src={vehicle.image}
          alt={d(vehicle.name)}
          loading="lazy"
          className={`w-full h-full transition-transform duration-700 ease-out group-hover:scale-[1.04] ${
            isFullPhoto ? 'object-cover' : 'object-contain'
          }`}
        />
      </div>

      <div className="pt-4 flex items-end justify-between gap-4">
        <div className="min-w-0">
          <h3 className={`text-base font-bold tracking-tight ${dark ? 'text-white' : 'text-slate-900'}`}>
            {d(vehicle.name)}
          </h3>
          <p className={`mt-1 text-xs ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
            {t("Dès", "Desde", "From")}{' '}
            <span className={`text-sm font-bold ${dark ? 'text-prime-400' : 'text-prime-600'}`}>{price}€</span>{' '}
            / {isCharter ? t("4 heures", "4 horas", "4 hours") : t("jour", "día", "day")}
          </p>
        </div>
        <span
          className={`shrink-0 w-9 h-9 rounded-full border flex items-center justify-center transition-colors group-hover:bg-prime-500 group-hover:border-prime-500 group-hover:text-white ${
            dark ? 'border-white/20 text-white' : 'border-slate-200 text-slate-700'
          }`}
        >
          <ArrowRight className="w-4 h-4" />
        </span>
      </div>
    </Link>
  );
}
