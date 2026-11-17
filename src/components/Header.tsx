'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Phone, Plane, Anchor, Menu, X, Clock, MapPin, UserCog } from 'lucide-react';

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm transition-all">
      {/* Top Bar Contacts & Reassurance - Fond clair lumineux */}
      <div className="bg-slate-50 text-slate-700 text-xs py-2 px-4 border-b border-slate-200/80 hidden md:block">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-6">
            <span className="flex items-center gap-1.5 font-medium">
              <Plane className="w-3.5 h-3.5 text-prime-500" />
              Livraison Gratuite Aéroport de Málaga (AGP)
            </span>
            <span className="flex items-center gap-1.5 font-medium">
              <Clock className="w-3.5 h-3.5 text-prime-500" />
              Service Client 24/7
            </span>
            <span className="flex items-center gap-1.5 font-medium">
              <Anchor className="w-3.5 h-3.5 text-prime-500" />
              Location de Bateaux à Puerto Marina Benalmádena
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
              Espace Admin
            </Link>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Brand Logo Costa Prime Cars */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <svg className="w-10 h-10" viewBox="0 0 100 60" fill="none">
                  {/* Stylized sports car silhouette */}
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

          {/* Desktop Links */}
          <nav className="hidden lg:flex items-center gap-8 text-sm font-bold text-slate-700">
            <Link href="/#search" className="hover:text-prime-600 transition-colors">
              Réserver
            </Link>
            <Link href="/#fleet-listing" className="hover:text-prime-600 transition-colors">
              Voitures
            </Link>
            <Link href="/#fleet-listing" className="hover:text-prime-600 transition-colors">
              Utilitaires
            </Link>
            <Link href="/#boats" className="hover:text-prime-600 transition-colors flex items-center gap-1.5 text-slate-900">
              <Anchor className="w-4 h-4 text-prime-500" />
              Bateaux
              <span className="bg-prime-100 text-prime-800 text-[10px] px-1.5 py-0.5 rounded font-bold uppercase">
                Puerto Marina
              </span>
            </Link>
            <Link href="/#why-us" className="hover:text-prime-600 transition-colors">
              Services & Assurance
            </Link>
            <Link href="/#contact" className="hover:text-prime-600 transition-colors">
              Contact
            </Link>
          </nav>

          {/* Right Action Buttons */}
          <div className="hidden sm:flex items-center gap-3">
            <a
              href="https://wa.me/34635016253?text=Bonjour,%20je%20souhaite%20des%20renseignements%20pour%20une%20location"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#20ba59] text-white px-4 py-2.5 rounded-xl font-bold text-xs shadow-sm transition-transform active:scale-95"
            >
              <span>WhatsApp Direct</span>
            </a>
            <Link
              href="/#fleet-listing"
              className="inline-flex items-center gap-1.5 bg-prime-500 hover:bg-prime-600 text-white px-5 py-2.5 rounded-xl font-black text-sm shadow-md shadow-prime-500/25 transition-all hover:shadow-lg active:scale-95"
            >
              <span>Ver Flota</span>
            </Link>
          </div>

          {/* Mobile menu trigger */}
          <div className="lg:hidden flex items-center gap-2">
            <Link
              href="/admin"
              className="p-2 text-slate-600 hover:text-prime-600"
              title="Admin"
            >
              <UserCog className="w-6 h-6" />
            </Link>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-700 hover:bg-slate-100"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-slate-200 px-4 pt-2 pb-6 space-y-3">
          <Link
            href="/#search"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-base font-semibold text-slate-800 hover:bg-slate-50"
          >
            Moteur de Réservation
          </Link>
          <Link
            href="/#fleet-listing"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-base font-semibold text-slate-800 hover:bg-slate-50"
          >
            Voitures de Tourisme & SUV
          </Link>
          <Link
            href="/#fleet-listing"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-base font-semibold text-slate-800 hover:bg-slate-50"
          >
            Utilitaires & Minivans 9 Places
          </Link>
          <Link
            href="/#boats"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-base font-semibold text-prime-600 hover:bg-slate-50 flex items-center justify-between"
          >
            <span>Location de Bateaux (Puerto Marina)</span>
            <span className="bg-prime-100 text-prime-800 text-xs px-2 py-0.5 rounded font-bold">
              NOUVEAU
            </span>
          </Link>
          <Link
            href="/#why-us"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-base font-semibold text-slate-800 hover:bg-slate-50"
          >
            Services & Assurance Tout Compris
          </Link>
          <Link
            href="/admin"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-base font-bold text-slate-900 bg-slate-100"
          >
            ⚙️ Espace Administration Flotte & Réservations
          </Link>
          <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
            <a
              href="tel:+34635016253"
              className="flex items-center justify-center gap-2 bg-slate-900 text-white py-3 rounded-xl font-bold text-sm"
            >
              <Phone className="w-4 h-4 text-prime-500" />
              Appeler +34 635 01 62 53
            </a>
            <a
              href="https://wa.me/34635016253"
              className="flex items-center justify-center gap-2 bg-[#25D366] text-white py-3 rounded-xl font-bold text-sm"
            >
              Discussion WhatsApp Rapide
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
