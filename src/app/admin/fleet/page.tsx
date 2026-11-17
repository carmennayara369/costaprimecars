'use client';

import React, { useState, useEffect } from 'react';
import { Vehicle, VehicleType } from '@/types';
import {
  Car,
  Truck,
  Anchor,
  Plus,
  Trash2,
  CheckCircle,
  Wrench,
  AlertCircle,
  X,
  ExternalLink,
} from 'lucide-react';

export default function FleetAdminPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState<'all' | 'car' | 'van' | 'boat'>('all');
  const [modalOpen, setModalOpen] = useState(false);

  // Formulaire d'ajout
  const [newName, setNewName] = useState('');
  const [newBrand, setNewBrand] = useState('');
  const [newModel, setNewModel] = useState('');
  const [newType, setNewType] = useState<VehicleType>('car');
  const [newCategory, setNewCategory] = useState('suv');
  const [newCategoryLabel, setNewCategoryLabel] = useState('SUV');
  const [newPrice, setNewPrice] = useState(45);
  const [newDeposit, setNewDeposit] = useState(300);
  const [newSeats, setNewSeats] = useState(5);
  const [newImage, setNewImage] = useState(
    'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=80'
  );
  const [newTransmission, setNewTransmission] = useState<'automatic' | 'manual'>('automatic');
  const [newFuel, setNewFuel] = useState<'petrol' | 'diesel' | 'hybrid' | 'electric'>('petrol');
  const [newRegNumber, setNewRegNumber] = useState('');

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

  const handleStatusChange = async (
    id: string,
    newStatus: 'available' | 'rented' | 'maintenance'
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
    } catch (err) {
      alert('Erreur modification statut');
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
    } catch (err) {
      alert('Erreur suppression');
    }
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload: any = {
        name: newName,
        brand: newBrand,
        model: newModel,
        type: newType,
        category: newCategory,
        categoryLabel: newCategoryLabel,
        pricePerDay: Number(newPrice),
        deposit: Number(newDeposit),
        seats: Number(newSeats),
        image: newImage,
        airConditioning: true,
        features: ['Climatisation', 'Bluetooth', 'Assistance 24/7'],
        status: 'available',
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
        // Reset form
        setNewName('');
        setNewBrand('');
        setNewModel('');
      }
    } catch (err) {
      alert('Erreur création véhicule');
    }
  };

  const filtered = vehicles.filter(
    (v) => filterType === 'all' || v.type === filterType
  );

  return (
    <div className="space-y-6 max-w-7xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">
            Gestion du Parc (Flotte)
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Gérez la disponibilité, les tarifs et l'entretien de vos voitures, utilitaires et bateaux.
          </p>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-2 bg-prime-500 hover:bg-prime-600 text-dark-900 font-black px-5 py-3 rounded-2xl text-xs uppercase tracking-wider shadow-md active:scale-95 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Ajouter à la Flotte</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 border-b border-slate-200 pb-3">
        <button
          onClick={() => setFilterType('all')}
          className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
            filterType === 'all'
              ? 'bg-dark-900 text-white'
              : 'text-slate-600 hover:bg-slate-200'
          }`}
        >
          Tous ({vehicles.length})
        </button>
        <button
          onClick={() => setFilterType('car')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
            filterType === 'car'
              ? 'bg-prime-500 text-dark-900'
              : 'text-slate-600 hover:bg-slate-200'
          }`}
        >
          <Car className="w-3.5 h-3.5" />
          Voitures ({vehicles.filter((v) => v.type === 'car').length})
        </button>
        <button
          onClick={() => setFilterType('van')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
            filterType === 'van'
              ? 'bg-prime-500 text-dark-900'
              : 'text-slate-600 hover:bg-slate-200'
          }`}
        >
          <Truck className="w-3.5 h-3.5" />
          Utilitaires ({vehicles.filter((v) => v.type === 'van').length})
        </button>
        <button
          onClick={() => setFilterType('boat')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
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

          return (
            <div
              key={vehicle.id}
              className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm flex flex-col justify-between"
            >
              <div>
                {/* Image */}
                <div className="relative h-44 w-full bg-slate-100">
                  <img
                    src={vehicle.image}
                    alt={vehicle.name}
                    className="w-full h-full object-cover"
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
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-prime-600">
                        {vehicle.brand}
                      </span>
                      <h3 className="text-lg font-black text-slate-900 leading-tight">
                        {vehicle.name}
                      </h3>
                    </div>
                    <span className="text-xl font-black text-slate-900">
                      {vehicle.pricePerDay}€
                      <span className="text-xs text-slate-500 font-normal">/j</span>
                    </span>
                  </div>

                  <p className="text-xs text-slate-500">
                    {isBoat
                      ? `${vehicle.lengthMeters}m • ${vehicle.enginePowerHp} CV • ${vehicle.seats} pers. • ${vehicle.requiresLicense ? 'Permis requis' : 'Sans permis'}`
                      : `${vehicle.seats} places • Boîte ${vehicle.transmission} • ${vehicle.fuel}`}
                  </p>

                  {/* Statut Selector */}
                  <div className="pt-2 border-t border-slate-100">
                    <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                      Statut dans le parc :
                    </label>
                    <select
                      value={vehicle.status}
                      onChange={(e) =>
                        handleStatusChange(vehicle.id, e.target.value as any)
                      }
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
                  onClick={() => handleDelete(vehicle.id)}
                  className="text-rose-600 hover:text-rose-700 font-bold p-1 flex items-center gap-1 hover:bg-rose-50 rounded"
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
              className="absolute top-6 right-6 p-2 rounded-full hover:bg-slate-100 text-slate-500"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-xl font-black text-slate-900 mb-1">
              Ajouter un Véhicule ou Bateau au Parc
            </h3>
            <p className="text-xs text-slate-500 mb-6">
              Remplissez les caractéristiques pour l'ajouter immédiatement au catalogue.
            </p>

            <form onSubmit={handleAddSubmit} className="space-y-4 text-xs font-semibold">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 uppercase mb-1">Type de bien *</label>
                  <select
                    value={newType}
                    onChange={(e) => {
                      const t = e.target.value as VehicleType;
                      setNewType(t);
                      if (t === 'boat') {
                        setNewCategory('boat_motor');
                        setNewCategoryLabel('Bateau Moteur');
                      } else if (t === 'van') {
                        setNewCategory('minivan_9seats');
                        setNewCategoryLabel('Minivan 9 Places');
                      } else {
                        setNewCategory('suv');
                        setNewCategoryLabel('SUV');
                      }
                    }}
                    className="w-full bg-slate-50 border rounded-xl p-2.5 font-bold"
                  >
                    <option value="car">🚗 Voiture de Tourisme</option>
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
                    placeholder="ex: SUV Familial, Semi-Rigide..."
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
                    placeholder="ex: Volkswagen, Jeanneau..."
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
                    placeholder="ex: T-Roc R-Line 2024"
                    className="w-full bg-slate-50 border rounded-xl p-2.5"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 uppercase mb-1">Nom Complet Affiché *</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="ex: Volkswagen T-Roc R-Line"
                  className="w-full bg-slate-50 border rounded-xl p-2.5"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-700 uppercase mb-1">Prix / jour (€) *</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={newPrice}
                    onChange={(e) => setNewPrice(Number(e.target.value))}
                    className="w-full bg-slate-50 border rounded-xl p-2.5 font-bold"
                  />
                </div>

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

              <div>
                <label className="block text-slate-700 uppercase mb-1">URL Image (Photo HD) *</label>
                <input
                  type="url"
                  required
                  value={newImage}
                  onChange={(e) => setNewImage(e.target.value)}
                  className="w-full bg-slate-50 border rounded-xl p-2.5 text-xs font-mono"
                />
              </div>

              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-prime-500 hover:bg-prime-600 text-dark-900 rounded-xl font-black uppercase tracking-wider"
                >
                  Ajouter au Parc
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
