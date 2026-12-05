'use client';

import React from 'react';
import Header from './Header';
import Footer from './Footer';
import RentalTerms from './RentalTerms';
import { useI18n } from '@/lib/i18n';
import { INSURANCE_TERMS, LEGAL_UPDATED, LegalSection, RENTAL_TERMS } from '@/lib/legal';
import { formatKmPrice } from '@/lib/terms';

export default function ConditionsContent({ extraKmPrice }: { extraKmPrice: number }) {
  const { t, lang } = useI18n();
  const price = formatKmPrice(extraKmPrice, lang);
  const card = 'bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8';
  const parts: [string, string, LegalSection[]][] = [
    ['location', t('Conditions générales de location et de vente', 'Condiciones generales de alquiler y venta', 'General rental and sales terms'), RENTAL_TERMS],
    ['assurance', t('Conditions d’assurance', 'Condiciones del seguro', 'Insurance terms'), INSURANCE_TERMS],
  ];

  return (
    <div className="min-h-screen flex flex-col justify-between bg-slate-50">
      <Header />
      <main className="max-w-3xl mx-auto w-full px-4 py-12 space-y-8">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-slate-900">
            {t('Conditions de location', 'Condiciones de alquiler', 'Rental terms')}
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            {t('Mise à jour', 'Actualizado', 'Updated')} : {new Date(LEGAL_UPDATED).toLocaleDateString({ fr: 'fr-FR', es: 'es-ES', en: 'en-GB' }[lang])}
          </p>
          <nav className="mt-4 flex flex-wrap gap-2">
            {parts.map(([id, title]) => (
              <a key={id} href={`#${id}`} className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:border-prime-500">
                {title}
              </a>
            ))}
          </nav>
        </div>

        <div className={card}>
          <RentalTerms extraKmPrice={extraKmPrice} />
        </div>

        {parts.map(([id, title, sections]) => (
          <section key={id} id={id} className={`${card} scroll-mt-24`}>
            <h2 className="text-xl font-black text-slate-900">{title}</h2>
            {sections.map((section, index) => (
              <div key={section.id} className="mt-6">
                <h3 className="text-sm font-black text-slate-900">
                  {index + 1}. {t(...section.title)}
                </h3>
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph[0]} className="mt-2 text-sm leading-relaxed text-slate-600">
                    {t(...paragraph).replace('{kmPrice}', price)}
                  </p>
                ))}
              </div>
            ))}
          </section>
        ))}
      </main>
      <Footer />
    </div>
  );
}
