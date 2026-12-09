'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import TransmissionBadge from '@/components/TransmissionBadge';
import SaleEditor from '@/components/SaleEditor';
import PhotoUploader from '@/components/PhotoUploader';
import VehiclePhotos from '@/components/VehiclePhotos';
import { Vehicle, VehicleType } from '@/types';
import { buildDefaultSeasonalRates, getVehicleSeasonalRates } from '@/lib/pricing';
import {
  Car,
  Truck,
  Anchor,
  Plus,
  Trash2,
  X,
  ExternalLink,
  Sparkles,
  Euro,
  Check,
  Pencil,
  Images,
} from 'lucide-react';

export default function FleetAdminPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState<'all' | 'ultra_premium' | 'car' | 'van' | 'boat'>(
    'all'
  );
  const [modalOpen, setModalOpen] = useState(false);

  // Édition rapide inline des tarifs sur une carte
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [editLow, setEditLow] = useState(0);
  const [editMed, setEditMed] = useState(0);
  const [editHigh, setEditHigh] = useState(0);
  const [savingPriceId, setSavingPriceId] = useState<string | null>(null);

  // Formulaire d'ajout
  const [newName, setNewName] = useState('');
  const [newBrand, setNewBrand] = useState('');
  const [newModel, setNewModel] = useState('');
  const [newType, setNewType] = useState<VehicleType>('car');
  const [newCategory, setNewCategory] = useState('suv');
  const [newCategoryLabel, setNewCategoryLabel] = useState('SUV');
  const [newPriceLow, setNewPriceLow] = useState(45);
  const [newPriceMed, setNewPriceMed] = useState(56);
  const [newPriceHigh, setNewPriceHigh] = useState(70);
  const [newDeposit, setNewDeposit] = useState(300);
  const [newSeats, setNewSeats] = useState(5);
  const [newHorsePower, setNewHorsePower] = useState<number | ''>('');
  const [newColorLabel, setNewColorLabel] = useState('');
  const [newImage, setNewImage] = useState('');
  const [newPhotos, setNewPhotos] = useState<string[]>([]);
  const [photosOf, setPhotosOf] = useState<string | null>(null);
  const [newTransmission, setNewTransmission] = useState<'automatic' | 'manual'>('automatic');
  const [newFuel, setNewFuel] = useState<'petrol' | 'diesel' | 'hybrid' | 'electric'>('petrol');
  const [newRegNumber, setNewRegNumber] = useState('');
  const [newRegion, setNewRegion] = useState<'costa' | 'brussels'>('costa');

  // Bateau
  const [newBoatLength, setNewBoatLength] = useState(6.5);
  const [newBoatHp, setNewBoatHp] = useState(150);
  const [newBoatLicense, setNewBoatLicense] = useState(true);

  const fetchVehicles = async () => {
    try {
      const res = await fetch('/api/vehicles');
      const data = await res.json();
      if (data.success) {
        setVehicles(data.vehicles);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVehicles();
  }, []);

  const openInlinePriceEditor = (v: Vehicle) => {
    const rates = getVehicleSeasonalRates(v);
    setEditingPriceId(v.id);
    setEditLow(rates.low);
    setEditMed(rates.medium);
    setEditHigh(rates.high);
  };

  const saveInlinePrices = async (id: string) => {
    setSavingPriceId(id);
    try {
      const seasonalPrices = {
        low: Number(editLow),
        medium: Number(editMed),
        high: Number(editHigh),
      };
      const res = await fetch(`/api/vehicles/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ seasonalPrices, pricePerDay: seasonalPrices.low }),
      });
      const data = await res.json();
      if (data.success && data.vehicle) {
        setVehicles((prev) => prev.map((v) => (v.id === id ? data.vehicle : v)));
        setEditingPriceId(null);
      }
    } catch {
      alert('Erreur sauvegarde des tarifs');
    } finally {
      setSavingPriceId(null);
    }
  };

  const handleStatusChange = async (
    id: string,
    newStatus: Vehicle['status']
  ) => {
    try {
      const res = await fetch(`/api/vehicles/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (data.success) {
        setVehicles((prev) =>
          prev.map((v) => (v.id === id ? { ...v, status: newStatus } : v))
        );
      }
    } catch {
      alert('Erreur modification statut');
    }
  };

  const handleTransmissionChange = async (id: string, transmission: 'automatic' | 'manual') => {
    try {
      const res = await fetch(`/api/vehicles/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transmission }),
      });
      const data = await res.json();
      if (data.success && data.vehicle) {
        setVehicles((prev) => prev.map((v) => (v.id === id ? data.vehicle : v)));
      }
    } catch {
      alert('Erreur modification de la boîte');
    }
  };

  const handleRegionChange = async (id: string, region: 'costa' | 'brussels') => {
    try {
      const res = await fetch(`/api/vehicles/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ region }),
      });
      const data = await res.json();
      if (data.success && data.vehicle) {
        setVehicles((prev) => prev.map((v) => (v.id === id ? data.vehicle : v)));
      }
    } catch {
      alert('Erreur modification du lieu');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Confirmez-vous la suppression de ce véhicule du parc ?')) return;
    try {
      const res = await fetch(`/api/vehicles/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setVehicles((prev) => prev.filter((v) => v.id !== id));
      }
    } catch {
      alert('Erreur suppression');
    }
  };

  const handleNewLowChange = (val: number) => {
    setNewPriceLow(val);
    const auto = buildDefaultSeasonalRates(val);
    setNewPriceMed(auto.medium);
    setNewPriceHigh(auto.high);
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const seasonalPrices = {
        low: Number(newPriceLow),
        medium: Number(newPriceMed),
        high: Number(newPriceHigh),
      };
      const payload: any = {
        name: newName,
        brand: newBrand,
        model: newModel,
        type: newType,
        category: newCategory,
        categoryLabel: newCategoryLabel,
        pricePerDay: seasonalPrices.low,
        seasonalPrices,
        deposit: Number(newDeposit),
        seats: Number(newSeats),
        image: newPhotos[0] ?? newImage,
        ...(newPhotos.length > 0 && { gallery: newPhotos }),
        airConditioning: true,
        features: ['Climatisation', 'Bluetooth', 'Assistance 24/7'],
        status: 'available',
        region: newRegion,
        registrationNumber: newRegNumber || 'ESP-NEW',
      };

      if (newType === 'boat') {
        payload.lengthMeters = Number(newBoatLength);
        payload.enginePowerHp = Number(newBoatHp);
        payload.requiresLicense = Boolean(newBoatLicense);
        payload.portLocation = 'Puerto Marina Benalmádena';
      } else {
        payload.transmission = newTransmission;
        payload.fuel = newFuel;
        payload.luggage = 3;
        if (newHorsePower) payload.horsePower = Number(newHorsePower);
        if (newColorLabel) payload.colorLabel = newColorLabel;
      }

      const res = await fetch('/api/vehicles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.success && data.vehicle) {
        setVehicles([data.vehicle, ...vehicles]);
        setModalOpen(false);
        setNewName('');
        setNewBrand('');
        setNewModel('');
        setNewHorsePower('');
        setNewColorLabel('');
        setNewPhotos([]);
        setNewImage('');
      }
    } catch {
      alert('Erreur création véhicule');
    }
  };

  const filtered = vehicles.filter((v) => {
    if (filterType === 'all') return true;
    if (filterType === 'ultra_premium') return v.category === 'ultra_premium';
    if (filterType === 'car') return v.type === 'car' && v.category !== 'ultra_premium';
    return v.type === filterType;
  });

  if (loading) {
    return (
      <div className="py-20 text-center">
        <div className="w-10 h-10 border-4 border-prime-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-sm font-bold text-slate-600">Chargement de la flotte...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">
            Gestion du Parc (Flotte)
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Gérez la disponibilité, les tarifs des 3 saisons et l&apos;entretien de vos véhicules et bateaux.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/admin/pricing"
            className="flex items-center gap-2 bg-white hover:bg-slate-50 text-slate-900 border border-slate-300 font-black px-4 py-3 rounded-2xl text-xs uppercase tracking-wider shadow-xs transition-all"
          >
            <Euro className="w-4 h-4 text-prime-500" />
            <span>Grille Rapide 3 Saisons</span>
          </Link>

          <button
            onClick={() => setModalOpen(true)}
            className="flex items-center gap-2 bg-prime-500 hover:bg-prime-600 text-white font-black px-5 py-3 rounded-2xl text-xs uppercase tracking-wider shadow-md active:scale-95 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Ajouter à la Flotte</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        <button
          onClick={() => setFilterType('all')}
          className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
            filterType === 'all'
              ? 'bg-dark-900 text-white'
              : 'text-slate-600 hover:bg-slate-200'
          }`}
        >
          Tous ({vehicles.length})
        </button>
        <button
          onClick={() => setFilterType('ultra_premium')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
            filterType === 'ultra_premium'
              ? 'bg-prime-500 text-white shadow-sm'
              : 'bg-prime-50 text-prime-700 hover:bg-prime-100 border border-prime-200'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          Ultra Premium ({vehicles.filter((v) => v.category === 'ultra_premium').length})
        </button>
        <button
          onClick={() => setFilterType('car')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
            filterType === 'car'
              ? 'bg-prime-500 text-white'
              : 'text-slate-600 hover:bg-slate-200'
          }`}
        >
          <Car className="w-3.5 h-3.5" />
          Voitures (
          {vehicles.filter((v) => v.type === 'car' && v.category !== 'ultra_premium').length})
        </button>
        <button
          onClick={() => setFilterType('van')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
            filterType === 'van'
              ? 'bg-prime-500 text-white'
              : 'text-slate-600 hover:bg-slate-200'
          }`}
        >
          <Truck className="w-3.5 h-3.5" />
          Utilitaires ({vehicles.filter((v) => v.type === 'van').length})
        </button>
        <button
          onClick={() => setFilterType('boat')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
            filterType === 'boat'
              ? 'bg-cyan-600 text-white'
              : 'text-slate-600 hover:bg-slate-200'
          }`}
        >
          <Anchor className="w-3.5 h-3.5" />
          Bateaux ({vehicles.filter((v) => v.type === 'boat').length})
        </button>
      </div>

      {/* Fleet Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((vehicle) => {
          const isBoat = vehicle.type === 'boat';
          const rates = getVehicleSeasonalRates(vehicle);
          const isEditingPrice = editingPriceId === vehicle.id;

          return (
            <div
              key={vehicle.id}
              className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs flex flex-col justify-between"
            >
              <div>
                {/* Image */}
                <div className="relative h-44 w-full bg-white border-b border-slate-100">
                  <TransmissionBadge vehicle={vehicle} className="top-3 right-3" />
                  <img
                    src={vehicle.image}
                    alt={vehicle.name}
                    className={`w-full h-full ${
                      vehicle.image.startsWith('/assets/fleet/')
                        ? 'object-contain p-2'
                        : 'object-cover'
                    }`}
                  />
                  <div className="absolute top-3 left-3 flex gap-1.5">
                    <span className="bg-dark-900/90 text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                      {vehicle.categoryLabel}
                    </span>
                    {vehicle.registrationNumber && (
                      <span className="bg-white/90 text-slate-800 font-mono text-[10px] font-bold px-2 py-0.5 rounded">
                        {vehicle.registrationNumber}
                      </span>
                    )}
                  </div>
                </div>

                {/* Info */}
                <div className="p-5 space-y-3">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-prime-600">
                      {vehicle.brand}
                    </span>
                    <h3 className="text-lg font-black text-slate-900 leading-tight">
                      {vehicle.name}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {isBoat
                        ? `${vehicle.lengthMeters}m • ${vehicle.enginePowerHp} CV • ${vehicle.seats} pers.`
                        : `${vehicle.horsePower ? `${vehicle.horsePower} CV • ` : ''}${vehicle.seats} pl. • ${vehicle.colorLabel || vehicle.fuel}`}
                    </p>
                  </div>

                  {/* Yacht Charter : formules 4h / 8h */}
                  {vehicle.charterRates && (
                    <div className="bg-prime-50/50 rounded-2xl p-3 border border-prime-200 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                          Formules Charter (tout inclus)
                        </span>
                        <Link
                          href="/admin/pricing"
                          className="text-[11px] font-bold text-prime-600 hover:text-prime-700 inline-flex items-center gap-1"
                        >
                          <Pencil className="w-3 h-3" />
                          <span>Modifier</span>
                        </Link>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5 text-center">
                        <div className="bg-white border border-prime-200/80 rounded-xl py-1.5">
                          <span className="block text-[9px] font-bold text-prime-700 uppercase">
                            4 heures
                          </span>
                          <span className="text-sm font-black text-slate-900">
                            {vehicle.charterRates.fourHours}€
                          </span>
                        </div>
                        <div className="bg-white border border-prime-200/80 rounded-xl py-1.5">
                          <span className="block text-[9px] font-bold text-prime-700 uppercase">
                            8 heures
                          </span>
                          <span className="text-sm font-black text-slate-900">
                            {vehicle.charterRates.eightHours}€
                          </span>
                        </div>
                      </div>
                      <p className="text-[10px] text-slate-500">
                        Acompte {vehicle.charterRates.depositPercent} % • Carburant extra{' '}
                        {vehicle.charterRates.extraFuelPerHour}€/h
                      </p>
                    </div>
                  )}

                  {/* Tarifs 3 Saisons (Affichage ou Édition Inline) */}
                  {!vehicle.charterRates && (
                  <div className="bg-slate-50 rounded-2xl p-3 border border-slate-200/80 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                        Tarifs €/jour par saison
                      </span>
                      {!isEditingPrice && (
                        <button
                          type="button"
                          onClick={() => openInlinePriceEditor(vehicle)}
                          className="text-[11px] font-bold text-prime-600 hover:text-prime-700 inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Pencil className="w-3 h-3" />
                          <span>Modifier</span>
                        </button>
                      )}
                    </div>

                    {isEditingPrice ? (
                      <div className="space-y-2">
                        <div className="grid grid-cols-3 gap-1.5 text-center">
                          <div>
                            <span className="text-[9px] font-bold text-sky-700 block mb-0.5">
                              ❄️ Basse
                            </span>
                            <input
                              type="number"
                              min={1}
                              value={editLow}
                              onChange={(e) => setEditLow(Number(e.target.value))}
                              className="w-full bg-white border border-sky-300 rounded-lg px-2 py-1.5 text-xs font-black text-center"
                            />
                          </div>
                          <div>
                            <span className="text-[9px] font-bold text-amber-700 block mb-0.5">
                              🌤️ Moyenne
                            </span>
                            <input
                              type="number"
                              min={1}
                              value={editMed}
                              onChange={(e) => setEditMed(Number(e.target.value))}
                              className="w-full bg-white border border-amber-300 rounded-lg px-2 py-1.5 text-xs font-black text-center"
                            />
                          </div>
                          <div>
                            <span className="text-[9px] font-bold text-prime-700 block mb-0.5">
                              ☀️ Haute
                            </span>
                            <input
                              type="number"
                              min={1}
                              value={editHigh}
                              onChange={(e) => setEditHigh(Number(e.target.value))}
                              className="w-full bg-white border border-prime-300 rounded-lg px-2 py-1.5 text-xs font-black text-center"
                            />
                          </div>
                        </div>

                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => setEditingPriceId(null)}
                            className="flex-1 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 text-[11px] font-bold cursor-pointer"
                          >
                            Annuler
                          </button>
                          <button
                            type="button"
                            disabled={savingPriceId === vehicle.id}
                            onClick={() => saveInlinePrices(vehicle.id)}
                            className="flex-1 py-1.5 rounded-lg bg-prime-500 hover:bg-prime-600 text-white text-[11px] font-black inline-flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Enregistrer</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-3 gap-1.5 text-center">
                        <div className="bg-sky-50 border border-sky-200/80 rounded-xl py-1.5 px-1">
                          <span className="block text-[9px] font-bold text-sky-700 uppercase">
                            ❄️ Basse
                          </span>
                          <span className="text-sm font-black text-slate-900">{rates.low}€</span>
                        </div>
                        <div className="bg-amber-50 border border-amber-200/80 rounded-xl py-1.5 px-1">
                          <span className="block text-[9px] font-bold text-amber-700 uppercase">
                            🌤️ Moy.
                          </span>
                          <span className="text-sm font-black text-slate-900">{rates.medium}€</span>
                        </div>
                        <div className="bg-prime-50 border border-prime-200/80 rounded-xl py-1.5 px-1">
                          <span className="block text-[9px] font-bold text-prime-700 uppercase">
                            ☀️ Haute
                          </span>
                          <span className="text-sm font-black text-slate-900">{rates.high}€</span>
                        </div>
                      </div>
                    )}
                  </div>
                  )}

                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                      Disponible à :
                    </span>
                    <div className="grid grid-cols-2 gap-1.5">
                      {(['costa', 'brussels'] as const).map((value) => (
                        <button
                          key={value}
                          type="button"
                          aria-pressed={(vehicle.region ?? 'costa') === value}
                          onClick={() => handleRegionChange(vehicle.id, value)}
                          className={`py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                            (vehicle.region ?? 'costa') === value
                              ? 'bg-prime-500 text-white border-prime-500'
                              : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
                          }`}
                        >
                          {value === 'costa' ? 'Costa del Sol' : 'Bruxelles'}
                        </button>
                      ))}
                    </div>
                  </div>

                  {!isBoat && (
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                        Boîte de vitesses :
                      </span>
                      <div className="grid grid-cols-2 gap-1.5">
                        {(['manual', 'automatic'] as const).map((value) => (
                          <button
                            key={value}
                            type="button"
                            aria-pressed={vehicle.transmission === value}
                            onClick={() => handleTransmissionChange(vehicle.id, value)}
                            className={`py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                              vehicle.transmission === value
                                ? 'bg-slate-900 text-white border-slate-900'
                                : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
                            }`}
                          >
                            {value === 'manual' ? 'M · Manuelle' : 'A · Automatique'}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {vehicle.type === 'car' && (
                    <SaleEditor
                      vehicle={vehicle}
                      onSaved={(saved) => setVehicles((prev) => prev.map((v) => (v.id === saved.id ? saved : v)))}
                    />
                  )}

                  {/* Statut Selector */}
                  <div className="pt-1">
                    <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                      Statut dans le parc :
                    </label>
                    <select
                      value={vehicle.status}
                      onChange={(e) => handleStatusChange(vehicle.id, e.target.value as any)}
                      className={`w-full py-1.5 px-3 rounded-xl text-xs font-bold border outline-none cursor-pointer ${
                        vehicle.status === 'available'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : vehicle.status === 'rented'
                          ? 'bg-blue-50 text-blue-700 border-blue-200'
                          : 'bg-amber-50 text-amber-700 border-amber-200'
                      }`}
                    >
                      <option value="available">🟢 Disponible à la réservation</option>
                      <option value="rented">🔵 En cours de location</option>
                      <option value="maintenance">🟠 En révision / Maintenance</option>
                      <option value="hidden">⚪ Masqué du site</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-between items-center text-xs">
                <a
                  href={`/book/${vehicle.id}`}
                  target="_blank"
                  className="text-slate-600 hover:text-prime-600 font-semibold flex items-center gap-1"
                >
                  <span>Tester fiche</span>
                  <ExternalLink className="w-3 h-3" />
                </a>

                <button
                  type="button"
                  onClick={() => setPhotosOf(vehicle.id)}
                  className="text-slate-600 hover:text-prime-600 font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Images className="w-3.5 h-3.5" />
                  <span>Photos</span>
                </button>

                <button
                  onClick={() => handleDelete(vehicle.id)}
                  className="text-rose-600 hover:text-rose-700 font-bold p-1 flex items-center gap-1 hover:bg-rose-50 rounded cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Supprimer</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* MODAL AJOUT VÉHICULE OU BATEAU */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl relative my-8">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-6 right-6 p-2 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-xl font-black text-slate-900 mb-1">
              Ajouter un Véhicule ou Bateau au Parc
            </h3>
            <p className="text-xs text-slate-500 mb-6">
              Définissez ses caractéristiques et ses tarifs pour les 3 saisons.
            </p>

            <form onSubmit={handleAddSubmit} className="space-y-4 text-xs font-semibold">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 uppercase mb-1">Type de bien *</label>
                  <select
                    value={newCategory === 'ultra_premium' ? 'ultra_premium' : newType}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === 'ultra_premium') {
                        setNewType('car');
                        setNewCategory('ultra_premium');
                        setNewCategoryLabel('Supercar Ultra Premium');
                        handleNewLowChange(650);
                        setNewDeposit(3000);
                      } else {
                        const t = val as VehicleType;
                        setNewType(t);
                        if (t === 'boat') {
                          setNewCategory('boat_motor');
                          setNewCategoryLabel('Bateau Moteur');
                          handleNewLowChange(290);
                        } else if (t === 'van') {
                          setNewCategory('minivan_9seats');
                          setNewCategoryLabel('Minivan 9 Places');
                          handleNewLowChange(69);
                        } else {
                          setNewCategory('suv');
                          setNewCategoryLabel('SUV');
                          handleNewLowChange(45);
                        }
                      }
                    }}
                    className="w-full bg-slate-50 border rounded-xl p-2.5 font-bold"
                  >
                    <option value="car">🚗 Voiture de Tourisme</option>
                    <option value="ultra_premium">✨ Supercar / Ultra Premium</option>
                    <option value="van">🚚 Utilitaire / Van 9 Places</option>
                    <option value="boat">🚤 Bateau de Plaisance</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 uppercase mb-1">Catégorie affichée *</label>
                  <input
                    type="text"
                    required
                    value={newCategoryLabel}
                    onChange={(e) => setNewCategoryLabel(e.target.value)}
                    placeholder="ex: SUV Familial, Supercar V10..."
                    className="w-full bg-slate-50 border rounded-xl p-2.5"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 uppercase mb-1">Marque *</label>
                  <input
                    type="text"
                    required
                    value={newBrand}
                    onChange={(e) => setNewBrand(e.target.value)}
                    placeholder="ex: Lamborghini, Audi..."
                    className="w-full bg-slate-50 border rounded-xl p-2.5"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 uppercase mb-1">Modèle & Finition *</label>
                  <input
                    type="text"
                    required
                    value={newModel}
                    onChange={(e) => setNewModel(e.target.value)}
                    placeholder="ex: Huracán EVO V10"
                    className="w-full bg-slate-50 border rounded-xl p-2.5"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 uppercase mb-1">Disponible à *</label>
                <select
                  value={newRegion}
                  onChange={(e) => setNewRegion(e.target.value as 'costa' | 'brussels')}
                  className="w-full bg-slate-50 border rounded-xl p-2.5 font-bold"
                >
                  <option value="costa">Costa del Sol</option>
                  <option value="brussels">Bruxelles</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-700 uppercase mb-1">Nom Complet Affiché *</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="ex: Lamborghini Huracán Orange"
                  className="w-full bg-slate-50 border rounded-xl p-2.5"
                />
              </div>

              {/* Tarifs des 3 Saisons */}
              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <span className="block text-[10px] font-black uppercase text-slate-600">
                  Tarifs journaliers (€/jour) par saison *
                </span>
                <div className="grid grid-cols-3 gap-2.5">
                  <div>
                    <label className="block text-sky-700 uppercase text-[10px] mb-1">
                      ❄️ Basse Saison
                    </label>
                    <input
                      type="number"
                      required
                      min={1}
                      value={newPriceLow}
                      onChange={(e) => handleNewLowChange(Number(e.target.value))}
                      className="w-full bg-white border border-sky-200 rounded-xl p-2 font-black"
                    />
                  </div>
                  <div>
                    <label className="block text-amber-700 uppercase text-[10px] mb-1">
                      🌤️ Moyenne Saison
                    </label>
                    <input
                      type="number"
                      required
                      min={1}
                      value={newPriceMed}
                      onChange={(e) => setNewPriceMed(Number(e.target.value))}
                      className="w-full bg-white border border-amber-200 rounded-xl p-2 font-black"
                    />
                  </div>
                  <div>
                    <label className="block text-prime-700 uppercase text-[10px] mb-1">
                      ☀️ Haute Saison
                    </label>
                    <input
                      type="number"
                      required
                      min={1}
                      value={newPriceHigh}
                      onChange={(e) => setNewPriceHigh(Number(e.target.value))}
                      className="w-full bg-white border border-prime-200 rounded-xl p-2 font-black"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 uppercase mb-1">Caution / Dépôt (€)</label>
                  <input
                    type="number"
                    required
                    value={newDeposit}
                    onChange={(e) => setNewDeposit(Number(e.target.value))}
                    className="w-full bg-slate-50 border rounded-xl p-2.5"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 uppercase mb-1">Nombre de Places *</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={newSeats}
                    onChange={(e) => setNewSeats(Number(e.target.value))}
                    className="w-full bg-slate-50 border rounded-xl p-2.5"
                  />
                </div>
              </div>

              {/* Si Bateau */}
              {newType === 'boat' ? (
                <div className="p-4 bg-cyan-50/60 rounded-2xl border border-cyan-200 grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-cyan-900 uppercase mb-1">Longueur (m)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={newBoatLength}
                      onChange={(e) => setNewBoatLength(Number(e.target.value))}
                      className="w-full bg-white border rounded-xl p-2"
                    />
                  </div>
                  <div>
                    <label className="block text-cyan-900 uppercase mb-1">Puissance (CV)</label>
                    <input
                      type="number"
                      value={newBoatHp}
                      onChange={(e) => setNewBoatHp(Number(e.target.value))}
                      className="w-full bg-white border rounded-xl p-2"
                    />
                  </div>
                  <div>
                    <label className="block text-cyan-900 uppercase mb-1">Permis Côtier</label>
                    <select
                      value={newBoatLicense ? 'yes' : 'no'}
                      onChange={(e) => setNewBoatLicense(e.target.value === 'yes')}
                      className="w-full bg-white border rounded-xl p-2"
                    >
                      <option value="yes">Requis</option>
                      <option value="no">Sans permis</option>
                    </select>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-slate-700 uppercase mb-1">Transmission</label>
                    <select
                      value={newTransmission}
                      onChange={(e) => setNewTransmission(e.target.value as any)}
                      className="w-full bg-slate-50 border rounded-xl p-2.5"
                    >
                      <option value="automatic">Automatique</option>
                      <option value="manual">Manuelle</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-700 uppercase mb-1">Carburant</label>
                    <select
                      value={newFuel}
                      onChange={(e) => setNewFuel(e.target.value as any)}
                      className="w-full bg-slate-50 border rounded-xl p-2.5"
                    >
                      <option value="petrol">Essence</option>
                      <option value="diesel">Diesel</option>
                      <option value="hybrid">Hybride</option>
                      <option value="electric">Électrique</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-700 uppercase mb-1">Immatriculation</label>
                    <input
                      type="text"
                      placeholder="ex: 1234 MBZ"
                      value={newRegNumber}
                      onChange={(e) => setNewRegNumber(e.target.value)}
                      className="w-full bg-slate-50 border rounded-xl p-2.5"
                    />
                  </div>
                </div>
              )}

              {newCategory === 'ultra_premium' && (
                <div className="p-4 bg-prime-50/70 rounded-2xl border border-prime-200 grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-prime-900 uppercase mb-1">Puissance (CV)</label>
                    <input
                      type="number"
                      placeholder="ex: 640"
                      value={newHorsePower}
                      onChange={(e) =>
                        setNewHorsePower(e.target.value ? Number(e.target.value) : '')
                      }
                      className="w-full bg-white border rounded-xl p-2"
                    />
                  </div>
                  <div>
                    <label className="block text-prime-900 uppercase mb-1">Couleur / Édition</label>
                    <input
                      type="text"
                      placeholder="ex: Orange Arancio, Black Edition..."
                      value={newColorLabel}
                      onChange={(e) => setNewColorLabel(e.target.value)}
                      className="w-full bg-white border rounded-xl p-2"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-slate-700 uppercase mb-1">Photos du véhicule *</label>
                {newPhotos.length > 0 && (
                  <div className="grid grid-cols-3 gap-2 mb-2">
                    {newPhotos.map((photo, i) => (
                      <div key={photo} className="relative rounded-xl overflow-hidden border border-slate-200">
                        <img src={photo} alt="" className="w-full h-20 object-cover" />
                        {i === 0 && (
                          <span className="absolute left-1 top-1 bg-prime-500 text-white text-[10px] font-bold px-1.5 rounded">Principale</span>
                        )}
                        <button
                          type="button"
                          aria-label="Retirer la photo"
                          onClick={() => setNewPhotos(newPhotos.filter((p) => p !== photo))}
                          className="absolute right-1 top-1 bg-white/90 rounded-full p-0.5 text-rose-600 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                <PhotoUploader onUploaded={(urls) => setNewPhotos([...newPhotos, ...urls])} label="Choisir des photos sur l’ordinateur ou le téléphone" />
                <input
                  type="text"
                  required={newPhotos.length === 0}
                  value={newImage}
                  onChange={(e) => setNewImage(e.target.value)}
                  placeholder="ou collez l’adresse d’une image (https://...)"
                  className="mt-2 w-full bg-slate-50 border rounded-xl p-2.5 text-xs font-mono"
                />
              </div>

              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-prime-500 hover:bg-prime-600 text-white rounded-xl font-black uppercase tracking-wider cursor-pointer"
                >
                  Ajouter au Parc
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {photosOf && vehicles.find((v) => v.id === photosOf) && (
        <VehiclePhotos
          vehicle={vehicles.find((v) => v.id === photosOf)!}
          onChange={(updated) => setVehicles((prev) => prev.map((v) => (v.id === updated.id ? updated : v)))}
          onClose={() => setPhotosOf(null)}
        />
      )}
    </div>
  );
}
