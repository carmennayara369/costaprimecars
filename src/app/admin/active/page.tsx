'use client';

import React, { useState, useEffect } from 'react';
import { ChevronRight, Phone, MessageSquare } from 'lucide-react';
import { Booking } from '@/types';
import BookingModal from '@/components/BookingModal';

const day = (date: string) => date.split('-').reverse().join('/');

export default function ActiveBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [selected, setSelected] = useState<Booking | null>(null);

  useEffect(() => {
    fetch('/api/bookings')
      .then((res) => res.json())
      .then((data) => (data.success ? setBookings(data.bookings) : setError(true)))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  const today = new Date().toLocaleDateString('en-CA');
  // Mêmes réservations que le compteur « Réservations Actives » du tableau de bord
  const out = bookings
    .filter((b) => b.status === 'in_progress')
    .sort((a, b) => a.dropoffDate.localeCompare(b.dropoffDate));
  const upcoming = bookings
    .filter((b) => b.status === 'confirmed')
    .sort((a, b) => a.pickupDate.localeCompare(b.pickupDate));

  const note = (b: Booking): [string, string] => {
    const red = 'bg-rose-100 text-rose-800';
    const orange = 'bg-prime-100 text-prime-700';
    const grey = 'bg-slate-100 text-slate-600';
    if (b.status === 'in_progress') {
      if (b.dropoffDate < today) return ['Retour en retard', red];
      return b.dropoffDate === today ? ['Retour aujourd’hui', orange] : [`Retour le ${day(b.dropoffDate)}`, grey];
    }
    if (b.dropoffDate < today) return ['Dates dépassées', red];
    if (b.pickupDate <= today) return [b.pickupDate === today ? 'Départ aujourd’hui' : 'Clés non remises', orange];
    return [`Départ le ${day(b.pickupDate)}`, grey];
  };

  const section = (title: string, rows: Booking[], empty: string) => (
    <section className="space-y-3">
      <h2 className="text-lg font-black text-slate-900">
        {title} ({rows.length})
      </h2>
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden divide-y divide-slate-100">
        {rows.map((b) => {
          const [label, color] = note(b);
          const vehicleName = b.vehicle?.name || b.vehicleId;
          return (
            <div key={b.id} className="flex items-center gap-2 pr-3 hover:bg-slate-50">
              <button
                type="button"
                onClick={() => setSelected(b)}
                className="flex-1 min-w-0 grid grid-cols-[auto_1fr] md:grid-cols-[auto_1.4fr_1.2fr_1fr_auto_auto] items-center gap-x-4 gap-y-1 px-4 py-3 text-left text-xs text-slate-600"
              >
                {b.vehicle?.image ? (
                  <img src={b.vehicle.image} alt="" className="row-span-3 md:row-span-1 w-14 h-10 rounded-lg object-cover border" />
                ) : (
                  <span className="row-span-3 md:row-span-1 w-14 h-10 rounded-lg bg-slate-100" />
                )}
                <span className="min-w-0">
                  <strong className="block md:truncate text-sm text-slate-900">{vehicleName}</strong>
                  <span className="text-slate-400">{b.vehicle?.registrationNumber || b.bookingNumber}</span>
                </span>
                <span className="min-w-0">
                  <strong className="block md:truncate text-slate-800">{b.customerName}</strong>
                  <span className="hidden md:block">{b.customerPhone}</span>
                </span>
                <span className="hidden md:block">
                  {day(b.pickupDate)} → {day(b.dropoffDate)}
                </span>
                <span className={`col-start-2 md:col-start-auto justify-self-start px-2.5 py-1 rounded-full text-[10px] font-bold uppercase whitespace-nowrap ${color}`}>
                  {label}
                </span>
                <ChevronRight className="hidden md:block w-4 h-4 text-slate-400" />
              </button>
              <a
                href={`tel:${b.customerPhone}`}
                aria-label={`Appeler ${b.customerName}`}
                className="p-2 rounded-xl bg-slate-900 text-white"
              >
                <Phone className="w-4 h-4" />
              </a>
              <a
                href={`https://wa.me/${b.customerPhone.replace(/[^0-9]/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`WhatsApp ${b.customerName}`}
                className="p-2 rounded-xl bg-[#25D366]/15 text-[#25D366] hover:bg-[#25D366] hover:text-white"
              >
                <MessageSquare className="w-4 h-4" />
              </a>
            </div>
          );
        })}
        {rows.length === 0 && <p className="px-5 py-6 text-xs text-slate-400">{loading ? 'Chargement…' : empty}</p>}
      </div>
    </section>
  );

  return (
    <div className="space-y-6 max-w-7xl">
      <div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Réservations Actives</h1>
        <p className="text-sm text-slate-500 mt-1">
          Véhicules et bateaux sortis, puis réservations confirmées. Cliquez sur une ligne pour la gérer.
        </p>
      </div>

      {error ? (
        <p className="text-sm font-bold text-rose-700">Impossible de charger les réservations. Rechargez la page.</p>
      ) : (
        <>
          {section('Véhicules sortis', out, 'Aucun véhicule sorti en ce moment.')}
          {section('Confirmées, à venir', upcoming, 'Aucune réservation confirmée en attente de départ.')}
        </>
      )}

      {selected && (
        <BookingModal
          booking={selected}
          onClose={() => setSelected(null)}
          onUpdated={(id, changes) => {
            setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, ...changes } : b)));
            setSelected((prev) => (prev && prev.id === id ? { ...prev, ...changes } : prev));
          }}
        />
      )}
    </div>
  );
}
