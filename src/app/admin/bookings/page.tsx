'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Booking } from '@/types';
import BookingModal from '@/components/BookingModal';
import {
  ClipboardList,
  Search,
  Filter,
  CheckCircle,
  XCircle,
  Clock,
  CreditCard,
  Phone,
  Mail,
  Plane,
  Eye,
  PlusCircle,
} from 'lucide-react';

export default function BookingsAdminPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);

  const fetchBookings = async () => {
    try {
      const res = await fetch('/api/bookings');
      const data = await res.json();
      if (data.success) {
        setBookings(data.bookings);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const applyUpdate = (id: string, changes: Partial<Booking>) => {
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, ...changes } : b)));
    setSelectedBooking((prev) => (prev && prev.id === id ? { ...prev, ...changes } : prev));
  };

  const filtered = bookings.filter((b) => {
    if (statusFilter !== 'all' && b.status !== statusFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        b.bookingNumber.toLowerCase().includes(q) ||
        b.customerName.toLowerCase().includes(q) ||
        b.customerEmail.toLowerCase().includes(q) ||
        b.customerPhone.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6 max-w-7xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">
          Gestion des Réservations
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Suivez, confirmez ou modifiez les dossiers de location en temps réel.
        </p>
        </div>
        <Link
          href="/admin/new"
          className="flex items-center gap-1.5 bg-gradient-to-r from-prime-500 to-prime-600 text-white font-black px-5 py-3 rounded-xl text-xs uppercase tracking-wider shadow-md shadow-prime-600/30 hover:brightness-105 whitespace-nowrap"
        >
          <PlusCircle className="w-4 h-4" /> Créer une réservation
        </Link>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-center gap-4">
        {/* Search Input */}
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Rechercher par n° dossier, nom, email, tél..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-10 pr-4 py-2.5 text-xs font-semibold outline-none focus:ring-2 focus:ring-prime-500 focus:bg-white"
          />
        </div>

        {/* Status Tabs */}
        <div className="flex flex-wrap gap-1.5 w-full md:w-auto">
          {['all', 'pending', 'confirmed', 'in_progress', 'completed', 'cancelled'].map(
            (st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold uppercase transition-all ${
                  statusFilter === st
                    ? 'bg-dark-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {st === 'all'
                  ? 'Toutes'
                  : st === 'pending'
                  ? 'En attente'
                  : st === 'confirmed'
                  ? 'Confirmées'
                  : st === 'in_progress'
                  ? 'En cours'
                  : st === 'completed'
                  ? 'Terminées'
                  : 'Annulées'}
              </button>
            )
          )}
        </div>
      </div>

      {/* Bookings Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
              <tr>
                <th className="py-4 px-6">Dossier</th>
                <th className="py-4 px-6">Client</th>
                <th className="py-4 px-6">Véhicule</th>
                <th className="py-4 px-6">Dates & Lieux</th>
                <th className="py-4 px-6">Total TTC</th>
                <th className="py-4 px-6">Paiement</th>
                <th className="py-4 px-6">Statut</th>
                <th className="py-4 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((b) => (
                <tr key={b.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-4 px-6 font-mono font-bold text-slate-900">
                    {b.bookingNumber}
                    <span className="block text-[10px] text-slate-400 font-normal">
                      {new Date(b.createdAt).toLocaleDateString('fr-FR')}
                    </span>
                  </td>

                  <td className="py-4 px-6">
                    <p className="font-bold text-slate-900">{b.customerName}</p>
                    <p className="text-slate-500 text-[11px]">{b.customerPhone}</p>
                    <p className="text-slate-400 text-[10px]">{b.customerEmail}</p>
                  </td>

                  <td className="py-4 px-6">
                    <span className="font-semibold text-slate-900">
                      {b.vehicle?.name || b.vehicleId}
                    </span>
                    <span className="block text-[10px] text-slate-400 capitalize">
                      {b.vehicleType}
                    </span>
                  </td>

                  <td className="py-4 px-6 space-y-0.5">
                    <p className="font-semibold text-slate-800">
                      Du {b.pickupDate} au {b.dropoffDate}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate max-w-xs">
                      📍 {b.pickupLocation}
                    </p>
                    {b.flightNumber && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">
                        <Plane className="w-2.5 h-2.5" /> Vol {b.flightNumber}
                      </span>
                    )}
                  </td>

                  <td className="py-4 px-6 font-black text-slate-900 text-sm">
                    {b.totalPrice} €
                  </td>

                  <td className="py-4 px-6">
                    <span
                      className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                        b.paymentStatus === 'fully_paid'
                          ? 'bg-emerald-100 text-emerald-800'
                          : b.paymentStatus === 'deposit_paid'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {b.paymentStatus === 'fully_paid'
                        ? 'Payé en ligne'
                        : b.paymentStatus === 'deposit_paid'
                        ? 'Acompte payé'
                        : 'À régler'}
                    </span>
                  </td>

                  <td className="py-4 px-6">
                    <span
                      className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                        b.status === 'confirmed'
                          ? 'bg-emerald-100 text-emerald-800'
                          : b.status === 'in_progress'
                          ? 'bg-blue-100 text-blue-800'
                          : b.status === 'completed'
                          ? 'bg-slate-100 text-slate-700'
                          : b.status === 'pending'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {b.status}
                    </span>
                  </td>

                  <td className="py-4 px-6 text-right">
                    <button
                      onClick={() => setSelectedBooking(b)}
                      className="bg-slate-100 hover:bg-prime-500 hover:text-dark-900 text-slate-800 font-bold px-3 py-1.5 rounded-xl transition-all"
                    >
                      Détails
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedBooking && (
        <BookingModal booking={selectedBooking} onClose={() => setSelectedBooking(null)} onUpdated={applyUpdate} />
      )}
    </div>
  );
}
