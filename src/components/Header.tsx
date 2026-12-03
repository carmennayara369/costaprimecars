'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  X,
  Phone,
  Plane,
  Anchor,
  Car,
  Truck,
  ShieldCheck,
  UserCog,
  ChevronRight,
  HelpCircle,
  User,
  ExternalLink,
  Sparkles,
} from 'lucide-react';

export default function Header() {
  const [drawerOpen, setDrawerOpen] = useState(false);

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
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-100 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            {/* GAUCHE : BURGER MENU (2 barres minimalistes comme Solo Rent a Car) */}
            <div className="w-1/4 flex items-center justify-start">
              <button
                onClick={() => setDrawerOpen(true)}
                className="p-2 -ml-2 text-slate-900 hover:text-prime-500 transition-colors cursor-pointer group flex flex-col justify-center gap-1.5 w-10 h-10"
                aria-label="Abrir Menú"
              >
                <span className="w-7 h-[2.5px] bg-slate-900 group-hover:bg-prime-500 rounded-full transition-all" />
                <span className="w-7 h-[2.5px] bg-slate-900 group-hover:bg-prime-500 rounded-full transition-all" />
              </button>
            </div>

            {/* CENTRE : LOGO COSTA PRIME CARS */}
            <div className="w-2/4 flex justify-center items-center">
              <Link href="/" className="flex flex-col items-center group">
                <div className="flex items-center gap-2">
                  <span className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 group-hover:text-prime-600 transition-colors">
                    COSTA<span className="text-prime-500">PRIME</span>CARS
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[10px] font-bold tracking-[0.25em] text-slate-400 -mt-0.5">
                  <span>COSTA DEL SOL</span>
                  <span className="text-prime-500">•</span>
                  <span>BENALMÁDENA</span>
                </div>
              </Link>
            </div>

            {/* DROITE : Soporte ? & Entrar (Exactement comme Solo Rent a Car) */}
            <div className="w-1/4 flex items-center justify-end gap-5 text-xs font-bold text-slate-800">
              {/* Soporte ? */}
              <a
                href="https://wa.me/34635016253?text=Hola,%20necesito%20soporte%20o%20información%20sobre%20un%20alquiler"
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:flex items-center gap-1.5 hover:text-prime-600 transition-colors"
              >
                <span>Soporte</span>
                <HelpCircle className="w-4 h-4 text-slate-400 stroke-[2]" />
              </a>

              {/* Entrar (Admin) */}
              <Link
                href="/admin"
                className="flex items-center gap-1.5 hover:text-prime-600 transition-colors"
              >
                <span className="hidden sm:inline">Entrar</span>
                <User className="w-4 h-4 text-slate-700 stroke-[2.2]" />
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* OFF-CANVAS BURGER MENU DRAWER */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          {/* Overlay */}
          <div
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 bg-slate-900/30 backdrop-blur-xs transition-opacity duration-300"
          />

          {/* Drawer gauche ou droite (coulissant de gauche comme le burger est à gauche) */}
          <div className="fixed inset-y-0 left-0 max-w-full flex pr-10">
            <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col justify-between border-r border-slate-200 transition-transform duration-300 ease-in-out">
              {/* Header */}
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <span className="text-xl font-black text-slate-900">
                    COSTA<span className="text-prime-500">PRIME</span>CARS
                  </span>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">
                    Menú Principal
                  </p>
                </div>

                <button
                  onClick={() => setDrawerOpen(false)}
                  className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Links */}
              <div className="p-6 overflow-y-auto space-y-6">
                <div>
                  <span className="text-[11px] font-black uppercase tracking-wider text-slate-400 block mb-3">
                    Flota & Reservas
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
                        <span>Coches de Turismo & SUV</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-prime-500" />
                    </Link>

                    <Link
                      href="/#ultra-premium"
                      onClick={() => setDrawerOpen(false)}
                      className="flex items-center justify-between p-3 rounded-2xl bg-prime-50/60 hover:bg-prime-50 font-bold text-slate-900 transition-colors group border border-prime-200/80"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-prime-500 text-white rounded-xl">
                          <Sparkles className="w-4 h-4" />
                        </div>
                        <div>
                          <span>Supercars & Ultra Premium</span>
                          <span className="block text-[10px] text-prime-700 font-semibold">
                            Lamborghini, Brabus, AMG & Audi RS
                          </span>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-prime-500" />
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
                      <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-prime-500" />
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
                          <span>Yacht Cranchi 44T (2020)</span>
                          <span className="block text-[10px] text-prime-700 font-semibold">
                            Puerto Marina & Marbella • 14m
                          </span>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-prime-500" />
                    </Link>
                  </nav>
                </div>

                <div>
                  <span className="text-[11px] font-black uppercase tracking-wider text-slate-400 block mb-3">
                    Servicios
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
                        <span>Entrega Aeropuerto de Málaga VIP</span>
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
                        <span>Seguros Todo Riesgo & Asistencia 24/7</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-prime-500" />
                    </Link>
                  </nav>
                </div>

                <div className="pt-2">
                  <Link
                    href="/admin"
                    onClick={() => setDrawerOpen(false)}
                    className="flex items-center justify-between p-3.5 bg-slate-100 hover:bg-slate-200 rounded-2xl font-black text-xs uppercase tracking-wider text-slate-900 border border-slate-200 transition-colors"
                  >
                    <div className="flex items-center gap-2.5">
                      <UserCog className="w-4 h-4 text-prime-500" />
                      <span>Panel de Gestión (Admin)</span>
                    </div>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                  </Link>
                </div>
              </div>

              {/* Footer */}
              <div className="p-6 border-t border-slate-100 bg-slate-50 space-y-3">
                <span className="text-[11px] font-bold uppercase text-slate-500 block">
                  Atención Telefónica 24/7 :
                </span>
                <div className="space-y-1.5 text-xs">
                  <a
                    href="tel:+34635016253"
                    className="flex items-center gap-2 font-bold text-slate-900 hover:text-prime-600"
                  >
                    <span>🇪🇸</span> +34 635 01 62 53 (España)
                  </a>
                  <a
                    href="tel:+32475416487"
                    className="flex items-center gap-2 font-bold text-slate-900 hover:text-prime-600"
                  >
                    <span>🇧🇪</span> +32 475 41 64 87 (Bélgica)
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
