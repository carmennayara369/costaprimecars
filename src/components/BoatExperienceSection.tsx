'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Vehicle } from '@/types';
import {
  CHARTER_FORMULA_INFO,
  CHARTER_INCLUDED,
  CharterFormula,
  getCharterRates,
} from '@/lib/pricing';
import {
  Anchor,
  Users,
  BedDouble,
  Ruler,
  Gauge,
  Check,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Waves,
  UtensilsCrossed,
} from 'lucide-react';

interface BoatExperienceSectionProps {
  yacht?: Vehicle;
}

const PHOTO_CAPTIONS = [
  'Vue aérienne en navigation',
  'Cockpit extérieur en teck & toit panoramique',
  'Cabine Master climatisée',
  'Cabine invités (3 couchages)',
  'Plan des ponts & cabines',
];

const FALLBACK_PHOTOS = [
  '/assets/boats/cranchi-44t-aerial.jpg',
  '/assets/boats/cranchi-44t-cockpit.jpg',
  '/assets/boats/cranchi-44t-master-cabin.jpg',
  '/assets/boats/cranchi-44t-guest-cabin.jpg',
  '/assets/boats/cranchi-44t-layout.jpg',
];

export default function BoatExperienceSection({ yacht }: BoatExperienceSectionProps) {
  const photos = yacht?.gallery && yacht.gallery.length > 0 ? yacht.gallery : FALLBACK_PHOTOS;
  const [activeIdx, setActiveIdx] = useState(0);
  const [formula, setFormula] = useState<CharterFormula>('4h');

  const rates = getCharterRates(
    yacht || ({ type: 'boat', charterRates: undefined } as unknown as Vehicle)
  );
  const yachtId = yacht?.id || 'boat-cranchi-44t-2020';
  const selectedPrice = formula === '8h' ? rates.eightHours : rates.fourHours;
  const depositNow = Math.round((selectedPrice * rates.depositPercent) / 100);

  const bookHref = `/book/${yachtId}?formula=${formula}&pickup=marbella-puerto-banus&dropoff=marbella-puerto-banus&days=1`;
  const whatsappUrl = `https://wa.me/34635016253?text=${encodeURIComponent(
    `Hola Costa Prime Cars, quisiera reservar el Yacht Cranchi 44 (${CHARTER_FORMULA_INFO[formula].label}) - ${selectedPrice}€.`
  )}`;

  return (
    <section
      id="boats"
      className="py-20 bg-white border-t border-slate-200/80 text-slate-900 relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* GAUCHE : Présentation + formules */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 bg-prime-50 border border-prime-200 text-prime-800 text-xs font-black uppercase tracking-widest px-3.5 py-1.5 rounded-full">
              <Anchor className="w-4 h-4 text-prime-500" />
              <span>Yacht Charter • Puerto Banús, Marbella</span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-[1.08] text-slate-900">
              Yacht <span className="text-prime-500">Cranchi 44</span> (2020)
            </h2>

            {/* Fiche technique */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-[#f8f9fa] border border-slate-200/80 rounded-2xl p-3.5 text-center">
                <Users className="w-5 h-5 text-prime-500 mx-auto mb-1" />
                <span className="block text-lg font-black text-slate-900">
                  {yacht?.seats || 11}
                </span>
                <span className="text-[10px] font-bold uppercase text-slate-400">Invités</span>
              </div>
              <div className="bg-[#f8f9fa] border border-slate-200/80 rounded-2xl p-3.5 text-center">
                <Ruler className="w-5 h-5 text-prime-500 mx-auto mb-1" />
                <span className="block text-lg font-black text-slate-900">
                  {yacht?.lengthMeters || 13.4} m
                </span>
                <span className="text-[10px] font-bold uppercase text-slate-400">
                  Longueur
                </span>
              </div>
              <div className="bg-[#f8f9fa] border border-slate-200/80 rounded-2xl p-3.5 text-center">
                <Gauge className="w-5 h-5 text-prime-500 mx-auto mb-1" />
                <span className="block text-lg font-black text-slate-900">2 × 400 CV</span>
                <span className="text-[10px] font-bold uppercase text-slate-400">
                  Volvo D6
                </span>
              </div>
              <div className="bg-[#f8f9fa] border border-slate-200/80 rounded-2xl p-3.5 text-center">
                <BedDouble className="w-5 h-5 text-prime-500 mx-auto mb-1" />
                <span className="block text-lg font-black text-slate-900">2</span>
                <span className="text-[10px] font-bold uppercase text-slate-400">Cabines</span>
              </div>
            </div>

            {/* Choix de la formule */}
            <div className="space-y-3">
              <span className="text-xs font-black uppercase tracking-wider text-slate-500 block">
                Choisissez votre formule
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(['4h', '8h'] as CharterFormula[]).map((f) => {
                  const price = f === '8h' ? rates.eightHours : rates.fourHours;
                  const active = formula === f;
                  return (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setFormula(f)}
                      className={`text-left p-4 rounded-2xl border-2 transition-all cursor-pointer ${
                        active
                          ? 'border-prime-500 bg-prime-50/50 shadow-sm'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-sm font-black text-slate-900">
                          {f === '4h' ? '4 heures' : '8 heures'}
                        </span>
                        <span className="text-2xl font-black text-prime-500">{price}€</span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        {CHARTER_FORMULA_INFO[f].label}
                      </p>
                      <p className="text-[11px] font-semibold text-emerald-600 mt-1">
                        {CHARTER_FORMULA_INFO[f].subtitle}
                      </p>
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] text-slate-400">
                Heure supplémentaire de carburant au-delà du forfait : {rates.extraFuelPerHour}€ / h.
              </p>
            </div>

            {/* Inclus */}
            <div className="bg-[#f8f9fa] border border-slate-200/80 rounded-2xl p-5">
              <span className="text-xs font-black uppercase tracking-wider text-slate-500 block mb-3">
                Tout est inclus
              </span>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-xs font-semibold text-slate-700">
                {CHARTER_INCLUDED.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-prime-500 shrink-0 mt-0.5 stroke-[3]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4 pt-4 border-t border-slate-200/80 text-xs">
                <div className="flex items-start gap-2">
                  <Waves className="w-4 h-4 text-prime-500 shrink-0 mt-0.5" />
                  <span className="text-slate-600">
                    <strong className="text-slate-900">Extra :</strong> location de Jet Ski en
                    option
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <UtensilsCrossed className="w-4 h-4 text-prime-500 shrink-0 mt-0.5" />
                  <span className="text-slate-600">
                    <strong className="text-slate-900">Extra :</strong> service traiteur à bord
                  </span>
                </div>
              </div>
            </div>

            {/* Réservation */}
            <div className="border border-slate-200 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold uppercase text-slate-400 block">
                    Formule {formula === '4h' ? '4 heures' : '8 heures'}
                  </span>
                  <span className="text-3xl font-black text-slate-900">{selectedPrice}€</span>
                </div>
                <div className="text-right">
                  <span className="text-[11px] font-bold uppercase text-slate-400 block">
                    Acompte {rates.depositPercent} % à la réservation
                  </span>
                  <span className="text-xl font-black text-prime-500">{depositNow}€</span>
                </div>
              </div>

              <div className="flex items-center gap-2 text-[11px] text-slate-500">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  Versez l’acompte pour garantir votre date. Le solde est réglé avant le départ.
                </span>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <Link
                  href={bookHref}
                  className="flex-1 min-w-[200px] inline-flex items-center justify-center gap-2 bg-prime-500 hover:bg-prime-600 text-white font-black text-sm uppercase tracking-wider px-6 py-3.5 rounded-xl shadow-md shadow-prime-500/25 transition-all active:scale-95"
                >
                  <span>Reservar ahora</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 bg-white hover:bg-slate-100 text-slate-900 font-bold text-sm px-5 py-3.5 rounded-xl border border-slate-300 transition-colors"
                >
                  WhatsApp
                </a>
              </div>
            </div>
          </div>

          {/* DROITE : Galerie */}
          <div className="lg:col-span-6 space-y-3 lg:sticky lg:top-24">
            <div className="rounded-3xl overflow-hidden border border-slate-200 shadow-lg relative aspect-[16/11] bg-white">
              <img
                src={photos[activeIdx]}
                alt={`Yacht Cranchi 44 - ${PHOTO_CAPTIONS[activeIdx] || ''}`}
                className={`w-full h-full ${
                  photos[activeIdx]?.includes('layout')
                    ? 'object-contain bg-white p-3'
                    : 'object-cover'
                }`}
              />

              <button
                type="button"
                onClick={() => setActiveIdx((p) => (p === 0 ? photos.length - 1 : p - 1))}
                aria-label="Photo précédente"
                className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-slate-900 flex items-center justify-center shadow-md cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
              </button>
              <button
                type="button"
                onClick={() => setActiveIdx((p) => (p === photos.length - 1 ? 0 : p + 1))}
                aria-label="Photo suivante"
                className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-slate-900 flex items-center justify-center shadow-md cursor-pointer"
              >
                <ChevronRight className="w-5 h-5 stroke-[2.5]" />
              </button>

              <div className="absolute bottom-3 left-3 right-3 bg-white/90 backdrop-blur-md border border-slate-200/80 rounded-2xl px-4 py-2.5 flex items-center justify-between text-xs">
                <span className="font-extrabold text-slate-900">
                  {PHOTO_CAPTIONS[activeIdx] || `Vue ${activeIdx + 1}`}
                </span>
                <span className="font-bold text-prime-600">
                  {activeIdx + 1} / {photos.length}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-5 gap-2.5">
              {photos.map((src, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  className={`relative aspect-[16/11] rounded-2xl overflow-hidden border-2 transition-all cursor-pointer bg-white ${
                    activeIdx === idx
                      ? 'border-prime-500 ring-2 ring-prime-500/25'
                      : 'border-slate-200 opacity-75 hover:opacity-100'
                  }`}
                >
                  <img
                    src={src}
                    alt={`Vignette ${idx + 1}`}
                    className={`w-full h-full ${
                      src.includes('layout') ? 'object-contain p-1' : 'object-cover'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
