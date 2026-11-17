import React from 'react';
import Image from 'next/image';
import Header from '@/components/Header';
import BookingSearchWidget from '@/components/BookingSearchWidget';
import FleetSection from '@/components/FleetSection';
import BoatExperienceSection from '@/components/BoatExperienceSection';
import WhyUsSection from '@/components/WhyUsSection';
import Footer from '@/components/Footer';
import { getAllVehicles } from '@/lib/storage';

export const dynamic = 'force-dynamic';

export default function HomePage() {
  const vehicles = getAllVehicles();

  return (
    <div className="flex flex-col min-h-screen bg-white">
      {/* 1. MINIMALIST HEADER (Burger 2-bars gauche, Logo centre, Soporte & Entrar droite) */}
      <Header />

      {/* 2. HERO SECTION (Exactement la même énergie épurée et minimaliste que Solo Rent a Car) */}
      <section className="relative pt-8 pb-12 sm:pt-12 sm:pb-16 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Grille 2 Colonnes : Titre & Puces à gauche, Véhicule studio détouré à droite */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center mb-8 sm:mb-12">
            {/* Colonne Gauche : Titre minimaliste percutant + Barre orange + 3 puces */}
            <div className="lg:col-span-6 space-y-4">
              <h1 className="text-4xl sm:text-5xl lg:text-[3.6rem] font-black tracking-tight text-slate-900 leading-[1.08]">
                Alquiler de<br />
                coches<br />
                Málaga | Marbella<br />
                | Benalmádena
              </h1>

              {/* Ligne d'accentuation Orange Costa Prime */}
              <div className="w-16 sm:w-20 h-1.5 bg-prime-500 rounded-full mt-4 mb-6" />

              {/* 3 Puces épurées avec point • */}
              <ul className="space-y-2.5 text-sm sm:text-base font-semibold text-slate-700">
                <li className="flex items-center gap-2">
                  <span className="text-slate-400 font-bold">•</span>
                  <span>Seguro a todo riesgo sin franquicia</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-slate-400 font-bold">•</span>
                  <span>Kilometraje ilimitado</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-slate-400 font-bold">•</span>
                  <span>Aceptamos tarjetas de débito</span>
                </li>
              </ul>
            </div>

            {/* Colonne Droite : Conteneur arrondi clair avec voiture studio détourée (Exact photo Solo) */}
            <div className="lg:col-span-6 relative flex items-center justify-center">
              <div className="w-full bg-[#f8f9fa] border border-slate-100 rounded-3xl sm:rounded-[2.5rem] p-4 sm:p-8 flex items-center justify-center relative min-h-[260px] sm:min-h-[340px]">
                <div className="relative w-full max-w-[540px] aspect-[16/9]">
                  <Image
                    src="/assets/hero_car_orange.png"
                    alt="Audi Q3 Costa Prime Cars - Alquiler de coches Málaga"
                    fill
                    sizes="(max-width: 768px) 100vw, 540px"
                    priority
                    className="object-contain drop-shadow-lg"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Moteur de Recherche / Widget Flottant (TURISMOS, INDUSTRIALES, BARCOS) */}
          <div className="relative z-20">
            <BookingSearchWidget />
          </div>
        </div>
      </section>

      {/* 3. LISTING DU PARC AUTO & BATEAUX (Horizontal Cards Solo Rent a Car avec toggle -15%) */}
      <FleetSection initialVehicles={vehicles} />

      {/* 4. EXPÉRIENCE BATEAUX & YACHTS PUERTO MARINA */}
      <BoatExperienceSection />

      {/* 5. POURQUOI COSTA PRIME CARS */}
      <WhyUsSection />

      {/* 6. PIED DE PAGE */}
      <Footer />
    </div>
  );
}
