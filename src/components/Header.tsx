'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Menu,
  X,
  Phone,
  Plane,
  Anchor,
  Car,
  Truck,
  ShieldCheck,
  MapPin,
  Clock,
  UserCog,
  ChevronRight,
  Globe,
  ExternalLink,
} from 'lucide-react';

export default function Header() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [currentLang, setCurrentLang] = useState<'ES' | 'FR' | 'EN'>('ES');

  // Empêcher le scroll du body quand le burger menu est ouvert
  useEffect(() => {
    if (drawerOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [drawerOpen]);

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm transition-all">
        {/* Top Bar Contacts & Reassurance (Fond clair lumineux Costa Prime) */}
        <div className="bg-slate-50 text-slate-700 text-xs py-2 px-4 border-b border-slate-200/80 hidden md:block">
          <div className="max-w-7xl mx-auto flex justify-between items-center">
            <div className="flex items-center gap-6">
              <span className="flex items-center gap-1.5 font-medium">
                <Plane className="w-3.5 h-3.5 text-prime-500" />
                Entrega VIP Gratuita en el Aeropuerto de Málaga (AGP)
              </span>
              <span className="flex items-center gap-1.5 font-medium">
                <Clock className="w-3.5 h-3.5 text-prime-500" />
                Atención al Cliente 24/7
              </span>
              <span className="flex items-center gap-1.5 font-medium">
                <Anchor className="w-3.5 h-3.5 text-prime-500" />
                Barcos en Puerto Marina Benalmádena
              </span>
            </div>

            <div className="flex items-center gap-5">
              <a
                href="tel:+34635016253"
                className="flex items-center gap-1.5 hover:text-prime-600 font-bold transition-colors text-slate-900"
              >
                <span>🇪🇸</span> +34 635 01 62 53
              </a>
              <a
                href="tel:+32475416487"
                className="flex items-center gap-1.5 hover:text-prime-600 font-bold transition-colors text-slate-900"
              >
                <span>🇧🇪</span> +32 475 41 64 87
              </a>
              <Link
                href="/admin"
                className="flex items-center gap-1 bg-slate-200 hover:bg-prime-500 hover:text-white px-2.5 py-0.5 rounded text-[11px] font-bold text-slate-800 transition-colors"
              >
                <UserCog className="w-3 h-3" />
                Admin
              </Link>
            </div>
          </div>
        </div>

        {/* Main Navigation Bar avec Burger Menu permanent façon Solo Rent a Car */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            {/* Brand Logo Costa Prime Cars */}
            <Link href="/" className="flex items-center gap-3 group">
              <div className="flex flex-col">
                <div className="flex items-center gap-2">
                  <svg className="w-10 h-10" viewBox="0 0 100 60" fill="none">
                    <path
                      d="M10 40 C15 35, 30 18, 50 18 C70 18, 85 35, 90 40 L95 44 L95 48 C95 50, 92 52, 90 52 L10 52 C8 52, 5 50, 5 48 L5 44 Z"
                      fill="#111827"
                    />
                    <path
                      d="M25 40 C35 25, 48 22, 65 22 C78 22, 85 33, 88 40"
                      stroke="#f28b0c"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />
                    <circle cx="28" cy="50" r="7" fill="#111827" stroke="#f28b0c" strokeWidth="2.5" />
                    <circle cx="76" cy="50" r="7" fill="#111827" stroke="#f28b0c" strokeWidth="2.5" />
                  </svg>
                  <div className="leading-none">
                    <span className="text-2xl font-black tracking-tight text-slate-900 group-hover:text-prime-600 transition-colors">
                      COSTA<span className="text-prime-500">PRIME</span>CARS
                    </span>
                    <div className="flex items-center justify-between text-[10px] font-bold tracking-widest text-slate-500 mt-0.5">
                      <span>COSTA DEL SOL</span>
                      <span className="text-prime-500">•</span>
                      <span className="flex items-center gap-0.5 text-prime-600">
                        <MapPin className="w-2.5 h-2.5" /> BENALMÁDENA
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </Link>

            {/* Desktop Navigation Links (Épuré comme Solo) */}
            <nav className="hidden xl:flex items-center gap-8 text-sm font-bold text-slate-700">
              <Link href="/#search" className="hover:text-prime-600 transition-colors">
                Buscar
              </Link>
              <Link href="/#fleet-listing" className="hover:text-prime-600 transition-colors">
                Coches & SUV
              </Link>
              <Link href="/#fleet-listing" className="hover:text-prime-600 transition-colors">
                Furgonetas
              </Link>
              <Link href="/#boats" className="hover:text-prime-600 transition-colors flex items-center gap-1.5 text-slate-900">
                <Anchor className="w-4 h-4 text-prime-500" />
                Barcos Puerto Marina
              </Link>
              <Link href="/#why-us" className="hover:text-prime-600 transition-colors">
                Servicios & Seguros
              </Link>
            </nav>

            {/* Right Group: Sélecteur langue, WhatsApp direct & BURGER MENU BUTTON */}
            <div className="flex items-center gap-3">
              {/* Sélecteur de langue compact style Solo */}
              <div className="hidden sm:flex items-center gap-1 bg-slate-100 rounded-xl p-1 text-xs font-bold text-slate-700 border border-slate-200">
                <Globe className="w-3.5 h-3.5 ml-1.5 text-slate-400" />
                {(['ES', 'FR', 'EN'] as const).map((lang) => (
                  <button
                    key={lang}
                    onClick={() => setCurrentLang(lang)}
                    className={`px-2 py-1 rounded-lg transition-all ${
                      currentLang === lang
                        ? 'bg-white text-prime-600 shadow-xs font-black'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>

              {/* Bouton WhatsApp */}
              <a
                href="https://wa.me/34635016253?text=Hola,%20quisiera%20información%20para%20un%20alquiler"
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex items-center gap-1.5 bg-[#25D366] hover:bg-[#20ba59] text-white px-3.5 py-2.5 rounded-xl font-bold text-xs shadow-sm transition-transform active:scale-95"
              >
                <span>WhatsApp</span>
              </a>

              {/* LE BOUTON BURGER MENU (Inspiré de Solo Rent a Car) */}
              <button
                onClick={() => setDrawerOpen(true)}
                className="flex items-center gap-2.5 bg-slate-100 hover:bg-slate-200 text-slate-900 px-4 py-2.5 rounded-2xl border border-slate-200 shadow-sm transition-all active:scale-95 group cursor-pointer"
                aria-label="Abrir Menú"
              >
                <span className="hidden sm:inline text-xs font-black uppercase tracking-wider text-slate-800">
                  Menú
                </span>
                <div className="flex flex-col gap-1 w-5 justify-center items-end">
                  <span className="w-5 h-0.5 bg-slate-900 rounded-full group-hover:bg-prime-500 transition-colors" />
                  <span className="w-3.5 h-0.5 bg-slate-900 rounded-full group-hover:w-5 group-hover:bg-prime-500 transition-all" />
                  <span className="w-4.5 h-0.5 bg-slate-900 rounded-full group-hover:bg-prime-500 transition-colors" />
                </div>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* BURGER MENU OFF-CANVAS DRAWER (Comme sur Solo Rent a Car) */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          {/* Overlay avec flou */}
          <div
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity duration-300 animate-in fade-in"
          />

          {/* Panneau latéral coulissant de droite à gauche */}
          <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
            <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col justify-between border-l border-slate-200 transition-transform duration-300 ease-in-out animate-in slide-in-from-right">
              {/* Drawer Header */}
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <span className="text-xl font-black text-slate-900">
                    COSTA<span className="text-prime-500">PRIME</span>CARS
                  </span>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">
                    Menú Principal • Costa del Sol
                  </p>
                </div>

                <button
                  onClick={() => setDrawerOpen(false)}
                  className="p-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                  aria-label="Cerrar Menú"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Drawer Links List */}
              <div className="p-6 overflow-y-auto space-y-6">
                {/* Flotte & Réservation */}
                <div>
                  <span className="text-[11px] font-black uppercase tracking-wider text-slate-400 block mb-3">
                    Flota de Vehículos & Barcos
                  </span>
                  <nav className="space-y-1">
                    <Link
                      href="/#search"
                      onClick={() => setDrawerOpen(false)}
                      className="flex items-center justify-between p-3 rounded-2xl hover:bg-slate-50 font-bold text-slate-800 transition-colors group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-prime-50 text-prime-600 rounded-xl">
                          <Car className="w-4 h-4" />
                        </div>
                        <span>Motor de Búsqueda</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-prime-500 group-hover:translate-x-0.5 transition-all" />
                    </Link>

                    <Link
                      href="/#fleet-listing"
                      onClick={() => setDrawerOpen(false)}
                      className="flex items-center justify-between p-3 rounded-2xl hover:bg-slate-50 font-bold text-slate-800 transition-colors group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-prime-50 text-prime-600 rounded-xl">
                          <Car className="w-4 h-4" />
                        </div>
                        <span>Coches de Turismo & SUV</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-prime-500 group-hover:translate-x-0.5 transition-all" />
                    </Link>

                    <Link
                      href="/#fleet-listing"
                      onClick={() => setDrawerOpen(false)}
                      className="flex items-center justify-between p-3 rounded-2xl hover:bg-slate-50 font-bold text-slate-800 transition-colors group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-prime-50 text-prime-600 rounded-xl">
                          <Truck className="w-4 h-4" />
                        </div>
                        <span>Furgonetas (9 Plazas & Carga)</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-prime-500 group-hover:translate-x-0.5 transition-all" />
                    </Link>

                    <Link
                      href="/#boats"
                      onClick={() => setDrawerOpen(false)}
                      className="flex items-center justify-between p-3 rounded-2xl bg-prime-50/50 hover:bg-prime-50 font-bold text-slate-900 transition-colors group border border-prime-200/80"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-prime-500 text-white rounded-xl">
                          <Anchor className="w-4 h-4" />
                        </div>
                        <div>
                          <span>Alquiler Barcos Puerto Marina</span>
                          <span className="block text-[10px] text-prime-700 font-semibold">
                            Con o Sin Patrón
                          </span>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-prime-500 group-hover:translate-x-0.5 transition-all" />
                    </Link>
                  </nav>
                </div>

                {/* Services & Avantages */}
                <div>
                  <span className="text-[11px] font-black uppercase tracking-wider text-slate-400 block mb-3">
                    Servicios Exclusivos
                  </span>
                  <nav className="space-y-1">
                    <Link
                      href="/#why-us"
                      onClick={() => setDrawerOpen(false)}
                      className="flex items-center justify-between p-3 rounded-2xl hover:bg-slate-50 font-bold text-slate-800 transition-colors group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-slate-100 text-slate-600 rounded-xl">
                          <Plane className="w-4 h-4" />
                        </div>
                        <span>Entrega Aeropuerto de Málaga</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-prime-500" />
                    </Link>

                    <Link
                      href="/#why-us"
                      onClick={() => setDrawerOpen(false)}
                      className="flex items-center justify-between p-3 rounded-2xl hover:bg-slate-50 font-bold text-slate-800 transition-colors group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-slate-100 text-slate-600 rounded-xl">
                          <ShieldCheck className="w-4 h-4" />
                        </div>
                        <span>Seguros sin Franquicia & Asistencia 24/7</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-prime-500" />
                    </Link>
                  </nav>
                </div>

                {/* Accès Gestion / Admin */}
                <div className="pt-2">
                  <Link
                    href="/admin"
                    onClick={() => setDrawerOpen(false)}
                    className="flex items-center justify-between p-3.5 bg-slate-100 hover:bg-slate-200 rounded-2xl font-black text-xs uppercase tracking-wider text-slate-900 border border-slate-200 transition-colors"
                  >
                    <div className="flex items-center gap-2.5">
                      <UserCog className="w-4 h-4 text-prime-500" />
                      <span>Espace Administration Flotte & Résas</span>
                    </div>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                  </Link>
                </div>
              </div>

              {/* Drawer Footer : Contact Direct */}
              <div className="p-6 border-t border-slate-100 bg-slate-50 space-y-3">
                <span className="text-[11px] font-bold uppercase text-slate-500 block">
                  Atención Inmediata :
                </span>
                <div className="space-y-2 text-xs">
                  <a
                    href="tel:+34635016253"
                    className="flex items-center gap-2 font-bold text-slate-900 hover:text-prime-600 transition-colors"
                  >
                    <span className="p-1 bg-white border border-slate-200 rounded text-prime-500">🇪🇸</span>
                    +34 635 01 62 53 (España)
                  </a>
                  <a
                    href="tel:+32475416487"
                    className="flex items-center gap-2 font-bold text-slate-900 hover:text-prime-600 transition-colors"
                  >
                    <span className="p-1 bg-white border border-slate-200 rounded text-prime-500">🇧🇪</span>
                    +32 475 41 64 87 (Bélgica)
                  </a>
                </div>

                <a
                  href="https://wa.me/34635016253?text=Hola,%20quisiera%20reservar%20un%20vehiculo"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#20ba59] text-white py-3 rounded-xl font-bold text-xs shadow-sm transition-transform active:scale-98"
                >
                  <span>Chatear por WhatsApp Directo</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
