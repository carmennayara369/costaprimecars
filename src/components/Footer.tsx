'use client';

import React from 'react';
import Link from 'next/link';
import { Phone, MapPin, Mail, ShieldCheck, ExternalLink, QrCode } from 'lucide-react';

export default function Footer() {
  return (
    <footer id="contact" className="bg-dark-900 text-white border-t border-white/10 pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 pb-12 border-b border-white/10">
          {/* Col 1: Brand & Presentation */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="text-2xl font-black tracking-tight text-white">
                COSTA<span className="text-prime-500">PRIME</span>CARS
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Votre agence de référence pour la location de voitures, utilitaires et bateaux sur toute la Costa del Sol. Service exclusif de livraison VIP à l'aéroport de Málaga et à Puerto Marina Benalmádena.
            </p>
            <div className="pt-2 text-xs text-slate-400 space-y-1">
              <p className="font-bold text-white">Loo Invest Immo S.L.</p>
              <p>Calle Rododendro 59, 29639 Benalmádena, Espagne</p>
              <p className="text-prime-400 font-semibold">TVA / NIF : ESB13721766</p>
            </div>
          </div>

          {/* Col 2: Services & Quick Links */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold uppercase tracking-wider text-white">Services de Location</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <Link href="/#cars" className="hover:text-prime-400 transition-colors">
                  Location Voitures & SUV (Aéroport Málaga)
                </Link>
              </li>
              <li>
                <Link href="/#vans" className="hover:text-prime-400 transition-colors">
                  Location Utilitaires & Fourgons
                </Link>
              </li>
              <li>
                <Link href="/#vans" className="hover:text-prime-400 transition-colors">
                  Minivans 8 et 9 Places (Groupes & Golf)
                </Link>
              </li>
              <li>
                <Link href="/#boats" className="hover:text-prime-400 transition-colors text-cyan-300">
                  Location Bateaux Puerto Marina (Avec / Sans Skipper)
                </Link>
              </li>
              <li>
                <Link href="/#why-us" className="hover:text-prime-400 transition-colors">
                  Livraison Personnalisée VIP au Terminal
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Phone contacts */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold uppercase tracking-wider text-white">Réservations Directes</h4>
            <div className="space-y-2.5 text-xs">
              <a
                href="tel:+34635016253"
                className="flex items-center gap-2 text-slate-300 hover:text-prime-400 font-bold transition-colors"
              >
                <span className="p-1.5 bg-white/5 rounded-lg text-prime-500">🇪🇸</span>
                +34 635 01 62 53 (Espagne / Principal)
              </a>
              <a
                href="tel:+32475416487"
                className="flex items-center gap-2 text-slate-300 hover:text-prime-400 font-bold transition-colors"
              >
                <span className="p-1.5 bg-white/5 rounded-lg text-prime-500">🇧🇪</span>
                +32 475 41 64 87 (Belgique / International)
              </a>
              <a
                href="tel:+32491982868"
                className="flex items-center gap-2 text-slate-300 hover:text-prime-400 font-bold transition-colors"
              >
                <span className="p-1.5 bg-white/5 rounded-lg text-prime-500">🇧🇪</span>
                +32 491 98 28 68 (Support Client)
              </a>
              <a
                href="https://wa.me/34635016253"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 bg-[#25D366]/20 border border-[#25D366]/40 text-[#25D366] px-3 py-1.5 rounded-lg font-bold text-xs hover:bg-[#25D366] hover:text-white transition-all mt-2"
              >
                <span>WhatsApp 24/7 Disponible</span>
              </a>
            </div>
          </div>

          {/* Col 4: QR Code & Admin access */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold uppercase tracking-wider text-white">Réservation Mobile</h4>
            <div className="flex items-center gap-4 bg-white/5 p-3 rounded-2xl border border-white/10">
              <div className="bg-white p-1 rounded-lg shrink-0">
                <img
                  src="https://api.qrserver.com/v1/create-qr-code/?size=80x80&data=https://www.costaprimecars.es&color=000000"
                  alt="QR Code Costa Prime Cars"
                  className="w-16 h-16"
                />
              </div>
              <div className="text-[11px] text-slate-300 space-y-1">
                <p className="font-bold text-white">Scannez pour réserver</p>
                <p className="text-slate-400">Accès rapide sur smartphone</p>
                <p className="text-prime-400 font-semibold">www.costaprimecars.es</p>
              </div>
            </div>

            <div className="pt-2">
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 px-3 py-2 rounded-xl border border-white/10 transition-colors w-full justify-center"
              >
                <span>Accès Espace Gérant (Back-office)</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="pt-8 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-500 gap-4">
          <p>© 2026 Costa Prime Cars. Tous droits réservés.</p>
          <div className="flex items-center gap-6">
            <span>Conditions Générales de Vente & Location</span>
            <span>Politique de Confidentialité</span>
            <span className="text-emerald-500 flex items-center gap-1 font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" /> Paiements Sécurisés SSL 256-bit
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
