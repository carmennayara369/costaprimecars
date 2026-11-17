'use client';

import React from 'react';
import { Plane, ShieldCheck, Clock, KeyRound, Sparkles, CheckCircle2, Award } from 'lucide-react';

export default function WhyUsSection() {
  const points = [
    {
      icon: <Plane className="w-8 h-8 text-prime-500" />,
      title: 'Livraison VIP Aéroport de Málaga',
      desc: 'Votre véhicule vous attend dès votre sortie du terminal 2 ou 3. Pas de file d’attente au comptoir, pas de navette bondée.',
    },
    {
      icon: <ShieldCheck className="w-8 h-8 text-emerald-500" />,
      title: 'Assurance Complète & Transparente',
      desc: 'Formules claires avec ou sans franchise, couverture vol, bris de glace, pneus et dommages. Zéro coût caché.',
    },
    {
      icon: <Clock className="w-8 h-8 text-amber-500" />,
      title: 'Support & Assistance 24/7',
      desc: 'Une équipe francophone, anglophone et hispanophone disponible jour et nuit en cas d’imprévu sur toute la Costa del Sol.',
    },
    {
      icon: <KeyRound className="w-8 h-8 text-blue-500" />,
      title: 'Flotte Récente & Révisée',
      desc: 'Des véhicules récents, nettoyés avec soin, climatisés et dotés des dernières technologies de sécurité et de confort.',
    },
    {
      icon: <Award className="w-8 h-8 text-purple-500" />,
      title: 'Paiement Sécurisé en Ligne',
      desc: 'Paiement direct par carte bancaire avec reçu immédiat ou choix de paiement d’un acompte avec solde à l’arrivée.',
    },
    {
      icon: <Sparkles className="w-8 h-8 text-rose-500" />,
      title: 'Location Bateaux & Utilitaires',
      desc: 'Une offre unique combinant voitures de tourisme, grands utilitaires pour déménagement ou golf, et bateaux de plaisance.',
    },
  ];

  return (
    <section id="why-us" className="py-20 bg-white border-t border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-black uppercase tracking-widest text-prime-600 bg-prime-50 px-3.5 py-1.5 rounded-full">
            La Différence Costa Prime Cars
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-dark-900 tracking-tight mt-3">
            Pourquoi Choisir Costa Prime Cars plutôt qu’une Agence Classique ?
          </h2>
          <p className="mt-3 text-slate-600 text-base">
            Inspiré des meilleurs standards de qualité en Andalousie, nous privilégions la rapidité, l’honnêteté tarifaire et un service sur mesure.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {points.map((pt, idx) => (
            <div
              key={idx}
              className="p-8 rounded-3xl bg-slate-50 border border-slate-200/80 hover:border-prime-400 hover:bg-white hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="p-3.5 bg-white rounded-2xl w-fit shadow-sm border border-slate-200/60 mb-5">
                  {pt.icon}
                </div>
                <h3 className="text-lg font-bold text-dark-900 mb-2">{pt.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{pt.desc}</p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-200/60 flex items-center gap-1.5 text-xs font-bold text-emerald-600">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Garanti par Costa Prime Cars</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
