'use client';

import React from 'react';
import Link from 'next/link';
import { Vehicle } from '@/types';
import { Users, Briefcase, Fuel, Cog, Wind, Check, Anchor, Gauge, Shield, ArrowRight } from 'lucide-react';

interface VehicleCardProps {
  vehicle: Vehicle;
  totalDays?: number;
  pickupLocation?: string;
  dropoffLocation?: string;
  startDate?: string;
  endDate?: string;
}

export default function VehicleCard({
  vehicle,
  totalDays = 5,
  pickupLocation = 'malaga-airport',
  dropoffLocation = 'malaga-airport',
  startDate,
  endDate,
}: VehicleCardProps) {
  const totalPrice = vehicle.pricePerDay * totalDays;

  // Lien vers le checkout / booking
  const queryParams = new URLSearchParams({
    days: totalDays.toString(),
    pickup: pickupLocation,
    dropoff: dropoffLocation,
    ...(startDate && { start: startDate }),
    ...(endDate && { end: endDate }),
  }).toString();

  const isBoat = vehicle.type === 'boat';
  const isAvailable = vehicle.status === 'available';

  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 shadow-md hover:shadow-xl hover:border-prime-400/80 transition-all duration-300 flex flex-col justify-between overflow-hidden group">
      <div>
        {/* Top Image & Badges */}
        <div className="relative h-56 w-full bg-slate-100 overflow-hidden">
          <img
            src={vehicle.image}
            alt={vehicle.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20" />

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
            <span className="bg-dark-900/90 backdrop-blur-md text-white text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
              {vehicle.categoryLabel}
            </span>
            {isBoat && (
              <span className="bg-cyan-600/90 backdrop-blur-md text-white text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
                <Anchor className="w-3 h-3" /> Bateau
              </span>
            )}
          </div>

          <div className="absolute top-3 right-3">
            <span
              className={`text-[11px] font-bold px-2.5 py-1 rounded-full backdrop-blur-md ${
                isAvailable
                  ? 'bg-emerald-500/90 text-white'
                  : 'bg-amber-500/90 text-white'
              }`}
            >
              {isAvailable ? 'Disponible de suite' : 'Réservé'}
            </span>
          </div>

          {/* Brand/Model watermark */}
          <div className="absolute bottom-3 left-4 text-white">
            <p className="text-xs uppercase font-bold tracking-wider text-prime-400">
              {vehicle.brand}
            </p>
            <h3 className="text-xl font-black tracking-tight drop-shadow-sm">{vehicle.name}</h3>
          </div>
        </div>

        {/* Specs Grid */}
        <div className="p-5">
          <div className="grid grid-cols-4 gap-2 py-3 border-b border-slate-100 text-slate-700 text-xs font-semibold">
            {/* Seats */}
            <div className="flex flex-col items-center justify-center p-2 rounded-xl bg-slate-50 text-center">
              <Users className="w-4 h-4 text-slate-500 mb-1" />
              <span>{vehicle.seats} {isBoat ? 'Passagers' : 'Places'}</span>
            </div>

            {/* Transmission or Length */}
            <div className="flex flex-col items-center justify-center p-2 rounded-xl bg-slate-50 text-center">
              {isBoat ? (
                <>
                  <Anchor className="w-4 h-4 text-slate-500 mb-1" />
                  <span>{vehicle.lengthMeters}m long</span>
                </>
              ) : (
                <>
                  <Cog className="w-4 h-4 text-slate-500 mb-1" />
                  <span className="capitalize">{vehicle.transmission === 'automatic' ? 'Auto' : 'Manuelle'}</span>
                </>
              )}
            </div>

            {/* Fuel or Power */}
            <div className="flex flex-col items-center justify-center p-2 rounded-xl bg-slate-50 text-center">
              {isBoat ? (
                <>
                  <Gauge className="w-4 h-4 text-slate-500 mb-1" />
                  <span>{vehicle.enginePowerHp} CV</span>
                </>
              ) : (
                <>
                  <Fuel className="w-4 h-4 text-slate-500 mb-1" />
                  <span className="capitalize">{vehicle.fuel}</span>
                </>
              )}
            </div>

            {/* Luggage or AC */}
            <div className="flex flex-col items-center justify-center p-2 rounded-xl bg-slate-50 text-center">
              {isBoat ? (
                <>
                  <Shield className="w-4 h-4 text-slate-500 mb-1" />
                  <span>{vehicle.requiresLicense ? 'Permis requis' : 'Sans permis'}</span>
                </>
              ) : (
                <>
                  <Briefcase className="w-4 h-4 text-slate-500 mb-1" />
                  <span>{vehicle.luggage} Valises</span>
                </>
              )}
            </div>
          </div>

          {/* Key Advantages Checklist */}
          <div className="mt-3 space-y-1.5 text-xs text-slate-600">
            <div className="flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              <span>Assurance tous risques incluse (franchise standard)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              <span>
                {isBoat
                  ? `Port d'attache : ${vehicle.portLocation || 'Puerto Marina Benalmádena'}`
                  : 'Livraison VIP sans file d’attente à Malaga Aéroport'}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              <span>Assistance routière & nautique francophone 24h/24</span>
            </div>
          </div>
        </div>
      </div>

      {/* Pricing and Booking CTA */}
      <div className="p-5 pt-0 bg-slate-50/70 border-t border-slate-100 mt-2 flex items-center justify-between">
        <div>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-black text-dark-900 tracking-tight">
              {vehicle.pricePerDay}€
            </span>
            <span className="text-xs text-slate-500 font-semibold">/ jour</span>
          </div>
          <p className="text-[11px] text-slate-400 font-medium">
            Total : <strong className="text-slate-700">{totalPrice}€</strong> ({totalDays} {totalDays > 1 ? 'jours' : 'jour'})
          </p>
        </div>

        <Link
          href={`/book/${vehicle.id}?${queryParams}`}
          className={`flex items-center gap-1.5 px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-wider transition-all shadow-md active:scale-95 ${
            isAvailable
              ? 'bg-prime-500 hover:bg-prime-600 text-white shadow-prime-500/20'
              : 'bg-slate-300 text-slate-500 pointer-events-none'
          }`}
        >
          <span>Réserver</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
