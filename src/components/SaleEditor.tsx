'use client';

import React, { useState } from 'react';
import { Vehicle } from '@/types';

/** Back-office : mise en vente d'une voiture et son prix. */
export default function SaleEditor({
  vehicle,
  onSaved,
}: {
  vehicle: Vehicle;
  onSaved: (vehicle: Vehicle) => void;
}) {
  const [forSale, setForSale] = useState(Boolean(vehicle.forSale));
  const [price, setPrice] = useState(vehicle.salePrice?.toString() ?? '');
  const [year, setYear] = useState(vehicle.saleYear?.toString() ?? '');
  const [km, setKm] = useState(vehicle.saleMileageKm?.toString() ?? '');
  const [message, setMessage] = useState('');

  const changed =
    forSale !== Boolean(vehicle.forSale) ||
    price !== (vehicle.salePrice?.toString() ?? '') ||
    year !== (vehicle.saleYear?.toString() ?? '') ||
    km !== (vehicle.saleMileageKm?.toString() ?? '');

  const save = async () => {
    // null efface la valeur dans les données
    const toNumber = (value: string) => (value.trim() === '' ? null : Number(value));
    try {
      const res = await fetch(`/api/vehicles/${vehicle.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          forSale,
          salePrice: toNumber(price),
          saleYear: toNumber(year),
          saleMileageKm: toNumber(km),
        }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      onSaved(data.vehicle);
      setMessage('Enregistré');
    } catch {
      setMessage('Erreur : non enregistré');
    }
  };

  const field = (label: string, value: string, set: (v: string) => void, placeholder: string) => (
    <label className="block">
      <span className="text-[9px] font-bold text-slate-500 uppercase block mb-0.5">{label}</span>
      <input
        type="number"
        min={0}
        value={value}
        placeholder={placeholder}
        onChange={(e) => {
          set(e.target.value);
          setMessage('');
        }}
        className="w-full bg-white border border-slate-300 rounded-lg px-2 py-1.5 text-xs font-black"
      />
    </label>
  );

  return (
    <div className="bg-slate-50 rounded-2xl p-3 border border-slate-200/80 space-y-2">
      <label className="flex items-center gap-2 text-xs font-bold text-slate-800 cursor-pointer">
        <input
          type="checkbox"
          checked={forSale}
          onChange={(e) => {
            setForSale(e.target.checked);
            setMessage('');
          }}
          className="w-4 h-4 accent-prime-500"
        />
        Proposer à la vente
      </label>

      {forSale && (
        <div className="grid grid-cols-3 gap-1.5">
          {field('Prix €', price, setPrice, 'Sur demande')}
          {field('Année', year, setYear, '2022')}
          {field('Km', km, setKm, '45000')}
        </div>
      )}

      {changed && (
        <button
          type="button"
          onClick={save}
          className="w-full py-1.5 rounded-lg bg-prime-500 hover:bg-prime-600 text-white text-[11px] font-black cursor-pointer"
        >
          Enregistrer la vente
        </button>
      )}
      {message && <p className="text-[11px] font-bold text-slate-600">{message}</p>}
    </div>
  );
}
