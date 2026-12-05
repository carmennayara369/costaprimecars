'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { SeasonConfig, SeasonType, SeasonalRates, Vehicle } from '@/types';
import {
  DEFAULT_SEASON_CONFIG,
  MONTHS_LIST,
  buildDefaultSeasonalRates,
  getVehicleSeasonalRates,
} from '@/lib/pricing';
import {
  Save,
  CheckCircle2,
  Sparkles,
  Car,
  Truck,
  Anchor,
  Search,
  Wand2,
  Calendar,
  Sun,
  CloudSun,
  Snowflake,
} from 'lucide-react';
import ExtraKmSetting from '@/components/ExtraKmSetting';

interface EditableRow {
  low: number;
  medium: number;
  high: number;
  deposit: number;
  dirty?: boolean;
}

export default function AdminPricingPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [seasonConfig, setSeasonConfig] = useState<SeasonConfig>(DEFAULT_SEASON_CONFIG);
  const [rows, setRows] = useState<Record<string, EditableRow>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState('');
  const [filterTab, setFilterTab] = useState<'all' | 'ultra_premium' | 'car' | 'van' | 'boat'>(
    'all'
  );
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/api/pricing');
        const data = await res.json();
        if (data.success) {
          setVehicles(data.vehicles);
          setSeasonConfig(data.seasonConfig || DEFAULT_SEASON_CONFIG);
          const initialRows: Record<string, EditableRow> = {};
          for (const v of data.vehicles as Vehicle[]) {
            if (v.charterRates) {
              // Yacht Charter : low=4h, medium=8h, high=acompte %, deposit=carburant extra €/h
              initialRows[v.id] = {
                low: v.charterRates.fourHours,
                medium: v.charterRates.eightHours,
                high: v.charterRates.depositPercent,
                deposit: v.charterRates.extraFuelPerHour,
                dirty: false,
              };
              continue;
            }
            const rates = getVehicleSeasonalRates(v);
            initialRows[v.id] = {
              low: rates.low,
              medium: rates.medium,
              high: rates.high,
              deposit: v.deposit,
              dirty: false,
            };
          }
          setRows(initialRows);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const showToast = (msg: string) => {
    setSavedBanner(msg);
    setTimeout(() => setSavedBanner(''), 3500);
  };

  // Sauvegarder immédiatement la configuration des saisons (mode ou clic sur un mois)
  const saveConfigImmediately = async (nextConfig: SeasonConfig) => {
    setSeasonConfig(nextConfig);
    try {
      const res = await fetch('/api/pricing', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ seasonConfig: nextConfig }),
      });
      const data = await res.json();
      if (data.success) {
        showToast('Calendrier des saisons mis à jour immédiatement sur le site !');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const cycleMonthSeason = (monthNum: string) => {
    const current = seasonConfig.monthSeasons[monthNum] || 'low';
    const nextOrder: Record<SeasonType, SeasonType> = {
      low: 'medium',
      medium: 'high',
      high: 'low',
    };
    const nextSeason = nextOrder[current];
    const nextConfig: SeasonConfig = {
      ...seasonConfig,
      monthSeasons: {
        ...seasonConfig.monthSeasons,
        [monthNum]: nextSeason,
      },
    };
    saveConfigImmediately(nextConfig);
  };

  const updateRowField = (
    vehicleId: string,
    field: keyof EditableRow,
    value: number
  ) => {
    setRows((prev) => ({
      ...prev,
      [vehicleId]: {
        ...prev[vehicleId],
        [field]: Math.max(0, value),
        dirty: true,
      },
    }));
  };

  // Calcul auto Moyenne & Haute depuis Basse sur 1 véhicule
  const autoFillRowFromLow = (vehicleId: string) => {
    const row = rows[vehicleId];
    if (!row) return;
    const suggested = buildDefaultSeasonalRates(row.low);
    setRows((prev) => ({
      ...prev,
      [vehicleId]: {
        ...prev[vehicleId],
        medium: suggested.medium,
        high: suggested.high,
        dirty: true,
      },
    }));
  };

  // Construit l'objet envoyé à l'API (3 saisons pour les voitures, formules 4h/8h pour le yacht)
  const buildPricingItem = (id: string, r: EditableRow) => {
    const veh = vehicles.find((v) => v.id === id);
    if (veh?.charterRates) {
      return {
        id,
        charterRates: {
          fourHours: Number(r.low),
          eightHours: Number(r.medium),
          depositPercent: Number(r.high),
          extraFuelPerHour: Number(r.deposit),
        },
      };
    }
    return {
      id,
      seasonalPrices: {
        low: Number(r.low),
        medium: Number(r.medium),
        high: Number(r.high),
      } as SeasonalRates,
      deposit: Number(r.deposit),
    };
  };

  // Sauvegarder une seule ligne rapidement
  const saveSingleRow = async (vehicleId: string) => {
    const row = rows[vehicleId];
    if (!row) return;
    setSaving(true);
    try {
      const res = await fetch('/api/pricing', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: [buildPricingItem(vehicleId, row)],
        }),
      });
      const data = await res.json();
      if (data.success) {
        setRows((prev) => ({
          ...prev,
          [vehicleId]: { ...prev[vehicleId], dirty: false },
        }));
        showToast('Tarifs du véhicule enregistrés avec succès !');
      }
    } catch {
      alert('Erreur lors de la sauvegarde');
    } finally {
      setSaving(false);
    }
  };

  // Sauvegarder TOUTES les lignes d'un seul clic
  const saveAllPricing = async () => {
    setSaving(true);
    try {
      const items = Object.entries(rows).map(([id, r]) => buildPricingItem(id, r));

      const res = await fetch('/api/pricing', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ seasonConfig, items }),
      });
      const data = await res.json();
      if (data.success) {
        const cleaned: Record<string, EditableRow> = {};
        for (const [id, r] of Object.entries(rows)) {
          cleaned[id] = { ...r, dirty: false };
        }
        setRows(cleaned);
        showToast('Tous les tarifs des 3 saisons ont été enregistrés sur le site !');
      }
    } catch {
      alert('Erreur lors de la sauvegarde globale');
    } finally {
      setSaving(false);
    }
  };

  const dirtyCount = useMemo(
    () => Object.values(rows).filter((r) => r.dirty).length,
    [rows]
  );

  const filteredVehicles = useMemo(() => {
    return vehicles.filter((v) => {
      if (filterTab === 'ultra_premium' && v.category !== 'ultra_premium') return false;
      if (filterTab === 'car' && (v.type !== 'car' || v.category === 'ultra_premium'))
        return false;
      if (filterTab === 'van' && v.type !== 'van') return false;
      if (filterTab === 'boat' && v.type !== 'boat') return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          v.name.toLowerCase().includes(q) ||
          v.brand.toLowerCase().includes(q) ||
          v.model.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [vehicles, filterTab, searchQuery]);

  if (loading) {
    return (
      <div className="py-20 text-center">
        <div className="w-10 h-10 border-4 border-prime-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-sm font-bold text-slate-600">Chargement de la grille tarifaire...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-7xl pb-16">
      {/* EN-TÊTE + BOUTON SAUVEGARDER GLOBAL */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 sticky top-0 z-30 bg-slate-100/95 backdrop-blur-md py-3 border-b border-slate-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Tarifs par Saison (Basse • Moyenne • Haute)
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Modifiez vos prix en direct sur toute la flotte et définissez vos mois de saison en 1 clic.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {savedBanner && (
            <div className="flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 text-emerald-700 px-3.5 py-2 rounded-xl text-xs font-bold shadow-xs">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{savedBanner}</span>
            </div>
          )}

          <button
            type="button"
            onClick={saveAllPricing}
            disabled={saving}
            className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-wider shadow-md transition-all cursor-pointer active:scale-95 ${
              dirtyCount > 0
                ? 'bg-prime-500 hover:bg-prime-600 text-white ring-4 ring-prime-500/20'
                : 'bg-slate-900 hover:bg-slate-800 text-white'
            }`}
          >
            <Save className="w-4 h-4" />
            <span>
              {saving
                ? 'Enregistrement...'
                : dirtyCount > 0
                ? `Enregistrer tout (${dirtyCount} modifié${dirtyCount > 1 ? 's' : ''})`
                : 'Enregistrer tous les tarifs'}
            </span>
          </button>
        </div>
      </div>

      <ExtraKmSetting />

      {/* BLOC 1 : PILOTAGE DES SAISONS & CALENDRIER DES 12 MOIS */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-prime-500" />
              <span>1. Saison Active sur le Site</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Laissez en mode <strong>Automatique</strong> selon les dates choisies par le client, ou forcez une saison sur tout le site en 1 clic.
            </p>
          </div>

          {/* 4 boutons de sélection du mode */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => saveConfigImmediately({ ...seasonConfig, activeMode: 'auto' })}
              className={`px-4 py-2.5 rounded-xl text-xs font-black transition-all border cursor-pointer flex items-center gap-1.5 ${
                seasonConfig.activeMode === 'auto'
                  ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Automatique (Calendrier)</span>
            </button>

            <button
              type="button"
              onClick={() => saveConfigImmediately({ ...seasonConfig, activeMode: 'low' })}
              className={`px-4 py-2.5 rounded-xl text-xs font-black transition-all border cursor-pointer flex items-center gap-1.5 ${
                seasonConfig.activeMode === 'low'
                  ? 'bg-sky-600 text-white border-sky-600 shadow-xs'
                  : 'bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-100'
              }`}
            >
              <Snowflake className="w-3.5 h-3.5" />
              <span>Forcer Basse Saison</span>
            </button>

            <button
              type="button"
              onClick={() => saveConfigImmediately({ ...seasonConfig, activeMode: 'medium' })}
              className={`px-4 py-2.5 rounded-xl text-xs font-black transition-all border cursor-pointer flex items-center gap-1.5 ${
                seasonConfig.activeMode === 'medium'
                  ? 'bg-amber-500 text-white border-amber-500 shadow-xs'
                  : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
              }`}
            >
              <CloudSun className="w-3.5 h-3.5" />
              <span>Forcer Moyenne Saison</span>
            </button>

            <button
              type="button"
              onClick={() => saveConfigImmediately({ ...seasonConfig, activeMode: 'high' })}
              className={`px-4 py-2.5 rounded-xl text-xs font-black transition-all border cursor-pointer flex items-center gap-1.5 ${
                seasonConfig.activeMode === 'high'
                  ? 'bg-prime-500 text-white border-prime-500 shadow-xs'
                  : 'bg-prime-50 text-prime-700 border-prime-200 hover:bg-prime-100'
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
              <span>Forcer Haute Saison</span>
            </button>
          </div>
        </div>

        {/* Grille interactive des 12 mois */}
        <div className="pt-2 border-t border-slate-100">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <span className="text-xs font-bold text-slate-600">
              Répartition des mois (cliquez sur un mois pour changer sa saison) :
            </span>
            <div className="flex items-center gap-3 text-[11px] font-bold">
              <span className="inline-flex items-center gap-1 text-sky-700">
                <span className="w-2.5 h-2.5 rounded-full bg-sky-500" /> Basse Saison
              </span>
              <span className="inline-flex items-center gap-1 text-amber-700">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Moyenne Saison
              </span>
              <span className="inline-flex items-center gap-1 text-prime-700">
                <span className="w-2.5 h-2.5 rounded-full bg-prime-500" /> Haute Saison
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-12 gap-2">
            {MONTHS_LIST.map((m) => {
              const s = seasonConfig.monthSeasons[m.num] || 'low';
              const style =
                s === 'high'
                  ? 'bg-prime-50 border-prime-300 text-prime-800 hover:bg-prime-100'
                  : s === 'medium'
                  ? 'bg-amber-50 border-amber-300 text-amber-800 hover:bg-amber-100'
                  : 'bg-sky-50 border-sky-200 text-sky-800 hover:bg-sky-100';
              const label = s === 'high' ? '☀️ Haute' : s === 'medium' ? '🌤️ Moy.' : '❄️ Basse';

              return (
                <button
                  key={m.num}
                  type="button"
                  onClick={() => cycleMonthSeason(m.num)}
                  title={`Cliquer pour changer la saison de ${m.full}`}
                  className={`p-2.5 rounded-2xl border text-center transition-all cursor-pointer active:scale-95 ${style} ${
                    seasonConfig.activeMode !== 'auto' ? 'opacity-50' : ''
                  }`}
                >
                  <span className="block text-xs font-black uppercase">{m.short}</span>
                  <span className="block text-[10px] font-bold mt-1">{label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* BLOC 2 : TABLEAU INTUITIF DES TARIFS VÉHICULES PAR SAISON */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        {/* Barre de filtres + Recherche */}
        <div className="p-5 border-b border-slate-100 flex flex-col lg:flex-row justify-between items-stretch lg:items-center gap-4">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setFilterTab('all')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold uppercase transition-all cursor-pointer ${
                filterTab === 'all'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Tous ({vehicles.length})
            </button>
            <button
              type="button"
              onClick={() => setFilterTab('ultra_premium')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-black uppercase transition-all cursor-pointer ${
                filterTab === 'ultra_premium'
                  ? 'bg-prime-500 text-white'
                  : 'bg-prime-50 text-prime-700 border border-prime-200 hover:bg-prime-100'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Ultra Premium ({vehicles.filter((v) => v.category === 'ultra_premium').length})
            </button>
            <button
              type="button"
              onClick={() => setFilterTab('car')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold uppercase transition-all cursor-pointer ${
                filterTab === 'car'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <Car className="w-3.5 h-3.5" />
              Tourisme & SUV (
              {vehicles.filter((v) => v.type === 'car' && v.category !== 'ultra_premium').length})
            </button>
            <button
              type="button"
              onClick={() => setFilterTab('van')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold uppercase transition-all cursor-pointer ${
                filterTab === 'van'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <Truck className="w-3.5 h-3.5" />
              Utilitaires ({vehicles.filter((v) => v.type === 'van').length})
            </button>
            <button
              type="button"
              onClick={() => setFilterTab('boat')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold uppercase transition-all cursor-pointer ${
                filterTab === 'boat'
                  ? 'bg-cyan-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <Anchor className="w-3.5 h-3.5" />
              Bateaux ({vehicles.filter((v) => v.type === 'boat').length})
            </button>
          </div>

          <div className="relative w-full lg:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher un modèle..."
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-prime-500"
            />
          </div>
        </div>

        {/* En-tête des colonnes (Desktop) */}
        <div className="hidden lg:grid lg:grid-cols-12 gap-3 px-6 py-3.5 bg-slate-50 border-b border-slate-200 text-[11px] font-black uppercase tracking-wider text-slate-500">
          <div className="col-span-4">Véhicule / Bateau</div>
          <div className="col-span-2 text-sky-700">❄️ Basse Saison (€/j)</div>
          <div className="col-span-2 text-amber-700">🌤️ Moyenne Saison (€/j)</div>
          <div className="col-span-2 text-prime-700">☀️ Haute Saison (€/j)</div>
          <div className="col-span-1">Caution (€)</div>
          <div className="col-span-1 text-right">Action</div>
        </div>

        {/* Lignes des véhicules */}
        <div className="divide-y divide-slate-100">
          {filteredVehicles.map((vehicle) => {
            const row = rows[vehicle.id] || {
              low: vehicle.pricePerDay,
              medium: vehicle.pricePerDay,
              high: vehicle.pricePerDay,
              deposit: vehicle.deposit,
            };

            const isCharterRow = !!vehicle.charterRates;

            return (
              <div
                key={vehicle.id}
                className={`p-4 sm:px-6 sm:py-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center transition-colors ${
                  row.dirty ? 'bg-prime-50/30' : 'hover:bg-slate-50/70'
                }`}
              >
                {/* Véhicule */}
                <div className="lg:col-span-4 flex items-center gap-3.5">
                  <img
                    src={vehicle.image}
                    alt={vehicle.name}
                    className="w-16 h-12 rounded-xl object-cover bg-slate-100 border border-slate-200 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-black uppercase text-prime-600">
                        {vehicle.brand}
                      </span>
                      {vehicle.category === 'ultra_premium' && (
                        <span className="bg-prime-100 text-prime-800 text-[9px] font-black px-1.5 py-0.5 rounded uppercase">
                          VIP
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm font-black text-slate-900 truncate">{vehicle.name}</h3>
                    {!isCharterRow && (
                    <button
                      type="button"
                      onClick={() => autoFillRowFromLow(vehicle.id)}
                      className="text-[11px] font-bold text-slate-400 hover:text-prime-600 inline-flex items-center gap-1 mt-0.5 cursor-pointer"
                      title="Calculer automatiquement Moyenne et Haute saison à partir du tarif Basse saison"
                    >
                      <Wand2 className="w-3 h-3" />
                      <span>Auto-calculer Moy. & Haute</span>
                    </button>
                    )}
                    {isCharterRow && (
                      <span className="text-[11px] font-bold text-prime-600 block mt-0.5">
                        Yacht Charter : tarifs 4 h / 8 h (tout inclus)
                      </span>
                    )}
                  </div>
                </div>

                {/* Basse Saison */}
                <div className="lg:col-span-2">
                  <label
                    className={`${
                      isCharterRow ? '' : 'lg:hidden '
                    }text-[10px] font-black uppercase text-sky-700 block mb-1`}
                  >
                    {isCharterRow ? '⚓ Formule 4 h (€)' : '❄️ Basse Saison (€/jour)'}
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min={1}
                      value={row.low}
                      onChange={(e) =>
                        updateRowField(vehicle.id, 'low', Number(e.target.value))
                      }
                      className="w-full bg-sky-50/60 border border-sky-200 focus:border-sky-500 focus:bg-white rounded-xl px-3 py-2.5 pr-8 text-sm font-black text-slate-900 outline-none transition-all"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-sky-600">
                      €
                    </span>
                  </div>
                </div>

                {/* Moyenne Saison */}
                <div className="lg:col-span-2">
                  <label
                    className={`${
                      isCharterRow ? '' : 'lg:hidden '
                    }text-[10px] font-black uppercase text-amber-700 block mb-1`}
                  >
                    {isCharterRow ? '⚓ Formule 8 h (€)' : '🌤️ Moyenne Saison (€/jour)'}
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min={1}
                      value={row.medium}
                      onChange={(e) =>
                        updateRowField(vehicle.id, 'medium', Number(e.target.value))
                      }
                      className="w-full bg-amber-50/60 border border-amber-200 focus:border-amber-500 focus:bg-white rounded-xl px-3 py-2.5 pr-8 text-sm font-black text-slate-900 outline-none transition-all"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-amber-600">
                      €
                    </span>
                  </div>
                </div>

                {/* Haute Saison */}
                <div className="lg:col-span-2">
                  <label
                    className={`${
                      isCharterRow ? '' : 'lg:hidden '
                    }text-[10px] font-black uppercase text-prime-700 block mb-1`}
                  >
                    {isCharterRow ? 'Acompte à la résa (%)' : '☀️ Haute Saison (€/jour)'}
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min={1}
                      value={row.high}
                      onChange={(e) =>
                        updateRowField(vehicle.id, 'high', Number(e.target.value))
                      }
                      className="w-full bg-prime-50/60 border border-prime-200 focus:border-prime-500 focus:bg-white rounded-xl px-3 py-2.5 pr-8 text-sm font-black text-slate-900 outline-none transition-all"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-prime-600">
                      €
                    </span>
                  </div>
                </div>

                {/* Caution */}
                <div className="lg:col-span-1">
                  <label
                    className={`${
                      isCharterRow ? '' : 'lg:hidden '
                    }text-[10px] font-black uppercase text-slate-500 block mb-1`}
                  >
                    {isCharterRow ? 'Carburant extra €/h' : 'Caution (€)'}
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={row.deposit}
                    onChange={(e) =>
                      updateRowField(vehicle.id, 'deposit', Number(e.target.value))
                    }
                    className="w-full bg-slate-50 border border-slate-200 focus:border-slate-400 focus:bg-white rounded-xl px-2.5 py-2.5 text-xs font-bold text-slate-800 outline-none"
                  />
                </div>

                {/* Bouton Sauver ligne */}
                <div className="lg:col-span-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() => saveSingleRow(vehicle.id)}
                    disabled={!row.dirty || saving}
                    className={`px-3.5 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                      row.dirty
                        ? 'bg-prime-500 hover:bg-prime-600 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-400 cursor-default'
                    }`}
                  >
                    {row.dirty ? 'Sauver' : '✓ OK'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
