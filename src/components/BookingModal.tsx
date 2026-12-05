'use client';

import React from 'react';
import Link from 'next/link';
import { Booking } from '@/types';
import { ClipboardList, X, Car } from 'lucide-react';

export const STATUS_LABELS: Record<Booking['status'], string> = {
  pending: 'En attente',
  confirmed: 'Confirmée',
  in_progress: 'En cours',
  completed: 'Terminée',
  cancelled: 'Annulée',
};

/** Fiche d'une réservation avec les actions du gérant (liste des réservations et calendrier). */
export default function BookingModal({
  booking,
  onClose,
  onUpdated,
}: {
  booking: Booking;
  onClose: () => void;
  onUpdated: (id: string, changes: Partial<Booking>) => void;
}) {
  const handleUpdateStatus = async (
    id: string,
    newStatus: Booking['status'],
    newPaymentStatus?: Booking['paymentStatus']
  ) => {
    const payload: Partial<Booking> = { status: newStatus };
    if (newPaymentStatus) payload.paymentStatus = newPaymentStatus;
    try {
      const res = await fetch(`/api/bookings/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      onUpdated(id, payload);
    } catch {
      alert('Erreur mise à jour réservation');
    }
  };

  return (
    <div className="fixed inset-0 !mt-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl relative my-8">
        <button
          onClick={onClose}
          className="absolute top-6 right-6 p-2 rounded-full hover:bg-slate-100 text-slate-500"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-prime-100 text-prime-600 rounded-2xl">
            <ClipboardList className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-mono text-slate-400">DOSSIER RÉSERVATION</span>
            <h3 className="text-2xl font-black text-slate-900">
              {booking.bookingNumber}
            </h3>
            <span className="text-xs font-bold text-slate-500">Statut : {STATUS_LABELS[booking.status]}</span>
          </div>
        </div>

        {/* Content Details */}
        <div className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <div>
              <span className="text-slate-400 font-semibold block">Client :</span>
              <p className="font-bold text-slate-900 text-sm">{booking.customerName}</p>
              <p className="text-slate-600">{booking.customerPhone}</p>
              <p className="text-slate-600">{booking.customerEmail}</p>
              <p className="text-slate-500">Pays : {booking.customerCountry}</p>
            </div>
            <div>
              <span className="text-slate-400 font-semibold block">Véhicule réservé :</span>
              <p className="font-bold text-slate-900 text-sm">
                {booking.vehicle?.name || booking.vehicleId}
              </p>
              <p className="text-slate-600">Durée : {booking.totalDays} jours</p>
              <p className="text-slate-600 font-bold text-prime-600">
                Montant Total : {booking.totalPrice} €
              </p>
              {booking.flightNumber && (
                <p className="text-blue-600 font-bold mt-1">
                  ✈️ Vol Málaga : {booking.flightNumber}
                </p>
              )}
            </div>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
            <span className="text-slate-400 font-semibold block">Lieux de livraison :</span>
            <p>
              <strong className="text-slate-700">Départ :</strong> {booking.pickupLocation} (le {booking.pickupDate})
            </p>
            <p>
              <strong className="text-slate-700">Retour :</strong> {booking.dropoffLocation} (le {booking.dropoffDate})
            </p>
          </div>

          {booking.notes && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-800">
              <strong>Notes / Instructions client :</strong> {booking.notes}
            </div>
          )}

          {booking.vehicleType !== 'boat' &&
            (
              [
                ['departure', 'État des lieux avant remise des clés', booking.inspection],
                ['return', 'État des lieux de retour et clôture', booking.returnInspection],
              ] as const
            ).map(([phase, label, report]) => (
              <Link
                key={phase}
                href={`/admin/bookings/${booking.id}/inspection?phase=${phase}`}
                className="flex items-center justify-between gap-3 p-4 rounded-2xl border-2 border-prime-200 bg-prime-50/50 hover:border-prime-500"
              >
                <span className="flex items-center gap-2 font-bold text-slate-900 text-sm">
                  <Car className="w-5 h-5 text-prime-600" />
                  {label}
                </span>
                <span className="font-bold text-slate-600">
                  {report?.approval ? '✅ Approuvé par le client' : report ? '⏳ En attente d’approbation' : 'À faire'}
                </span>
              </Link>
            ))}

          {/* Actions Gérant */}
          <div className="pt-4 border-t border-slate-200 space-y-3">
            <span className="text-xs font-bold uppercase text-slate-700 block">
              Actions Gérant (Mise à jour d'état) :
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                onClick={() => handleUpdateStatus(booking.id, 'confirmed')}
                className="py-2.5 px-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-bold"
              >
                Confirmer
              </button>
              <button
                onClick={() => {
                  if (
                    booking.vehicleType !== 'boat' &&
                    !booking.inspection?.approval &&
                    !confirm('L’état des lieux n’est pas approuvé par le client. Remettre les clés quand même ?')
                  ) return;
                  handleUpdateStatus(booking.id, 'in_progress');
                }}
                className="py-2.5 px-3 bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-bold"
              >
                Clés Remises
              </button>
              <button
                onClick={() => {
                  if (
                    booking.vehicleType !== 'boat' &&
                    !booking.returnInspection?.approval &&
                    !confirm('L’état des lieux de retour n’est pas approuvé par le client. Clôturer quand même ?')
                  ) return;
                  handleUpdateStatus(booking.id, 'completed', 'fully_paid');
                }}
                className="py-2.5 px-3 bg-slate-800 hover:bg-slate-900 text-white rounded-xl font-bold"
              >
                Clôturer & Payé
              </button>
              <button
                onClick={() => handleUpdateStatus(booking.id, 'cancelled')}
                className="py-2.5 px-3 bg-rose-100 hover:bg-rose-200 text-rose-700 rounded-xl font-bold"
              >
                Annuler
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
