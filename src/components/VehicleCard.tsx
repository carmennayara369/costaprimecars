'use client';

import { useI18n } from '@/lib/i18n';
import React, { useState } from 'react';
import Link from 'next/link';
import TransmissionBadge from './TransmissionBadge';
import { SeasonConfig, Vehicle } from '@/types';
import {
  DEFAULT_SEASON_CONFIG,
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
  ChevronsRight,
  Anchor,
  Gauge,
  DoorOpen,
  Settings2,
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
  const { t, d } = useI18n();
  // Toggle switch Pago online -15% aux couleurs de Costa Prime Cars
  const [onlineDiscountActive, setOnlineDiscountActive] = useState(true);
  const photos =
    vehicle.gallery && vehicle.gallery.length > 0 ? vehicle.gallery : [vehicle.image];
  const [photoIdx, setPhotoIdx] = useState(0);

  const { dailyRate: basePricePerDay } = getVehicleEffectiveRate(
    vehicle,
    startDate,
    seasonConfig
  );
  const effectivePricePerDay = onlineDiscountActive
    ? Math.round(basePricePerDay * 0.85 * 100) / 100
    : basePricePerDay;

  const totalCalculated = Math.round(effectivePricePerDay * totalDays * 100) / 100;

  const isBoat = vehicle.type === 'boat';
  // Photos d'ambiance (luxe, bateau) recadrées ; photos studio affichées entières
  const isFullPhoto =
    vehicle.image.startsWith('/assets/ultra-premium/') ||
    vehicle.image.startsWith('/assets/boats/') ||
    vehicle.image.startsWith('/assets/uploads/'); // photos envoyées depuis l'administration
  // Photos verticales : la voiture est vers le milieu-bas de l'image
  const photoPosition = vehicle.image.startsWith('/assets/uploads/') ? ' object-[50%_58%]' : '';

  const fuelLabel =
    vehicle.fuel === 'diesel'
      ? t("Diesel", "Diésel", "Diesel")
      : vehicle.fuel === 'hybrid'
      ? t("Hybride", "Híbrido", "Hybrid")
      : vehicle.fuel === 'electric'
      ? t("Électrique", "Eléctrico", "Electric")
      : t("Essence", "Gasolina", "Petrol");

  const queryParams = new URLSearchParams({
    days: totalDays.toString(),
    pickup: pickupLocation,
    dropoff: dropoffLocation,
    discount: onlineDiscountActive ? '15' : '0',
    ...(startDate && { start: startDate }),
    ...(endDate && { end: endDate }),
  }).toString();

  const isCharter = isCharterVehicle(vehicle);
  const charter = isCharter ? getCharterRates(vehicle) : null;
  const charterBase = `/book/${vehicle.id}?pickup=marbella-puerto-banus&dropoff=marbella-puerto-banus&days=1`;
  const href = isCharter ? `${charterBase}&formula=4h` : `/book/${vehicle.id}?${queryParams}`;

  const specs = isBoat
    ? [
        { icon: Users, value: vehicle.seats, title: t("Invités", "Invitados", "Guests") },
        { icon: Anchor, value: `${vehicle.lengthMeters} m`, title: t("Longueur", "Eslora", "Length") },
        { icon: Gauge, value: `${vehicle.enginePowerHp} CV`, title: t("Puissance", "Potencia", "Power") },
      ]
    : [
        { icon: Users, value: vehicle.seats, title: t("Places", "Plazas", "Seats") },
        { icon: DoorOpen, value: vehicle.doors || 5, title: t("Portes", "Puertas", "Doors") },
        { icon: Briefcase, value: vehicle.luggage || 2, title: t("Valises", "Maletas", "Bags") },
        { icon: Wind, value: '', title: t("Climatisation", "Aire acondicionado", "Air conditioning") },
        ...(vehicle.horsePower ? [{ icon: Gauge, value: `${vehicle.horsePower} CV`, title: t("Puissance", "Potencia", "Power") }] : []),
        {
          icon: Settings2,
          value: `${vehicle.transmission === 'automatic' ? t("Automatique", "Automático", "Automatic") : t("Manuelle", "Manual", "Manual")} · ${fuelLabel}`,
          title: t("Boîte et carburant", "Transmisión y combustible", "Transmission and fuel"),
        },
      ];

  const options = isCharter
    ? [t("Skipper, TVA et carburant inclus", "Skipper, IVA y carburante incluidos", "Skipper, VAT and fuel included"), t("Boissons et snacks", "Bebidas y snacks", "Drinks and snacks"), 'Paddle surf', `${t("Acompte", "Señal", "Deposit")} ${charter!.depositPercent} %`]
    : vehicle.features
        // La boîte est déjà indiquée par le symbole et les caractéristiques
        .filter((feature) => !feature.startsWith('Boîte '))
        .slice(0, 4)
        .map((feature) => d(feature));

  const priceRow = (label: string, value: string, strong = false) => (
    <div className="flex items-baseline justify-between gap-3">
      <span className="text-sm font-bold text-slate-900">{label}</span>
      <span className={strong ? 'text-xl font-black text-prime-600' : 'text-sm font-extrabold text-slate-900'}>
        {value}
      </span>
    </div>
  );

  return (
    <article className="bg-white rounded-2xl border border-slate-100 p-5 sm:p-7 grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 items-center">
      {/* Photo */}
      <div className="relative w-full max-w-xs mx-auto h-44 flex items-center justify-center">
        <TransmissionBadge vehicle={vehicle} className="top-0 right-0" />
        {vehicle.region === 'brussels' && (
          <span className="absolute z-10 top-0 left-0 rounded-full bg-slate-900 text-white text-[10px] font-bold uppercase px-2 py-0.5">
            {d('Bruxelles')}
          </span>
        )}
        <img
          src={photos[photoIdx]}
          alt={d(vehicle.name)}
          loading="lazy"
          className={isFullPhoto ? `w-full h-full object-cover rounded-xl${photoPosition}` : 'max-h-full max-w-full object-contain'}
        />
        {photos.length > 1 &&
          ([
            [-1, ChevronLeft, 'left-1', t("Photo précédente", "Foto anterior", "Previous photo")],
            [1, ChevronRight, 'right-1', t("Photo suivante", "Foto siguiente", "Next photo")],
          ] as const).map(([step, Icon, side, label]) => (
            <button
              key={label}
              type="button"
              aria-label={label}
              onClick={() => setPhotoIdx((i) => (i + step + photos.length) % photos.length)}
              className={`absolute ${side} top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white/90 flex items-center justify-center shadow-sm cursor-pointer`}
            >
              <Icon className="w-4 h-4" />
            </button>
          ))}
      </div>

      {/* Nom, caractéristiques, options */}
      <div className="text-center md:text-left">
        <h3 className="text-lg font-black text-slate-900">{d(vehicle.name)}</h3>
        <p className="text-xs text-slate-500">
          {isCharter ? vehicle.portLocation : d(vehicle.colorLabel) || t("ou similaire", "o similar", "or similar")}
        </p>

        <div className="mt-4 flex flex-wrap justify-center md:justify-start gap-x-4 gap-y-2 text-xs text-slate-600">
          {specs.map(({ icon: Icon, value, title }) => (
            <span key={title} title={title} className="flex items-center gap-1">
              <Icon className="w-4 h-4" aria-label={title} />
              {value}
            </span>
          ))}
        </div>

        <ul className="mt-4 space-y-1 text-xs text-slate-600 inline-block text-left">
          {options.map((option) => (
            <li key={option} className="flex items-start gap-2">
              <Check className="w-3.5 h-3.5 shrink-0 mt-0.5 text-prime-500" />
              {option}
            </li>
          ))}
        </ul>
      </div>

      {/* Prix et action */}
      <div className="space-y-4">
        <div className="rounded-xl border border-slate-100 p-4 space-y-1.5">
          {isCharter ? (
            <>
              {priceRow(t("4 heures", "4 horas", "4 hours"), `${charter!.fourHours}€`, true)}
              {priceRow(t("8 heures", "8 horas", "8 hours"), `${charter!.eightHours}€`, true)}
              <Link href={`${charterBase}&formula=8h`} className="block pt-2 text-xs font-bold text-prime-600">
                {t("Réserver 8 heures", "Reservar 8 horas", "Book 8 hours")}
              </Link>
            </>
          ) : (
            <>
              {priceRow(t("Par jour", "Por día", "Per day"), `${effectivePricePerDay.toFixed(2)}€`, true)}
              {priceRow(`${t("Pour", "Por", "For")} ${totalDays} ${totalDays > 1 ? t("jours", "días", "days") : t("jour", "día", "day")}`, `${totalCalculated.toFixed(2)}€`)}
              <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                <span className="text-sm font-bold text-slate-900">
                  {t("Paiement en ligne", "Pago online", "Pay online")}{' '}
                  <span className="text-prime-600">-15%</span>
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={onlineDiscountActive}
                  aria-label={t("Remise en ligne de 15 %", "Descuento online del 15%", "15% online discount")}
                  onClick={() => setOnlineDiscountActive(!onlineDiscountActive)}
                  className={`w-12 h-6 rounded-full p-0.5 transition-colors cursor-pointer ${
                    onlineDiscountActive ? 'bg-prime-500' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                      onlineDiscountActive ? 'translate-x-6' : ''
                    }`}
                  />
                </button>
              </div>
            </>
          )}
        </div>

        <Link
          href={href}
          className="flex items-center justify-between rounded-lg bg-gradient-to-r from-prime-500 to-prime-600 text-white font-extrabold text-sm px-5 py-3.5"
        >
          {isCharter ? t("Réserver 4 heures", "Reservar 4 horas", "Book 4 hours") : t("Continuer", "Continuar", "Continue")}
          <ChevronsRight className="w-5 h-5" />
        </Link>
      </div>
    </article>
  );
}
