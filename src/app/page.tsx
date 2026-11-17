import React from 'react';
import Header from '@/components/Header';
import BookingSearchWidget from '@/components/BookingSearchWidget';
import FleetSection from '@/components/FleetSection';
import BoatExperienceSection from '@/components/BoatExperienceSection';
import WhyUsSection from '@/components/WhyUsSection';
import Footer from '@/components/Footer';
import { getAllVehicles } from '@/lib/storage';
import { Plane, Shield, Clock, Star } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default function HomePage() {
  const vehicles = getAllVehicles();

  return (
    <div className="flex flex-col min-h-screen bg-white">
      <Header />

      {/* HERO SECTION - Style Solo Rent a Car épuré et lumineux (100% Fond Clair, Tons Costa Prime Cars) */}
      <section id="search" className="relative pt-10 pb-16 md:pt-14 md:pb-20 bg-gradient-to-b from-slate-50 via-white to-slate-50 border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          {/* Hero Catchphrase */}
          <div className="text-center max-w-4xl mx-auto mb-8 space-y-3">
            <div className="inline-flex items-center gap-2 bg-prime-50 border border-prime-200 text-prime-800 text-xs font-black uppercase tracking-widest px-4 py-1.5 rounded-full shadow-sm">
              <span className="w-2 h-2 rounded-full bg-prime-500 animate-pulse" />
              <span>Location de Voitures, Utilitaires & Bateaux • Costa del Sol</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight text-slate-900">
              Alquiler de Coches & Barcos en{' '}
              <span className="text-prime-500 underline decoration-prime-500/30 underline-offset-8">
                Málaga & Benalmádena
              </span>
            </h1>

            <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto font-medium leading-relaxed">
              Entrega VIP personalizada en la Terminal del Aeropuerto de Málaga (AGP). Vehículos nuevos, furgonetas y barcos en Puerto Marina.
            </p>

            {/* Reassurance Badges */}
            <div className="flex flex-wrap justify-center items-center gap-6 pt-2 text-xs font-bold text-slate-600">
              <div className="flex items-center gap-1.5">
                <Plane className="w-4 h-4 text-prime-500" />
                <span>Entrega VIP en Terminal</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-emerald-600" />
                <span>Seguro a Todo Riesgo Disponible</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-prime-500" />
                <span>Atención al Cliente 24/7</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                <span>4.9/5 Opiniones Clientes</span>
              </div>
            </div>
          </div>

          {/* Search Booking Engine Widget */}
          <div className="pt-2">
            <BookingSearchWidget />
          </div>
        </div>
      </section>

      {/* FLEET LISTING SECTION (Exact Solo Rent a Car layout with Costa Prime Cars colors) */}
      <FleetSection initialVehicles={vehicles} />

      {/* BOAT EXPERIENCE SECTION (Fond Clair, Puerto Marina) */}
      <BoatExperienceSection />

      {/* WHY US SECTION */}
      <WhyUsSection />

      <Footer />
    </div>
  );
}
