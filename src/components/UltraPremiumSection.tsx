'use client';

import React from 'react';
import Image from 'next/image';
import { ArrowDown } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { Vehicle } from '@/types';

interface UltraPremiumSectionProps {
  vehicles: Vehicle[];
  /** Affiche la liste plus bas, présélectionnée sur la collection (et une marque). */
  onSelect: (brand: string | null) => void;
}

/** Bannière de la collection : marques disponibles dans la zone libre du visuel. */
export default function UltraPremiumSection({ vehicles, onSelect }: UltraPremiumSectionProps) {
  const { t } = useI18n();
  if (vehicles.length === 0) return null;

  const brands = Array.from(new Set(vehicles.map((v) => v.brand))).sort();

  return (
    <section id="ultra-premium" className="scroll-mt-20 bg-white pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="sr-only">Ultra Premium</h2>
        <div className="relative overflow-hidden rounded-3xl bg-[#ee6302]">
          <div className="relative aspect-[4/3] sm:aspect-[1672/941]">
            <Image
              src="/assets/ultra-premium/banner-ultra-premium.webp"
              alt="Ultra Premium - Lamborghini Huracán Costa Prime Cars"
              fill
              sizes="(max-width: 1280px) 100vw, 1216px"
              className="object-cover object-right"
            />
            {/* Mobile : fond l'image dans le panneau orange */}
            <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-b from-transparent to-[#ee6302] lg:hidden" />
          </div>

          {/* Mobile : sous l'image. Grand écran : dans la zone libre à gauche. */}
          <div className="px-6 py-7 lg:absolute lg:inset-y-0 lg:left-0 lg:w-[40%] lg:px-12 lg:py-0 flex flex-col justify-center text-white">
            <p className="mb-5 lg:mb-7 text-3xl lg:text-[2rem] xl:text-[2.6rem] font-black tracking-tight leading-none">
              COSTA<span className="text-slate-900">PRIME</span>CARS
            </p>
            <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-white/85">
              {t("Marques disponibles", "Marcas disponibles", "Available brands")}
            </p>
            <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1 lg:block">
              {brands.map((brand) => (
                <li key={brand}>
                  <button
                    type="button"
                    onClick={() => onSelect(brand)}
                    className="py-1 text-lg lg:text-2xl xl:text-3xl font-light tracking-tight border-b border-transparent hover:border-white transition-colors cursor-pointer"
                  >
                    {brand}
                  </button>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => onSelect(null)}
              className="mt-6 lg:mt-8 self-start flex items-center gap-3 rounded-full bg-white px-6 py-3.5 text-sm font-bold text-slate-900 shadow-lg hover:bg-slate-900 hover:text-white transition-colors cursor-pointer"
            >
              {t("Voir la sélection", "Ver la selección", "See the selection")}
              <ArrowDown className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
