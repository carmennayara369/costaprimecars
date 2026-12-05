'use client';

import { useI18n } from '@/lib/i18n';
import React, { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { SeasonConfig, Vehicle } from '@/types';
import BookingSearchWidget from './BookingSearchWidget';
import UltraPremiumSection from './UltraPremiumSection';
import ReviewsCarousel from './ReviewsCarousel';
import type { Reviews } from '@/lib/reviews';
import FleetSection from './FleetSection';

interface HomeClientInteractiveProps {
  vehicles: Vehicle[];
  reviews: Reviews;
  seasonConfig: SeasonConfig;
}

export default function HomeClientInteractive({
  vehicles,
  reviews,
  seasonConfig,
}: HomeClientInteractiveProps) {
  const { t } = useI18n();
  const router = useRouter();
  const today = new Date();
  const defaultStart = new Date(today.getTime() + 2 * 24 * 60 * 60 * 1000)
    .toISOString()
    .split('T')[0];
  const defaultEnd = new Date(today.getTime() + 9 * 24 * 60 * 60 * 1000)
    .toISOString()
    .split('T')[0];

  const [startDate, setStartDate] = useState(defaultStart);
  const [endDate, setEndDate] = useState(defaultEnd);
  const [pickupLocation, setPickupLocation] = useState('malaga-airport');
  const [dropoffLocation, setDropoffLocation] = useState('malaga-airport');

  const diffDays = Math.max(
    1,
    Math.ceil(
      (new Date(endDate).getTime() - new Date(startDate).getTime()) /
        (1000 * 60 * 60 * 24)
    )
  );

  // Nouvel objet à chaque clic : la liste se repositionne même sur le même choix
  const [preset, setPreset] = useState<{ brand: string | null } | null>(null);

  const ultraPremiumVehicles = vehicles.filter((v) => v.category === 'ultra_premium');

  return (
    <>
      {/* HERO SECTION (Exactement la même énergie épurée et minimaliste que Solo Rent a Car) */}
      <section id="search" className="relative pt-8 pb-12 sm:pt-12 sm:pb-16 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-4 items-center mb-8 sm:mb-10">
            {/* Colonne Gauche : Titre minimaliste percutant + Barre orange + 3 puces */}
            <div className="lg:col-span-5 relative z-10 space-y-4">
              <h1 className="text-[clamp(2.25rem,10.4vw,3.75rem)] lg:text-5xl xl:text-[4.25rem] lg:whitespace-nowrap font-black tracking-tight text-slate-900 leading-[1.02]">
                {t("Location de", "Alquiler de", "Car rental")}
                <br />
                {t("voitures", "coches", "in")}
                <br />
                {t("Bruxelles", "Bruselas", "Brussels")} | Málaga
                <br />| Marbella
              </h1>

              <div className="w-16 sm:w-20 h-1.5 bg-prime-500 rounded-full mt-4 mb-6" />

              <ul className="space-y-2.5 text-sm sm:text-base font-semibold text-slate-700">
                <li className="flex items-center gap-2">
                  <span className="text-slate-400 font-bold">•</span>
                  <span>{t("Assurance tous risques sans franchise", "Seguro a todo riesgo sin franquicia", "Full insurance with no excess")}</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-slate-400 font-bold">•</span>
                  <span>{t("250 km par jour inclus", "250 km al día incluidos", "250 km per day included")}</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-slate-400 font-bold">•</span>
                  <span>{t("Cartes de débit acceptées", "Aceptamos tarjetas de débito", "Debit cards accepted")}</span>
                </li>
              </ul>
            </div>

            {/* Colonne Droite : voiture en grand. Le cadrage rogne les marges blanches de la photo. */}
            <div className="lg:col-span-7 relative aspect-[2/1] -mx-4 sm:mx-0 lg:-mr-6">
              <Image
                src="/assets/fleet/bmw-serie2-gc-grey.jpg"
                alt={t("BMW Série 2 Gran Coupé Costa Prime Cars - Location de voitures à Malaga", "BMW Serie 2 Gran Coupé Costa Prime Cars - Alquiler de coches Málaga", "BMW 2 Series Gran Coupé Costa Prime Cars - Malaga car rental")}
                fill
                sizes="(max-width: 1024px) 100vw, 820px"
                priority
                className="object-cover brightness-[1.01] mix-blend-multiply"
              />
            </div>
          </div>

          {/* Moteur de Recherche / Widget Flottant */}
          <div className="relative z-20">
            <BookingSearchWidget
              onSearch={(filters) => {
                setStartDate(filters.startDate);
                setEndDate(filters.endDate);
                setPickupLocation(filters.pickupLocation);
                setDropoffLocation(filters.dropoffLocation);
                const query = new URLSearchParams({
                  start: filters.startDate,
                  end: filters.endDate,
                  pickup: filters.pickupLocation,
                  dropoff: filters.dropoffLocation,
                  type: filters.type,
                });
                router.push(`/resultats?${query}`);
              }}
            />
          </div>

          <ReviewsCarousel reviews={reviews} />
        </div>
      </section>

      {/* COLLECTION ULTRA PREMIUM & SUPERCARS */}
      <UltraPremiumSection
        vehicles={ultraPremiumVehicles}
        onSelect={(brand) => setPreset({ brand })}
      />

      {/* LISTING COMPLET DU PARC AUTO & BATEAUX */}
      <FleetSection
        initialVehicles={vehicles}
        preset={preset}
        seasonConfig={seasonConfig}
        startDate={startDate}
        endDate={endDate}
        totalDays={diffDays}
        pickupLocation={pickupLocation}
        dropoffLocation={dropoffLocation}
      />
    </>
  );
}
