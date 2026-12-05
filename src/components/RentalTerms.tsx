'use client';

import React from 'react';
import { Fuel, Gauge, ClipboardCheck } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { DAILY_KM_LIMIT, formatKmPrice } from '@/lib/terms';

/** Carburant, kilométrage et état des lieux : mêmes textes sur la fiche et la page Conditions. */
export default function RentalTerms({ extraKmPrice, days }: { extraKmPrice: number; days?: number }) {
  const { t, lang } = useI18n();
  const price = formatKmPrice(extraKmPrice, lang);
  const included = days ? DAILY_KM_LIMIT * days : undefined;

  const terms = [
    {
      icon: Fuel,
      title: t('Carburant : plein / plein', 'Combustible: lleno / lleno', 'Fuel: full to full'),
      text: t(
        'Le véhicule vous est remis avec le plein et doit être rendu avec le plein. Sinon, le carburant manquant vous est facturé.',
        'El vehículo se entrega con el depósito lleno y debe devolverse lleno. En caso contrario, se factura el combustible que falte.',
        'The vehicle is handed over with a full tank and must be returned full. Otherwise, the missing fuel is charged.'
      ),
    },
    {
      icon: Gauge,
      title: t(
        `Kilométrage : ${DAILY_KM_LIMIT} km par jour inclus`,
        `Kilometraje: ${DAILY_KM_LIMIT} km al día incluidos`,
        `Mileage: ${DAILY_KM_LIMIT} km per day included`
      ),
      text:
        t(
          `Au-delà, chaque kilomètre supplémentaire est facturé ${price}.`,
          `A partir de ahí, cada kilómetro adicional se factura a ${price}.`,
          `Beyond that, each additional kilometre is charged at ${price}.`
        ) +
        (included
          ? ' ' +
            t(
              `Votre location comprend ${included} km au total.`,
              `Tu alquiler incluye ${included} km en total.`,
              `Your rental includes ${included} km in total.`
            )
          : ''),
    },
    {
      icon: ClipboardCheck,
      title: t('État des lieux', 'Revisión del vehículo', 'Vehicle inspection'),
      text: t(
        'Avant la remise des clés, l’état du véhicule est relevé avec photos et soumis à votre approbation.',
        'Antes de entregar las llaves, se revisa el estado del vehículo con fotos y se somete a tu aprobación.',
        'Before the keys are handed over, the vehicle condition is recorded with photos and submitted for your approval.'
      ),
    },
  ];

  return (
    <ul className="space-y-4">
      {terms.map(({ icon: Icon, title, text }) => (
        <li key={title} className="flex items-start gap-3">
          <Icon className="w-5 h-5 shrink-0 text-prime-500" />
          <div>
            <p className="text-sm font-bold text-slate-900">{title}</p>
            <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{text}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
