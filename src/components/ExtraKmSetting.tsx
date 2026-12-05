'use client';

import React, { useEffect, useState } from 'react';
import { DAILY_KM_LIMIT } from '@/lib/terms';

/** Back-office : prix du kilomètre au-delà du forfait journalier. */
export default function ExtraKmSetting() {
  const [price, setPrice] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetch('/api/settings')
      .then((res) => res.json())
      .then((data) => data.success && setPrice(String(data.extraKmPrice)));
  }, []);

  const save = async () => {
    const res = await fetch('/api/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ extraKmPrice: price.trim() === '' ? null : Number(price) }),
    });
    setMessage(res.ok ? 'Enregistré' : 'Prix invalide : non enregistré');
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs flex flex-wrap items-center justify-between gap-4">
      <div>
        <h2 className="text-sm font-black text-slate-900">Kilomètre supplémentaire</h2>
        <p className="text-xs text-slate-500">
          Facturé au-delà des {DAILY_KM_LIMIT} km par jour inclus. Affiché dans les conditions de location.
        </p>
      </div>
      <div className="flex items-center gap-2">
        {message && <span className="text-xs font-bold text-slate-600">{message}</span>}
        <input
          type="number"
          min={0}
          step={0.01}
          aria-label="Prix du kilomètre supplémentaire en euros"
          value={price}
          onChange={(e) => {
            setPrice(e.target.value);
            setMessage('');
          }}
          className="w-24 bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm font-black"
        />
        <span className="text-xs font-bold text-slate-500">€ / km</span>
        <button
          type="button"
          onClick={save}
          className="px-4 py-2 rounded-xl bg-prime-500 hover:bg-prime-600 text-white text-xs font-black cursor-pointer"
        >
          Enregistrer
        </button>
      </div>
    </div>
  );
}
