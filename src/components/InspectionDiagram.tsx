'use client';

import React from 'react';
import { useI18n } from '@/lib/i18n';
import { INSPECTION_ZONES } from '@/lib/inspection';
import { InspectionZone } from '@/types';

const COLORS = {
  before: { fill: '#fde68a', stroke: '#d97706' }, // défaut déjà présent au départ
  none: { fill: '#f1f5f9', stroke: '#94a3b8' },
  ok: { fill: '#d1fae5', stroke: '#059669' },
  defect: { fill: '#fecdd3', stroke: '#e11d48' },
};

/** Numéro affiché sur chaque partie ayant un défaut, dans l'ordre de la liste. */
export function defectNumbers(zones: Record<string, InspectionZone>) {
  const ids = INSPECTION_ZONES.filter((z) => zones[z.id]?.state === 'defect').map((z) => z.id);
  return new Map(ids.map((id, i) => [id, i + 1]));
}

/** Véhicule vu de dessus, l'avant en haut. */
export default function InspectionDiagram({
  zones,
  selected,
  onSelect,
  previous,
}: {
  zones: Record<string, InspectionZone>;
  /** Au retour : l'état relevé au départ. */
  previous?: Record<string, InspectionZone>;
  selected?: string | null;
  onSelect?: (id: string) => void;
}) {
  const { t } = useI18n();
  const numbers = defectNumbers(zones);

  return (
    <svg viewBox="0 0 260 464" className="w-full max-w-xs mx-auto select-none" role="group">
      {INSPECTION_ZONES.map(({ id, label, rect: [x, y, width, height] }) => {
        const color =
          COLORS[zones[id]?.state !== 'defect' && previous?.[id]?.state === 'defect' ? 'before' : zones[id]?.state ?? 'none'];
        const name = t(...label);
        const wheel = id.endsWith('wheel');
        return (
          <g
            key={id}
            role={onSelect ? 'button' : undefined}
            tabIndex={onSelect ? 0 : undefined}
            aria-label={name}
            aria-pressed={onSelect ? selected === id : undefined}
            onClick={() => onSelect?.(id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelect?.(id);
              }
            }}
            className={onSelect ? 'cursor-pointer outline-none [&:focus-visible>rect]:stroke-[4px]' : undefined}
          >
            <title>{name}</title>
            <rect
              x={x}
              y={y}
              width={width}
              height={height}
              rx={wheel ? 8 : id.endsWith('bumper') ? 16 : 6}
              fill={color.fill}
              stroke={selected === id ? '#0f172a' : color.stroke}
              strokeWidth={selected === id ? 3.5 : 1.5}
              strokeDasharray={wheel && !zones[id] ? '4 3' : undefined}
            />
            {id === 'interior' && (
              <text x={x + width / 2} y={y + 18} textAnchor="middle" fontSize="11" fontWeight="700" fill="#334155">
                {name}
              </text>
            )}
            {numbers.has(id) && id !== 'interior' && (
              <>
                <circle cx={x + width / 2} cy={y + height / 2} r="11" fill="#e11d48" />
                <text x={x + width / 2} y={y + height / 2 + 4} textAnchor="middle" fontSize="12" fontWeight="800" fill="#fff">
                  {numbers.get(id)}
                </text>
              </>
            )}
          </g>
        );
      })}
    </svg>
  );
}
