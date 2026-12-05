'use client';

import React, { useState, useEffect } from 'react';
import { Booking, Customer } from '@/types';
import { Phone, Mail, Award, Search, MessageSquare, ChevronRight, X } from 'lucide-react';
import BookingModal, { STATUS_LABELS } from '@/components/BookingModal';

const whatsapp = (phone: string) => `https://wa.me/${phone.replace(/[^0-9]/g, '')}`;
const day = (date?: string) => (date ? date.split('-').reverse().join('/') : '—');

/** Pourquoi ce client est à suivre aujourd’hui ; null s’il ne l’est pas. */
function currentLabel(booking: Booking, today: string): string | null {
  if (booking.status === 'cancelled' || booking.status === 'completed') return null;
  const out = booking.status === 'in_progress';
  if (out && booking.dropoffDate < today) return 'Retour en retard';
  if (booking.dropoffDate === today) return 'Retour aujourd’hui';
  if (booking.pickupDate === today) return out ? 'Parti aujourd’hui' : 'Départ aujourd’hui';
  if (out) return 'Véhicule sorti';
  return booking.pickupDate < today && booking.dropoffDate > today ? 'Location en cours' : null;
}

export default function CustomersAdminPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [openCustomer, setOpenCustomer] = useState<Customer | null>(null);
  const [openBooking, setOpenBooking] = useState<Booking | null>(null);

  useEffect(() => {
    async function loadCustomers() {
      try {
        const [data, rentals] = await Promise.all(
          ['/api/customers', '/api/bookings'].map(async (url) => (await fetch(url)).json())
        );
        if (data.success) setCustomers(data.customers);
        if (rentals.success) setBookings(rentals.bookings);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadCustomers();
  }, []);

  const filtered = customers.filter((c) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      c.name.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.phone.toLowerCase().includes(q) ||
      c.country.toLowerCase().includes(q)
    );
  });

  const today = new Date().toLocaleDateString('en-CA');
  const rentalsOf = (c: Customer) =>
    bookings
      .filter((b) =>
        b.customerEmail && c.email
          ? b.customerEmail.toLowerCase() === c.email.toLowerCase()
          : !b.customerEmail && b.customerPhone.replace(/\D/g, '') === c.phone.replace(/\D/g, '')
      )
      .sort((a, b) => b.pickupDate.localeCompare(a.pickupDate));
  const currentOf = (c: Customer) => rentalsOf(c).filter((b) => currentLabel(b, today));
  const sorted = [...filtered].sort((a, b) => a.name.localeCompare(b.name, 'fr'));
  const active = sorted.filter((c) => currentOf(c).length > 0);
  const others = sorted.filter((c) => currentOf(c).length === 0);

  const renderCard = (c: Customer) => {
    const current = currentOf(c);
    return (
          <div
            key={c.id}
            className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between space-y-4"
          >
            <div>
              {current.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setOpenBooking(b)}
                  className={`w-full mb-3 text-left text-xs rounded-xl px-3 py-2 border ${
                    currentLabel(b, today) === 'Retour en retard'
                      ? 'bg-rose-50 border-rose-200 text-rose-800'
                      : 'bg-prime-50 border-prime-200 text-slate-700 hover:border-prime-500'
                  }`}
                >
                  <strong className="block">{currentLabel(b, today)}</strong>
                  {b.vehicle?.name || b.vehicleId} • {day(b.pickupDate)} → {day(b.dropoffDate)}
                </button>
              ))}
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-prime-100 text-prime-700 font-black rounded-2xl flex items-center justify-center text-lg">
                    {c.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">
                      <button type="button" onClick={() => setOpenCustomer(c)} className="hover:underline text-left">
                        {c.name}
                      </button>
                    </h3>
                    <span className="text-xs text-slate-400 font-medium">{c.country}</span>
                  </div>
                </div>

                {c.totalBookings > 1 && (
                  <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                    <Award className="w-3 h-3" /> Fidèle
                  </span>
                )}
              </div>

              <div className="mt-4 space-y-2 text-xs text-slate-600">
                {c.email && (
                  <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                  <a href={`mailto:${c.email}`} className="hover:underline truncate">
                    {c.email}
                  </a>
                </div>
                )}
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                  <a href={`tel:${c.phone}`} className="hover:underline font-bold text-slate-800">
                    {c.phone}
                  </a>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-center text-xs">
                <div className="bg-slate-50 p-2.5 rounded-xl">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">
                    Locations
                  </span>
                  <strong className="text-sm font-black text-slate-800">
                    {c.totalBookings}
                  </strong>
                </div>
                <div className="bg-slate-50 p-2.5 rounded-xl">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">
                    Total Dépensé
                  </span>
                  <strong className="text-sm font-black text-prime-600">
                    {c.totalSpent} €
                  </strong>
                </div>
              </div>
            </div>

            {/* Direct Contact Actions */}
            <div className="pt-2 flex gap-2">
              <a
                href={whatsapp(c.phone)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-2.5 bg-[#25D366]/15 hover:bg-[#25D366] text-[#25D366] hover:text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </a>
              <a
                href={`tel:${c.phone}`}
                className="flex-1 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Appeler</span>
              </a>
            </div>
            <button
              type="button"
              onClick={() => setOpenCustomer(c)}
              className="w-full py-2 text-xs font-bold text-slate-600 hover:text-prime-600"
            >
              Voir la fiche
            </button>
          </div>
    );
  };

  return (
    <div className="space-y-6 max-w-7xl">
      <div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">
          Répertoire Clients
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Historique et coordonnées de vos locataires de voitures et bateaux.
        </p>
      </div>

      {/* Search Input */}
      <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-sm flex items-center gap-3 max-w-md">
        <Search className="w-5 h-5 text-slate-400" />
        <input
          type="text"
          placeholder="Rechercher par nom, email, téléphone, pays..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-transparent text-xs font-semibold outline-none"
        />
      </div>

      {active.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-black text-slate-900">En location et clients du jour ({active.length})</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">{active.map(renderCard)}</div>
        </section>
      )}

      <section className="space-y-3">
        <h2 className="text-lg font-black text-slate-900">
          {active.length > 0 ? 'Autres clients' : 'Clients'} ({others.length})
        </h2>
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden divide-y divide-slate-100">
          {others.map((c) => (
            <div key={c.id} className="flex items-center gap-2 pr-3 hover:bg-slate-50">
              <button
                type="button"
                onClick={() => setOpenCustomer(c)}
                className="flex-1 min-w-0 grid grid-cols-[1fr_auto] md:grid-cols-[1.3fr_1fr_1.5fr_0.7fr_0.7fr_auto] items-center gap-x-4 gap-y-0.5 px-5 py-3 text-left text-xs text-slate-600"
              >
                <span className="min-w-0">
                  <strong className="block break-words md:truncate text-sm text-slate-900">{c.name}</strong>
                  <span className="text-slate-400">{c.country}</span>
                </span>
                <span className="font-bold text-slate-800 whitespace-nowrap">{c.phone}</span>
                <span className="hidden md:block truncate">{c.email}</span>
                <span className="hidden md:block">{c.totalBookings} location(s)</span>
                <span className="hidden md:block font-black text-prime-600">{c.totalSpent} €</span>
                <ChevronRight className="hidden md:block w-4 h-4 text-slate-400" />
              </button>
              <a
                href={whatsapp(c.phone)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`WhatsApp ${c.name}`}
                className="p-2 rounded-xl bg-[#25D366]/15 text-[#25D366] hover:bg-[#25D366] hover:text-white"
              >
                <MessageSquare className="w-4 h-4" />
              </a>
            </div>
          ))}
          {others.length === 0 && (
            <p className="px-5 py-6 text-xs text-slate-400">{loading ? 'Chargement…' : 'Aucun client à afficher.'}</p>
          )}
        </div>
      </section>

      {openCustomer && (
        <div className="fixed inset-0 !mt-0 z-40 bg-black/60 backdrop-blur-sm flex items-start sm:items-center justify-center p-4 overflow-y-auto">
          <div role="dialog" aria-label={openCustomer.name} className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl relative my-8">
            <button
              type="button"
              onClick={() => setOpenCustomer(null)}
              aria-label="Fermer"
              className="absolute top-6 right-6 p-2 rounded-full hover:bg-slate-100 text-slate-500"
            >
              <X className="w-5 h-5" />
            </button>
            <span className="text-[10px] font-mono text-slate-400">FICHE CLIENT</span>
            <h3 className="text-2xl font-black text-slate-900 pr-10">{openCustomer.name}</h3>
            <p className="text-xs text-slate-500">{openCustomer.country}</p>

            <div className="mt-4 p-4 bg-slate-50 rounded-2xl text-xs text-slate-700 space-y-1">
              <p>Téléphone : <a href={`tel:${openCustomer.phone}`} className="font-bold hover:underline">{openCustomer.phone}</a></p>
              {openCustomer.email && <p>E-mail : <a href={`mailto:${openCustomer.email}`} className="font-bold hover:underline break-all">{openCustomer.email}</a></p>}
              {openCustomer.licenseNumber && <p>Permis : <strong>{openCustomer.licenseNumber}</strong></p>}
              <p>{openCustomer.totalBookings} location(s) • {openCustomer.totalSpent} € au total</p>
            </div>

            <div className={`mt-3 grid ${openCustomer.email ? 'grid-cols-3' : 'grid-cols-2'} gap-2 text-xs font-bold text-center`}>
              <a href={whatsapp(openCustomer.phone)} target="_blank" rel="noopener noreferrer" className="py-2.5 rounded-xl bg-[#25D366]/15 text-[#25D366] hover:bg-[#25D366] hover:text-white flex items-center justify-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5" /> WhatsApp
              </a>
              <a href={`tel:${openCustomer.phone}`} className="py-2.5 rounded-xl bg-slate-900 text-white flex items-center justify-center gap-1.5">
                <Phone className="w-3.5 h-3.5" /> Appeler
              </a>
              {openCustomer.email && (
                <a href={`mailto:${openCustomer.email}`} className="py-2.5 rounded-xl bg-slate-100 text-slate-800 hover:bg-slate-200 flex items-center justify-center gap-1.5">
                  <Mail className="w-3.5 h-3.5" /> E-mail
                </a>
              )}
            </div>

            <h4 className="mt-6 mb-2 text-xs font-bold uppercase text-slate-700">Ses réservations</h4>
            <div className="space-y-2">
              {rentalsOf(openCustomer).map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setOpenBooking(b)}
                  className="w-full flex items-center justify-between gap-3 p-3 rounded-2xl border border-slate-200 hover:border-prime-500 text-left text-xs"
                >
                  <span>
                    <strong className="block text-slate-900">{b.vehicle?.name || b.vehicleId}</strong>
                    <span className="text-slate-500">{b.bookingNumber} • {day(b.pickupDate)} → {day(b.dropoffDate)}</span>
                  </span>
                  <span className="text-right">
                    <strong className="block text-slate-900">{b.totalPrice} €</strong>
                    <span className="text-slate-500">{STATUS_LABELS[b.status]}</span>
                  </span>
                </button>
              ))}
              {rentalsOf(openCustomer).length === 0 && <p className="text-xs text-slate-400">Aucune réservation enregistrée.</p>}
            </div>
          </div>
        </div>
      )}

      {openBooking && (
        <BookingModal
          booking={openBooking}
          onClose={() => setOpenBooking(null)}
          onUpdated={(id, changes) => {
            setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, ...changes } : b)));
            setOpenBooking((prev) => (prev && prev.id === id ? { ...prev, ...changes } : prev));
          }}
        />
      )}
    </div>
  );
}
