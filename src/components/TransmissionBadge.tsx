'use client';

import React from 'react';
import { useI18n } from '@/lib/i18n';
import { Vehicle } from '@/types';

/** Petit symbole « A » (automatique) ou « M » (manuelle) posé sur la photo d'une voiture. */
export default function TransmissionBadge({
  vehicle,
  className = 'top-2 right-2',
}: {
  vehicle: Vehicle;
  className?: string;
}) {
  const { t } = useI18n();
  if (vehicle.type === 'boat' || !vehicle.transmission) return null;

  const auto = vehicle.transmission === 'automatic';
  const label = auto
    ? t('Boîte automatique', 'Cambio automático', 'Automatic gearbox')
    : t('Boîte manuelle', 'Cambio manual', 'Manual gearbox');

  return (
    <span
      role="img"
      aria-label={label}
      title={label}
      className={`absolute z-10 ${className} w-7 h-7 rounded-full flex items-center justify-center text-xs font-black shadow-sm border ${
        auto ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-900 border-slate-900'
      }`}
    >
      {auto ? 'A' : 'M'}
    </span>
  );
}
