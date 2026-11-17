'use client';

import React from 'react';
import Link from 'next/link';
import { Phone, MapPin, ShieldCheck, ExternalLink } from 'lucide-react';

export default function Footer() {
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
              Tu agencia de alquiler de confianza para coches, furgonetas y barcos en toda la Costa del Sol. Servicio de entrega VIP en el Aeropuerto de Málaga y en Puerto Marina Benalmádena.
            </p>
            <div className="pt-2 text-xs text-slate-600 space-y-1">
              <p className="font-bold text-slate-900">Loo Invest Immo S.L.</p>
              <p>Calle Rododendro 59, 29639 Benalmádena, España</p>
              <p className="text-prime-600 font-bold">TVA / NIF : ESB13721766</p>
            </div>
          </div>

          {/* Col 2: Services & Quick Links */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold uppercase tracking-wider text-slate-900">Servicios de Alquiler</h4>
            <ul className="space-y-2 text-xs text-slate-600 font-medium">
              <li>
                <Link href="/#fleet-listing" className="hover:text-prime-600 transition-colors">
                  Alquiler Coches & SUV (Aeropuerto Málaga)
                </Link>
              </li>
              <li>
                <Link href="/#fleet-listing" className="hover:text-prime-600 transition-colors">
                  Alquiler Furgonetas de Carga
                </Link>
              </li>
              <li>
                <Link href="/#fleet-listing" className="hover:text-prime-600 transition-colors">
                  Minivans 8 y 9 Plazas (Familias & Golf)
                </Link>
              </li>
              <li>
                <Link href="/#boats" className="hover:text-prime-600 transition-colors text-prime-600 font-bold">
                  Barcos en Puerto Marina Benalmádena
                </Link>
              </li>
              <li>
                <Link href="/#why-us" className="hover:text-prime-600 transition-colors">
                  Entrega VIP Personalizada en Terminal
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Phone contacts */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold uppercase tracking-wider text-slate-900">Contacto & Reservas</h4>
            <div className="space-y-2.5 text-xs">
              <a
                href="tel:+34635016253"
                className="flex items-center gap-2 text-slate-800 hover:text-prime-600 font-bold transition-colors"
              >
                <span className="p-1.5 bg-white border border-slate-200 rounded-lg text-prime-500 shadow-sm">🇪🇸</span>
                +34 635 01 62 53 (España / Principal)
              </a>
              <a
                href="tel:+32475416487"
                className="flex items-center gap-2 text-slate-800 hover:text-prime-600 font-bold transition-colors"
              >
                <span className="p-1.5 bg-white border border-slate-200 rounded-lg text-prime-500 shadow-sm">🇧🇪</span>
                +32 475 41 64 87 (Bélgica / Internacional)
              </a>
              <a
                href="tel:+32491982868"
                className="flex items-center gap-2 text-slate-800 hover:text-prime-600 font-bold transition-colors"
              >
                <span className="p-1.5 bg-white border border-slate-200 rounded-lg text-prime-500 shadow-sm">🇧🇪</span>
                +32 491 98 28 68 (Atención al Cliente)
              </a>
              <a
                href="https://wa.me/34635016253"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 bg-[#25D366] text-white px-3 py-1.5 rounded-lg font-bold text-xs hover:bg-[#20ba59] transition-all mt-2 shadow-sm"
              >
                <span>WhatsApp 24/7 Disponible</span>
              </a>
            </div>
          </div>

          {/* Col 4: QR Code & Admin access */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold uppercase tracking-wider text-slate-900">Reserva desde tu Móvil</h4>
            <div className="flex items-center gap-4 bg-white p-3 rounded-2xl border border-slate-200 shadow-sm">
              <div className="p-1 rounded-lg shrink-0 border border-slate-100">
                <img
                  src="https://api.qrserver.com/v1/create-qr-code/?size=80x80&data=https://www.costaprimecars.es&color=000000"
                  alt="QR Code Costa Prime Cars"
                  className="w-16 h-16"
                />
              </div>
              <div className="text-[11px] text-slate-600 space-y-1">
                <p className="font-bold text-slate-900">Escanea para reservar</p>
                <p className="text-slate-500">Acceso directo smartphone</p>
                <p className="text-prime-600 font-bold">www.costaprimecars.es</p>
              </div>
            </div>

            <div className="pt-2">
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 text-xs text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-50 px-3 py-2 rounded-xl border border-slate-200 shadow-sm transition-colors w-full justify-center font-bold"
              >
                <span>Acceso Gestión (Back-Office)</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="pt-8 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-500 gap-4">
          <p>© 2026 Costa Prime Cars. Todos los derechos reservados.</p>
          <div className="flex items-center gap-6">
            <span className="hover:text-slate-700 cursor-pointer">Términos y Condiciones</span>
            <span className="hover:text-slate-700 cursor-pointer">Política de Privacidad</span>
            <span className="text-emerald-600 flex items-center gap-1 font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" /> Pago Seguro SSL 256-bit
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
