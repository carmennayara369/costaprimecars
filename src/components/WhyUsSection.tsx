'use client';

import { useCategories } from '@/lib/categories';
import { useI18n } from '@/lib/i18n';
import React from 'react';
import Image from 'next/image';
import { Plane, ShieldCheck, Clock, KeyRound, Sparkles, Award } from 'lucide-react';

export default function WhyUsSection() {
  const categories = useCategories();
  const { t } = useI18n();
  const points = [
    {
      icon: Plane,
      title: t("Livraison VIP à l’aéroport de Malaga", "Entrega VIP Aeropuerto de Málaga", "VIP Malaga Airport delivery"),
    },
    {
      icon: ShieldCheck,
      title: t("Assurance complète et transparente", "Seguro Completo & Transparente", "Complete, transparent insurance"),
    },
    {
      icon: Clock,
      title: t("Assistance 24/7", "Atención & Soporte 24/7", "24/7 support"),
    },
    {
      icon: KeyRound,
      title: t("Flotte récente et contrôlée", "Flota Nueva & Revisada", "New, serviced fleet"),
    },
    {
      icon: Award,
      title: t("Paiement en ligne sécurisé avec remise", "Pago Online Seguro con Descuento", "Secure online payment discount"),
    },
    {
      icon: Sparkles,
      title: categories.van
        ? t("Voitures, utilitaires et bateaux", "Coches, furgonetas y barcos", "Cars, vans and boats")
        : t("Voitures et bateaux", "Coches y barcos", "Cars and boats"),
    },
  ];

  return (
    <section id="why-us" className="scroll-mt-20 bg-white py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-[#e44500] text-white">
          <div className="relative aspect-[4/3] sm:aspect-[1672/941]">
            <Image
              src="/assets/banner-why-us.webp"
              alt="Costa Prime Cars"
              fill
              sizes="(max-width: 1280px) 100vw, 1216px"
              className="object-cover object-right"
            />
            <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-b from-transparent to-[#e44500] lg:hidden" />
          </div>

          {/* Mobile : sous l'image. Grand écran : dans la zone libre à gauche. */}
          <div className="px-6 py-7 lg:absolute lg:inset-y-0 lg:left-0 lg:w-[44%] lg:px-12 lg:py-6 flex flex-col justify-center">
            <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-white/80">
              {t("Nos avantages", "Nuestras ventajas", "Our benefits")}
            </p>
            <h2 className="mt-3 text-[1.65rem] sm:text-3xl xl:text-5xl font-black tracking-tight leading-[1.05]">
              {t("Pourquoi nous choisir\u00a0?", "¿Por qué elegirnos?", "Why choose us?")}
            </h2>
            <ul className="mt-5 xl:mt-8 divide-y divide-white/25 border-y border-white/25">
              {points.map((pt) => (
                <li key={pt.title} className="flex items-center gap-4 py-2.5 xl:py-3.5">
                  <pt.icon className="w-5 h-5 shrink-0" strokeWidth={1.5} />
                  <span className="text-sm xl:text-base font-semibold">{pt.title}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
