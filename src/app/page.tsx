import React from 'react';
import Header from '@/components/Header';
import BookingSearchWidget from '@/components/BookingSearchWidget';
import FleetSection from '@/components/FleetSection';
import BoatExperienceSection from '@/components/BoatExperienceSection';
import WhyUsSection from '@/components/WhyUsSection';
import Footer from '@/components/Footer';
import { getAllVehicles } from '@/lib/storage';
import { Plane, Shield, Clock, Star, Award, CheckCircle } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default function HomePage() {
  const vehicles = getAllVehicles();

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      {/* HERO SECTION - Inspired by Solo Rent a Car with Costa Prime Cars aesthetic */}
      <section id="search" className="relative pt-12 pb-24 md:pt-16 md:pb-32 bg-dark-900 text-white overflow-hidden">
        {/* Background Image with Dark Vignette */}
        <div className="absolute inset-0 z-0">
          <img
            src="/assets/suv_sunset.jpg"
            alt="Costa Prime Cars Hero Background"
            className="w-full h-full object-cover opacity-25 scale-105 transform motion-safe:animate-pulse duration-[10000ms]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-dark-900 via-dark-900/80 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-dark-900 via-dark-900/60 to-dark-900/90" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          {/* Hero Catchphrase */}
          <div className="text-center max-w-4xl mx-auto mb-10 space-y-4">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 text-white text-xs font-black uppercase tracking-widest px-4 py-2 rounded-full shadow-lg">
              <span className="w-2 h-2 rounded-full bg-prime-500 animate-ping" />
              <span>Location Directe Sans Intermédiaire • Costa del Sol</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-none text-white drop-shadow-md">
              Louez Votre Véhicule ou Bateau à{' '}
              <span className="text-prime-500 underline decoration-prime-500/40 underline-offset-8">
                Málaga & Benalmádena
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto font-normal leading-relaxed">
              Livraison VIP directement au Terminal de l’Aéroport de Málaga (AGP). Véhicules récents, grands utilitaires et bateaux avec ou sans permis.
            </p>

            {/* Quick badges under hero */}
            <div className="flex flex-wrap justify-center items-center gap-6 pt-2 text-xs font-semibold text-slate-300">
              <div className="flex items-center gap-1.5">
                <Plane className="w-4 h-4 text-prime-400" />
                <span>Accueil Personnalisé Aéroport</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-emerald-400" />
                <span>Assurance Tous Risques Disponible</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-prime-400" />
                <span>Support Client 24/7 en Français</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                <span>Note 4.9/5 Clients Vérifiés</span>
              </div>
            </div>
          </div>

          {/* Search Booking Engine Widget */}
          <div className="pt-2">
            <BookingSearchWidget />
          </div>
        </div>
      </section>

      {/* FLEET LISTING SECTION */}
      <FleetSection initialVehicles={vehicles} />

      {/* BOAT EXPERIENCE SECTION */}
      <BoatExperienceSection />

      {/* WHY US SECTION */}
      <WhyUsSection />

      <Footer />
    </div>
  );
}
