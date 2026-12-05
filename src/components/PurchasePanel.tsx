'use client';

import React from 'react';
import { Phone, MessageCircle } from 'lucide-react';
import TransmissionBadge from './TransmissionBadge';
import { useI18n } from '@/lib/i18n';
import { Vehicle } from '@/types';

const WHATSAPP = '34635016253';
const PHONE = '+34635016253';

/** Face « Achat » de la carte récapitulative : détails du véhicule et contact. */
export default function PurchasePanel({ vehicle }: { vehicle: Vehicle }) {
  const { t, d, lang } = useI18n();
  const locale = { fr: 'fr-FR', es: 'es-ES', en: 'en-GB' }[lang];
  const number = (value: number) => value.toLocaleString(locale);

  const fuel = {
    petrol: t('Essence', 'Gasolina', 'Petrol'),
    diesel: t('Diesel', 'Diésel', 'Diesel'),
    hybrid: t('Hybride', 'Híbrido', 'Hybrid'),
    electric: t('Électrique', 'Eléctrico', 'Electric'),
  };

  const details: [string, string | number | undefined][] = [
    [t('Marque', 'Marca', 'Make'), vehicle.brand],
    [t('Modèle', 'Modelo', 'Model'), d(vehicle.model)],
    [t('Année', 'Año', 'Year'), vehicle.saleYear],
    [t('Kilométrage', 'Kilometraje', 'Mileage'), vehicle.saleMileageKm != null ? `${number(vehicle.saleMileageKm)} km` : undefined],
    [
      t('Boîte', 'Cambio', 'Gearbox'),
      vehicle.transmission &&
        (vehicle.transmission === 'automatic'
          ? t('Automatique', 'Automático', 'Automatic')
          : t('Manuelle', 'Manual', 'Manual')),
    ],
    [t('Carburant', 'Combustible', 'Fuel'), vehicle.fuel && fuel[vehicle.fuel]],
    [t('Puissance', 'Potencia', 'Power'), vehicle.horsePower ? `${vehicle.horsePower} CV` : undefined],
    [t('Places', 'Plazas', 'Seats'), vehicle.seats],
    [t('Portes', 'Puertas', 'Doors'), vehicle.doors],
    [t('Couleur', 'Color', 'Colour'), vehicle.colorLabel ? d(vehicle.colorLabel) : undefined],
  ];

  const message = t(
    `Bonjour, je souhaite des informations pour acheter : ${vehicle.name}`,
    `Hola, quiero información para comprar: ${vehicle.name}`,
    `Hello, I would like information about buying: ${vehicle.name}`
  );

  return (
    <div className="space-y-5">
      <div className="relative">
        <TransmissionBadge vehicle={vehicle} />
        <img
          src={vehicle.image}
          alt={d(vehicle.name)}
          className={`w-full h-44 rounded-2xl ${
            vehicle.image.startsWith('/assets/fleet/')
              ? 'object-contain bg-white border border-slate-100 p-2'
              : 'object-cover'
          }`}
        />
      </div>

      <div>
        <span className="text-[11px] font-bold text-prime-600 uppercase tracking-wider">
          {t('Véhicule à vendre', 'Vehículo en venta', 'Vehicle for sale')}
        </span>
        <h3 className="text-xl font-black text-slate-900">{d(vehicle.name)}</h3>
        <p className="mt-2 text-3xl font-black text-dark-900">
          {vehicle.salePrice
            ? `${number(vehicle.salePrice)} €`
            : t('Prix sur demande', 'Precio a consultar', 'Price on request')}
        </p>
      </div>

      <dl className="divide-y divide-slate-100 border-y border-slate-100 text-xs">
        {details
          .filter(([, value]) => value !== undefined && value !== null && value !== '')
          .map(([label, value]) => (
            <div key={label} className="flex justify-between gap-3 py-2">
              <dt className="text-slate-400">{label}</dt>
              <dd className="font-bold text-slate-800 text-right">{value}</dd>
            </div>
          ))}
      </dl>

      <div className="space-y-2">
        <a
          href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-prime-500 to-prime-600 text-white font-extrabold text-sm py-3.5"
        >
          <MessageCircle className="w-4 h-4" />
          {t('Nous contacter sur WhatsApp', 'Contactar por WhatsApp', 'Contact us on WhatsApp')}
        </a>
        <a
          href={`tel:${PHONE}`}
          className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 text-slate-800 font-bold text-sm py-3 hover:border-slate-400"
        >
          <Phone className="w-4 h-4" />
          +34 635 01 62 53
        </a>
      </div>
    </div>
  );
}
