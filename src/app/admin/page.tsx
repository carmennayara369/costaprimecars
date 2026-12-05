'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Booking, Vehicle } from '@/types';
import {
  TrendingUp,
  Calendar,
  Car,
  Anchor,
  CheckCircle,
  Clock,
  ArrowRight,
  Plane,
  AlertTriangle,
  PlusCircle,
} from 'lucide-react';

export default function AdminDashboardPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [bRes, vRes] = await Promise.all([
          fetch('/api/bookings'),
          fetch('/api/vehicles'),
        ]);
        const bData = await bRes.json();
        const vData = await vRes.json();

        if (bData.success) setBookings(bData.bookings);
        if (vData.success) setVehicles(vData.vehicles);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-prime-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Calculs KPI
  const totalRevenue = bookings
    .filter((b) => b.status !== 'cancelled')
    .reduce((sum, b) => sum + b.totalPrice, 0);

  const activeBookingsCount = bookings.filter(
    (b) => b.status === 'confirmed' || b.status === 'in_progress'
  ).length;

  const pendingBookingsCount = bookings.filter((b) => b.status === 'pending').length;

  const carsCount = vehicles.filter((v) => v.type === 'car').length;
  const vansCount = vehicles.filter((v) => v.type === 'van').length;
  const boatsCount = vehicles.filter((v) => v.type === 'boat').length;

  return (
    <div className="space-y-8 max-w-7xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Tableau de Bord</h1>
          <p className="text-sm text-slate-500 mt-1">
            Gestion en temps réel de votre activité Costa Prime Cars (Voitures, Utilitaires, Bateaux).
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/new"
            className="flex items-center gap-1.5 bg-gradient-to-r from-prime-500 to-prime-600 text-white font-black px-5 py-2.5 rounded-xl text-xs uppercase tracking-wider shadow-md shadow-prime-600/30 hover:brightness-105"
          >
            <PlusCircle className="w-4 h-4" /> Créer une réservation
          </Link>
          <Link
            href="/admin/fleet"
            className="bg-white border border-slate-200 hover:border-prime-500 text-slate-800 font-bold px-4 py-2.5 rounded-xl text-xs uppercase tracking-wider shadow-sm transition-all"
          >
            + Ajouter un Véhicule / Bateau
          </Link>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Chiffre d'Affaires */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Chiffre d’Affaires</span>
            <div className="p-2.5 bg-emerald-100 text-emerald-600 rounded-xl">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-black text-slate-900">{totalRevenue.toLocaleString()} €</span>
            <p className="text-xs text-emerald-600 font-semibold mt-1">Sur les réservations actives</p>
          </div>
        </div>

        {/* Réservations Actives */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Réservations Actives</span>
            <div className="p-2.5 bg-blue-100 text-blue-600 rounded-xl">
              <Calendar className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-end justify-between gap-3">
            <div>
            <span className="text-3xl font-black text-slate-900">{activeBookingsCount}</span>
            <p className="text-xs text-slate-500 mt-1">
              {pendingBookingsCount > 0 ? (
                <strong className="text-amber-600 font-bold">{pendingBookingsCount} en attente</strong>
              ) : (
                'Toutes confirmées'
              )}
            </p>
            </div>
            <Link
              href="/admin/active"
              className="flex items-center gap-1 bg-prime-500 hover:bg-prime-600 text-dark-900 font-bold px-4 py-2 rounded-xl text-xs uppercase"
            >
              Voir <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Flotte Automobile */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Parc Autos & Vans</span>
            <div className="p-2.5 bg-prime-100 text-prime-600 rounded-xl">
              <Car className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-black text-slate-900">{carsCount + vansCount}</span>
            <p className="text-xs text-slate-500 mt-1">
              {carsCount} Voitures / SUV • {vansCount} Utilitaires
            </p>
          </div>
        </div>

        {/* Flotte Bateaux */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Flotte Bateaux</span>
            <div className="p-2.5 bg-cyan-100 text-cyan-600 rounded-xl">
              <Anchor className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-black text-cyan-700">{boatsCount}</span>
            <p className="text-xs text-slate-500 mt-1">Puerto Marina Benalmádena & Marbella</p>
          </div>
        </div>
      </div>

      {/* Airport Deliveries / Pickups Banner */}
      <div className="bg-dark-900 text-white p-6 rounded-3xl border border-slate-800 flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-prime-500 text-dark-900 rounded-2xl">
            <Plane className="w-7 h-7" />
          </div>
          <div>
            <h3 className="font-bold text-lg text-white">Livraisons Aéroport de Málaga (AGP)</h3>
            <p className="text-xs text-slate-300">
              Vérifiez les numéros de vol des clients arrivant au Terminal 2 et 3 pour un accueil immédiat.
            </p>
          </div>
        </div>
        <Link
          href="/admin/calendar"
          className="bg-white/10 hover:bg-white/20 text-white text-xs font-bold uppercase px-4 py-3 rounded-xl transition-colors whitespace-nowrap"
        >
          Voir le Planning Départs
        </Link>
      </div>

      {/* Dernières Réservations Table */}
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
          <div>
            <h3 className="text-lg font-black text-slate-900">Dernières Réservations</h3>
            <p className="text-xs text-slate-500">Suivi des demandes clients en ligne</p>
          </div>
          <Link
            href="/admin/bookings"
            className="text-xs font-bold text-prime-600 hover:text-prime-700 flex items-center gap-1"
          >
            <span>Voir toutes</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-100">
              <tr>
                <th className="py-3 px-6">Dossier</th>
                <th className="py-3 px-6">Client</th>
                <th className="py-3 px-6">Véhicule / Bateau</th>
                <th className="py-3 px-6">Prise en charge</th>
                <th className="py-3 px-6">Dates</th>
                <th className="py-3 px-6">Montant</th>
                <th className="py-3 px-6">Statut</th>
                <th className="py-3 px-6 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bookings.slice(0, 5).map((b) => (
                <tr key={b.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-4 px-6 font-mono font-bold text-slate-800">{b.bookingNumber}</td>
                  <td className="py-4 px-6">
                    <p className="font-bold text-slate-900">{b.customerName}</p>
                    <p className="text-[11px] text-slate-500">{b.customerPhone}</p>
                  </td>
                  <td className="py-4 px-6">
                    <span className="font-semibold text-slate-800">
                      {b.vehicle?.name || b.vehicleId}
                    </span>
                    <span className="block text-[10px] text-slate-400 capitalize">{b.vehicleType}</span>
                  </td>
                  <td className="py-4 px-6 text-slate-600 max-w-xs truncate">{b.pickupLocation}</td>
                  <td className="py-4 px-6 font-medium text-slate-700">
                    {b.pickupDate} → {b.dropoffDate}
                  </td>
                  <td className="py-4 px-6 font-bold text-slate-900">{b.totalPrice} €</td>
                  <td className="py-4 px-6">
                    <span
                      className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                        b.status === 'confirmed'
                          ? 'bg-emerald-100 text-emerald-800'
                          : b.status === 'pending'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {b.status}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right">
                    <Link
                      href={`/admin/bookings`}
                      className="text-xs font-bold text-prime-600 hover:underline"
                    >
                      Gérer
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
