'use client';

import React from 'react';
import { Anchor, Compass, Sun, Award, Shield, ArrowRight } from 'lucide-react';

export default function BoatExperienceSection() {
  return (
    <section id="boats" className="py-20 bg-white border-t border-slate-200/80 text-slate-900 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left info */}
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 bg-prime-50 border border-prime-200 text-prime-800 text-xs font-black uppercase tracking-widest px-3.5 py-1.5 rounded-full">
              <Anchor className="w-4 h-4 text-prime-500" />
              Costa del Sol Nautical Experience
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight text-slate-900">
              Alquiler de Barcos en <span className="text-prime-500">Puerto Marina</span> Benalmádena
            </h2>

            <p className="text-slate-600 text-base leading-relaxed">
              Explora el Mediterráneo con total libertad : baños en calas de aguas cristalinas, avistamiento de delfines en alta mar, puestas de sol inolvidables o deportes náuticos en familia.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-5">
                <Compass className="w-6 h-6 text-prime-500 mb-2" />
                <h4 className="font-black text-slate-900 text-sm">Sin Titulación o con Patrón</h4>
                <p className="text-xs text-slate-500 mt-1">
                  Barcos accesibles sin licencia, o disfruta relajándote con un capitán profesional experimentado.
                </p>
              </div>

              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-5">
                <Sun className="w-6 h-6 text-prime-500 mb-2" />
                <h4 className="font-black text-slate-900 text-sm">Salida Directa Puerto Marina</h4>
                <p className="text-xs text-slate-500 mt-1">
                  Pantalán 4, fácil aparcamiento, embarque rápido y asistencia personalizada.
                </p>
              </div>

              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-5">
                <Award className="w-6 h-6 text-prime-500 mb-2" />
                <h4 className="font-black text-slate-900 text-sm">Equipamiento Completo</h4>
                <p className="text-xs text-slate-500 mt-1">
                  Solárium, toldo bimini, ducha de agua dulce, sonido Bluetooth y escalera de baño.
                </p>
              </div>

              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-5">
                <Shield className="w-6 h-6 text-prime-500 mb-2" />
                <h4 className="font-black text-slate-900 text-sm">Seguridad Marítima</h4>
                <p className="text-xs text-slate-500 mt-1">
                  Chalecos salvavidas para adultos y niños, seguro marítimo y briefing de seguridad.
                </p>
              </div>
            </div>

            <div className="pt-4 flex flex-wrap gap-4 items-center">
              <a
                href="#fleet-listing"
                className="inline-flex items-center gap-2 bg-prime-500 hover:bg-prime-600 text-white font-black text-sm uppercase tracking-wider px-7 py-3.5 rounded-2xl shadow-lg shadow-prime-500/25 transition-all active:scale-95"
              >
                <span>Ver Barcos Disponibles</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="https://wa.me/34635016253?text=Hola,%20quisiera%20información%20sobre%20el%20alquiler%20de%20barcos%20en%20Benalmadena"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-white hover:bg-slate-50 text-slate-900 font-bold text-sm px-6 py-3.5 rounded-2xl border border-slate-300 shadow-sm transition-colors"
              >
                <span>WhatsApp Consulta Barcos</span>
              </a>
            </div>
          </div>

          {/* Right image */}
          <div className="relative">
            <div className="rounded-3xl overflow-hidden border border-slate-200 shadow-xl relative aspect-[4/3]">
              <img
                src="https://images.unsplash.com/photo-1569263979104-865ab7cd8d17?auto=format&fit=crop&w=1200&q=80"
                alt="Alquiler Barcos Puerto Marina Benalmadena"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 text-white">
                <span className="bg-prime-500 text-white text-[11px] font-black uppercase px-3 py-1 rounded-md shadow-sm">
                  Desde 180€ / día
                </span>
                <h3 className="text-xl font-black mt-2 drop-shadow">
                  Cap Camarat 7.5 & Zodiac Medline
                </h3>
                <p className="text-xs text-slate-200">
                  Puerto Marina Benalmádena (Pantalán 4).
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
