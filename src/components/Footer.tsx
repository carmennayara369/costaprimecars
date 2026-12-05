'use client';

import { useCategories } from '@/lib/categories';
import ChatButton from './ChatButton';
import { useI18n } from '@/lib/i18n';
import React from 'react';
import Link from 'next/link';
import { Phone, MapPin, ShieldCheck, ExternalLink } from 'lucide-react';

export default function Footer() {
  const categories = useCategories();
  const { t } = useI18n();
  return (
    <footer id="contact" className="bg-slate-100 text-slate-700 border-t border-slate-200 pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 pb-12 border-b border-slate-200">
          {/* Col 1: Brand & Presentation */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="text-2xl font-black tracking-tight text-slate-900">
                COSTA<span className="text-prime-500">PRIME</span>CARS
              </span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              {t("Votre agence de confiance pour la location de voitures et bateaux sur toute la Costa del Sol. Livraison VIP à l’aéroport de Malaga et à Puerto Marina Benalmádena.", "Tu agencia de alquiler de confianza para coches y barcos en toda la Costa del Sol. Entrega VIP en el Aeropuerto de Málaga y en Puerto Marina Benalmádena.", "Your trusted rental agency for cars and boats across the Costa del Sol. VIP delivery at Malaga Airport and Puerto Marina Benalmádena.")}
            </p>
            <div className="pt-2 text-xs text-slate-600 space-y-1">
              <p className="font-bold text-slate-900">Loo Invest Immo S.L.</p>
              <p>Calle Rododendro 59, 29639 Benalmádena, {t("Espagne", "España", "Spain")}</p>
              <p className="text-prime-600 font-bold">TVA / NIF : ESB13721766</p>
            </div>
          </div>

          {/* Col 2: Services & Quick Links */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold uppercase tracking-wider text-slate-900">{t("Nos locations", "Servicios de alquiler", "Rental services")}</h4>
            <ul className="space-y-2 text-xs text-slate-600 font-medium">
              <li>
                <Link href="/#fleet-listing" className="hover:text-prime-600 transition-colors">
                  {t("Voitures & SUV (aéroport de Malaga)", "Alquiler de coches & SUV (Aeropuerto Málaga)", "Car & SUV rental (Malaga Airport)")}
                </Link>
              </li>
              {categories.van && (
              <li>
                <Link href="/#fleet-listing" className="hover:text-prime-600 transition-colors">
                  {t("Utilitaires de transport", "Alquiler de furgonetas de carga", "Cargo van rental")}
                </Link>
              </li>
              )}
              {categories.van && (
              <li>
                <Link href="/#fleet-listing" className="hover:text-prime-600 transition-colors">
                  {t("Minivans 8 et 9 places (familles & golf)", "Minivans de 8 y 9 plazas (familias & golf)", "8 and 9-seat minivans (families & golf)")}
                </Link>
              </li>
              )}
              {categories.boat && (
              <li>
                <Link href="/#boats" className="hover:text-prime-600 transition-colors text-prime-600 font-bold">
                  {t("Bateaux à Puerto Marina Benalmádena", "Barcos en Puerto Marina Benalmádena", "Boats at Puerto Marina Benalmádena")}
                </Link>
              </li>
              )}
              <li>
                <Link href="/#why-us" className="hover:text-prime-600 transition-colors">
                  {t("Livraison VIP au terminal", "Entrega VIP personalizada en la terminal", "Personal VIP delivery at the terminal")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Phone contacts */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold uppercase tracking-wider text-slate-900">{t("Contact & réservations", "Contacto & reservas", "Contact & bookings")}</h4>
            <div className="space-y-2.5 text-xs">
              <a
                href="tel:+34635016253"
                className="flex items-center gap-2 text-slate-800 hover:text-prime-600 font-bold transition-colors"
              >
                <span className="p-1.5 bg-white border border-slate-200 rounded-lg text-prime-500 shadow-sm">🇪🇸</span>
                +34 635 01 62 53 ({t("Espagne / principal", "España / Principal", "Spain / main")})
              </a>
              <a
                href="tel:+32475416487"
                className="flex items-center gap-2 text-slate-800 hover:text-prime-600 font-bold transition-colors"
              >
                <span className="p-1.5 bg-white border border-slate-200 rounded-lg text-prime-500 shadow-sm">🇧🇪</span>
                +32 475 41 64 87 ({t("Belgique / international", "Bélgica / Internacional", "Belgium / international")})
              </a>
              <a
                href="tel:+32491982868"
                className="flex items-center gap-2 text-slate-800 hover:text-prime-600 font-bold transition-colors"
              >
                <span className="p-1.5 bg-white border border-slate-200 rounded-lg text-prime-500 shadow-sm">🇧🇪</span>
                +32 491 98 28 68 ({t("Service client", "Atención al cliente", "Customer service")})
              </a>
              <a
                href="https://wa.me/34635016253"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 bg-[#25D366] text-white px-3 py-1.5 rounded-lg font-bold text-xs hover:bg-[#20ba59] transition-all mt-2 shadow-sm"
              >
                <span>{t("WhatsApp disponible 24/7", "WhatsApp disponible 24/7", "WhatsApp available 24/7")}</span>
              </a>
            </div>
          </div>

          {/* Col 4: QR Code & Admin access */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold uppercase tracking-wider text-slate-900">{t("Réservez depuis votre mobile", "Reserva desde tu móvil", "Book from your phone")}</h4>
            <div className="flex items-center gap-4 bg-white p-3 rounded-2xl border border-slate-200 shadow-sm">
              <div className="p-1 rounded-lg shrink-0 border border-slate-100">
                <img
                  src="https://api.qrserver.com/v1/create-qr-code/?size=80x80&data=https://www.costaprimecars.com&color=000000"
                  alt="QR Code Costa Prime Cars"
                  className="w-16 h-16"
                />
              </div>
              <div className="text-[11px] text-slate-600 space-y-1">
                <p className="font-bold text-slate-900">{t("Scannez pour réserver", "Escanea para reservar", "Scan to book")}</p>
                <p className="text-slate-500">{t("Accès direct smartphone", "Acceso directo smartphone", "Direct smartphone access")}</p>
                <p className="text-prime-600 font-bold">www.costaprimecars.com</p>
              </div>
            </div>

            <div className="pt-2">
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 text-xs text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-50 px-3 py-2 rounded-xl border border-slate-200 shadow-sm transition-colors w-full justify-center font-bold"
              >
                <span>{t("Accès gestion (back-office)", "Acceso gestión (Back-Office)", "Management access (back office)")}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="pt-8 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-500 gap-4">
          <p>{t("© 2026 Costa Prime Cars. Tous droits réservés.", "© 2026 Costa Prime Cars. Todos los derechos reservados.", "© 2026 Costa Prime Cars. All rights reserved.")}</p>
          <div className="flex items-center gap-6">
            <Link href="/conditions#location" className="hover:text-slate-700">{t("Conditions générales", "Condiciones generales", "Terms and conditions")}</Link>
            <Link href="/conditions#assurance" className="hover:text-slate-700">{t("Assurance", "Seguro", "Insurance")}</Link>
            <span className="hover:text-slate-700 cursor-pointer">{t("Politique de confidentialité", "Política de privacidad", "Privacy policy")}</span>
            <span className="text-emerald-600 flex items-center gap-1 font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" /> {t("Paiement sécurisé SSL 256 bits", "Pago seguro SSL 256 bits", "Secure SSL 256-bit payment")}
            </span>
          </div>
        </div>
      </div>
      <ChatButton />
    </footer>
  );
}
