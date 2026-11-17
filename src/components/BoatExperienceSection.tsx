'use client';

import React from 'react';
import Link from 'next/link';
import { Anchor, Compass, Sun, Award, Shield, ArrowRight } from 'lucide-react';

export default function BoatExperienceSection() {
  return (
    <section id="boats" className="py-20 bg-gradient-to-b from-dark-900 to-dark-800 text-white relative overflow-hidden">
      {/* Subtle sea wave glow */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-prime-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left info */}
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 bg-cyan-500/20 border border-cyan-400/30 text-cyan-300 text-xs font-bold uppercase tracking-widest px-3.5 py-1.5 rounded-full">
              <Anchor className="w-4 h-4 text-cyan-400" />
              Costa del Sol Nautical Experience
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
              Location de Bateaux à <span className="text-prime-400">Puerto Marina</span> Benalmádena
            </h2>

            <p className="text-slate-300 text-base leading-relaxed">
              Explorez la Méditerranée en toute liberté : baignades dans les eaux cristallines, observation des dauphins sauvages en pleine mer, sorties coucher de soleil avec champagne ou sports nautiques en famille.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                <Compass className="w-6 h-6 text-cyan-400 mb-2" />
                <h4 className="font-bold text-white text-sm">Sans Permis ou avec Skipper</h4>
                <p className="text-xs text-slate-400 mt-1">
                  Bateaux accessibles à tous sans permis, ou confiez la barre à un capitaine local expérimenté.
                </p>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                <Sun className="w-6 h-6 text-prime-400 mb-2" />
                <h4 className="font-bold text-white text-sm">Départ Direct Puerto Marina</h4>
                <p className="text-xs text-slate-400 mt-1">
                  Pantalán 4, parking facile, mise en main personnalisée et carburant inclus selon la formule.
                </p>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                <Award className="w-6 h-6 text-amber-400 mb-2" />
                <h4 className="font-bold text-white text-sm">Équipement Haut de Gamme</h4>
                <p className="text-xs text-slate-400 mt-1">
                  Bain de soleil, sono Bluetooth Fusion, douchette eau douce, taud de soleil et échelle de bain.
                </p>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                <Shield className="w-6 h-6 text-emerald-400 mb-2" />
                <h4 className="font-bold text-white text-sm">Sécurité & Assurance Mer</h4>
                <p className="text-xs text-slate-400 mt-1">
                  Tous les équipements de sauvetage réglementaires et assurance maritime tous risques.
                </p>
              </div>
            </div>

            <div className="pt-4 flex flex-wrap gap-4 items-center">
              <a
                href="#fleet-listing"
                className="inline-flex items-center gap-2 bg-prime-500 hover:bg-prime-600 text-dark-900 font-black text-sm uppercase tracking-wider px-7 py-3.5 rounded-2xl shadow-lg shadow-prime-500/20 transition-all active:scale-95"
              >
                <span>Voir nos Bateaux & Tarifs</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="https://wa.me/34635016253?text=Bonjour,%20je%20souhaite%20louer%20un%20bateau%20à%20Benalmadena"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white font-bold text-sm px-6 py-3.5 rounded-2xl border border-white/20 transition-colors"
              >
                <span>Demande sur mesure WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Right image collage */}
          <div className="relative">
            <div className="rounded-3xl overflow-hidden border-2 border-white/15 shadow-2xl relative aspect-[4/3]">
              <img
                src="https://images.unsplash.com/photo-1569263979104-865ab7cd8d17?auto=format&fit=crop&w=1200&q=80"
                alt="Location Bateau Benalmadena Costa del Sol"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-dark-900/90 via-transparent to-transparent" />
              <div className="absolute bottom-6 left-6 right-6">
                <span className="bg-prime-500 text-dark-900 text-[11px] font-black uppercase px-2.5 py-1 rounded-md">
                  À partir de 190€ / jour
                </span>
                <h3 className="text-xl font-black text-white mt-2">
                  Jeanneau Cap Camarat & Zodiac Medline
                </h3>
                <p className="text-xs text-slate-300">
                  Départs quotidiens depuis Puerto Marina Benalmádena (Pantalán 4).
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
