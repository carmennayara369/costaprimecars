'use client';

import React, { useState, useEffect } from 'react';
import { Booking, Vehicle } from '@/types';
import BookingModal from '@/components/BookingModal';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Car, Anchor, Truck, MapPin, User, CheckCircle2, Sparkles } from 'lucide-react';

interface TimelineItem {
  vehicle: Vehicle;
  bookings: {
    id: string;
    bookingNumber: string;
    customerName: string;
    customerPhone: string;
    startDate: string;
    endDate: string;
    pickupLocation: string;
    status: string;
    totalPrice: number;
  }[];
}

export default function AdminCalendarPage() {
  const [timeline, setTimeline] = useState<TimelineItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState<'all' | 'ultra_premium' | 'car' | 'van' | 'boat'>('all');

  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);

  const openBooking = async (id: string) => {
    try {
      const res = await fetch(`/api/bookings/${id}`);
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      setSelectedBooking(data.booking);
    } catch {
      alert('Impossible d’ouvrir la réservation');
    }
  };

  // Générer les 14 prochains jours pour la vue planning
  const [baseDate, setBaseDate] = useState(() => new Date(new Date().toLocaleDateString('en-CA'))); // aujourd’hui, à l’heure locale

  const daysToShow = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(baseDate);
    d.setDate(baseDate.getDate() + i);
    return d.toISOString().split('T')[0];
  });

  const fetchTimeline = async () => {
    try {
      // Ultra Premium est une catégorie de voitures, séparée comme dans la flotte
      const type = filterType === 'ultra_premium' ? 'car' : filterType;
      const res = await fetch(`/api/calendar?type=${type}`);
      const data = await res.json();
      if (data.success) {
        const isPremium = ({ vehicle }: TimelineItem) => vehicle.category === 'ultra_premium';
        setTimeline(
          filterType === 'ultra_premium'
            ? data.timeline.filter(isPremium)
            : filterType === 'car'
            ? data.timeline.filter((item: TimelineItem) => !isPremium(item))
            : data.timeline
        );
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTimeline();
  }, [filterType]);

  const shiftDays = (days: number) => {
    const next = new Date(baseDate);
    next.setDate(baseDate.getDate() + days);
    setBaseDate(next);
  };

  const isDayBooked = (bookings: TimelineItem['bookings'], dateStr: string) => {
    const target = new Date(dateStr).getTime();
    return bookings.find((b) => {
      const start = new Date(b.startDate).getTime();
      const end = new Date(b.endDate).getTime();
      return target >= start && target <= end;
    });
  };

  return (
    <div className="space-y-6 max-w-7xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">
            Calendrier des Disponibilités
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Visualisez le planning d'occupation en temps réel de votre flotte de véhicules et bateaux.
          </p>
        </div>

        {/* Date Navigation */}
        <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-2xl border border-slate-200 shadow-sm">
          <button
            onClick={() => shiftDays(-7)}
            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600"
            title="7 jours avant"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="text-xs font-bold text-slate-800 px-2">
            À partir du {baseDate.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}
          </span>
          <button
            onClick={() => shiftDays(7)}
            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600"
            title="7 jours après"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Filter Type */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setFilterType('all')}
          className={`px-4 py-2 rounded-xl text-xs font-bold uppercase transition-all ${
            filterType === 'all'
              ? 'bg-dark-900 text-white'
              : 'bg-white text-slate-600 border hover:bg-slate-50'
          }`}
        >
          Toute la Flotte
        </button>
        <button
          onClick={() => setFilterType('ultra_premium')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-black uppercase transition-all ${
            filterType === 'ultra_premium'
              ? 'bg-prime-500 text-white'
              : 'bg-prime-50 text-prime-700 border border-prime-200 hover:bg-prime-100'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" /> Ultra Premium
        </button>
        <button
          onClick={() => setFilterType('car')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold uppercase transition-all ${
            filterType === 'car'
              ? 'bg-prime-500 text-dark-900 font-black'
              : 'bg-white text-slate-600 border hover:bg-slate-50'
          }`}
        >
          <Car className="w-3.5 h-3.5" /> Voitures
        </button>
        <button
          onClick={() => setFilterType('van')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold uppercase transition-all ${
            filterType === 'van'
              ? 'bg-prime-500 text-dark-900 font-black'
              : 'bg-white text-slate-600 border hover:bg-slate-50'
          }`}
        >
          <Truck className="w-3.5 h-3.5" /> Utilitaires
        </button>
        <button
          onClick={() => setFilterType('boat')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold uppercase transition-all ${
            filterType === 'boat'
              ? 'bg-cyan-600 text-white font-black'
              : 'bg-white text-slate-600 border hover:bg-slate-50'
          }`}
        >
          <Anchor className="w-3.5 h-3.5" /> Bateaux
        </button>
      </div>

      {/* Timeline Gantt / Calendar Grid */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="p-4 text-left text-xs font-bold uppercase tracking-wider text-slate-700 min-w-[240px] sticky left-0 bg-slate-50 z-10 border-r border-slate-200">
                  Véhicule / Bateau
                </th>
                {daysToShow.map((dateStr) => {
                  const d = new Date(dateStr);
                  const isWeekend = d.getDay() === 0 || d.getDay() === 6;
                  return (
                    <th
                      key={dateStr}
                      className={`p-2.5 text-center min-w-[70px] border-r border-slate-200 text-xs ${
                        isWeekend ? 'bg-slate-100/70 font-black text-slate-900' : 'text-slate-600 font-semibold'
                      }`}
                    >
                      <div className="text-[10px] uppercase text-slate-400">
                        {d.toLocaleDateString('fr-FR', { weekday: 'short' })}
                      </div>
                      <div className="text-sm font-bold">
                        {d.getDate()}
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {timeline.map(({ vehicle, bookings }) => (
                <tr key={vehicle.id} className="hover:bg-slate-50/50 transition-colors">
                  {/* Left Column: Vehicle Name */}
                  <td className="p-4 font-bold text-slate-900 sticky left-0 bg-white z-10 border-r border-slate-200 shadow-sm">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={vehicle.image}
                        alt={vehicle.name}
                        className="w-10 h-10 rounded-xl object-cover shrink-0 border"
                      />
                      <div className="leading-tight">
                        <span className="block font-black text-slate-900 truncate max-w-[170px]">
                          {vehicle.name}
                        </span>
                        <span className="text-[10px] text-slate-400 font-normal">
                          {vehicle.registrationNumber || `${vehicle.pricePerDay}€/j`}
                        </span>
                      </div>
                    </div>
                  </td>

                  {/* Day Cells */}
                  {daysToShow.map((dateStr) => {
                    const booking = isDayBooked(bookings, dateStr);

                    return (
                      <td
                        key={dateStr}
                        className="p-1 border-r border-slate-100 text-center relative h-16 align-middle"
                      >
                        {booking ? (
                          <button
                            type="button"
                            onClick={() => openBooking(booking.id)}
                            title={`Réservé : ${booking.customerName} (${booking.bookingNumber}) - ${booking.totalPrice}€ - Cliquez pour gérer`}
                            className={`w-full h-full rounded-xl flex flex-col justify-center items-center text-[10px] font-bold p-1 shadow-sm transition-transform hover:scale-105 cursor-pointer ${
                              vehicle.type === 'boat'
                                ? 'bg-cyan-500 text-white'
                                : 'bg-prime-500 text-white'
                            }`}
                          >
                            <span className="truncate max-w-[60px] leading-tight">
                              {booking.customerName.split(' ')[0]}
                            </span>
                            <span className="text-[8px] opacity-90 font-mono">
                              {booking.bookingNumber.split('-')[2]}
                            </span>
                          </button>
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-200 hover:bg-emerald-50/40 rounded-xl transition-colors">
                            <span className="text-[10px] text-emerald-600/40 font-bold opacity-0 hover:opacity-100">
                              Libre
                            </span>
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-6 text-xs text-slate-500 bg-white p-4 rounded-2xl border border-slate-200">
        <span className="font-bold text-slate-700">Légende :</span>
        <div className="flex items-center gap-2">
          <span className="w-3.5 h-3.5 bg-prime-500 rounded-md" />
          <span>Location Véhicule (Voiture/Utilitaire)</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3.5 h-3.5 bg-cyan-500 rounded-md" />
          <span>Location Bateau (Puerto Marina)</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3.5 h-3.5 bg-slate-100 border rounded-md" />
          <span>Créneau Disponible</span>
        </div>
        <span>Cliquez sur une réservation pour la gérer.</span>
      </div>

      {selectedBooking && (
        <BookingModal
          booking={selectedBooking}
          onClose={() => setSelectedBooking(null)}
          onUpdated={(id, changes) => {
            setSelectedBooking((prev) => (prev && prev.id === id ? { ...prev, ...changes } : prev));
            fetchTimeline(); // une réservation annulée libère ses jours
          }}
        />
      )}
    </div>
  );
}
