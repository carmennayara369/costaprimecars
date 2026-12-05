'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import { ArrowLeft, Camera, CheckCircle2, Copy, MessageCircle, Trash2 } from 'lucide-react';
import InspectionDiagram, { defectNumbers } from '@/components/InspectionDiagram';
import { INSPECTION_ZONES } from '@/lib/inspection';
import { DAILY_KM_LIMIT } from '@/lib/terms';
import { Booking, Inspection, InspectionPhase, InspectionZone, Vehicle } from '@/types';

/** Réduit la photo avant l'envoi (et retire au passage les données GPS). */
async function toJpeg(file: File): Promise<Blob> {
  const image = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const scale = Math.min(1, 1600 / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Photo illisible'))), 'image/jpeg', 0.82)
  );
}

const EMPTY_CHARGES = { fuelAmount: '', cleaningAmount: '', damageAmount: '', otherAmount: '', note: '' };
const CHARGE_FIELDS = [
  ['fuelAmount', 'Carburant manquant', 'Coût du carburant + 19 € de gestion'],
  ['cleaningAmount', 'Nettoyage', '100 € tabac, 150 € animaux ou salissures'],
  ['damageAmount', 'Dégâts', 'Selon devis, franchise de la formule'],
  ['otherAmount', 'Autres', 'Retard : 1 jour + 50 € ; amende : 45 € de gestion'],
] as const;
const euros = (value: number) => value.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' });

export default function InspectionAdminPage() {
  const search = useSearchParams();
  const [phase, setPhase] = useState<InspectionPhase>(search.get('phase') === 'return' ? 'return' : 'departure');
  // La clé recharge entièrement le formulaire quand on change d'onglet
  return <Editor key={phase} phase={phase} onPhase={setPhase} />;
}

function Editor({ phase, onPhase }: { phase: InspectionPhase; onPhase: (phase: InspectionPhase) => void }) {
  const { id } = useParams<{ id: string }>();
  const api = `/api/bookings/${id}/inspection`;
  const query = `?phase=${phase}`;
  const isReturn = phase === 'return';
  const [charges, setCharges] = useState(EMPTY_CHARGES);

  const [booking, setBooking] = useState<Booking | null>(null);
  const [vehicle, setVehicle] = useState<Vehicle | undefined>();
  const [inspection, setInspection] = useState<Inspection | undefined>();
  const [zones, setZones] = useState<Record<string, InspectionZone>>({});
  const [mileage, setMileage] = useState('');
  const [fuel, setFuel] = useState('8');
  const [notes, setNotes] = useState('');
  const [selected, setSelected] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetch(api)
      .then((res) => res.json())
      .then((data) => {
        if (!data.success) return setMessage(data.error);
        const current: Inspection | undefined = isReturn ? data.booking.returnInspection : data.booking.inspection;
        if (current?.charges) {
          const saved = current.charges;
          setCharges({
            fuelAmount: saved.fuelAmount ? String(saved.fuelAmount) : '',
            cleaningAmount: saved.cleaningAmount ? String(saved.cleaningAmount) : '',
            damageAmount: saved.damageAmount ? String(saved.damageAmount) : '',
            otherAmount: saved.otherAmount ? String(saved.otherAmount) : '',
            note: saved.note ?? '',
          });
        }
        setBooking(data.booking);
        setVehicle(data.vehicle);
        setInspection(current);
        setZones(current?.zones ?? {});
        setMileage(current?.mileageKm?.toString() ?? '');
        setFuel(current?.fuelLevel?.toString() ?? '8');
        setNotes(current?.notes ?? '');
        setDirty(!current);
      })
      .catch(() => setMessage('Chargement impossible'));
  }, [api, isReturn]);

  const locked = Boolean(inspection?.approval);

  const request = async (url: string, init: RequestInit) => {
    const res = await fetch(url, init);
    const data = await res.json();
    if (!data.success) throw new Error(data.error);
    setInspection(data.inspection);
    return data.inspection as Inspection;
  };

  const run = async (task: () => Promise<void>) => {
    setBusy(true);
    setMessage('');
    try {
      await task();
    } catch (err: any) {
      setMessage(err.message || 'Erreur');
    } finally {
      setBusy(false);
    }
  };

  const save = () =>
    run(async () => {
      await request(api + query, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ zones, mileageKm: mileage, fuelLevel: Number(fuel), notes, ...(isReturn && { charges }) }),
      });
      setDirty(false);
      setMessage('Enregistré');
    });

  const upload = (files: FileList | null, zone?: string) => {
    const list = Array.from(files ?? []);
    run(async () => {
      for (const file of list) {
        await request(`${api}/photos${query}${zone ? `&zone=${zone}` : ''}`, {
          method: 'POST',
          headers: { 'Content-Type': 'image/jpeg' },
          body: await toJpeg(file),
        });
      }
    });
  };

  const setZone = (zoneId: string, state: InspectionZone['state'] | null) => {
    setZones((prev) => {
      const next = { ...prev };
      if (state) next[zoneId] = { ...next[zoneId], state };
      else delete next[zoneId];
      return next;
    });
    setDirty(true);
  };

  if (!booking) {
    return <p className="py-20 text-center text-sm font-bold text-slate-600">{message || 'Chargement…'}</p>;
  }

  const departure = isReturn ? booking.inspection : undefined;
  const numbers = defectNumbers(zones);
  const completed = booking.status === 'completed';
  const closeContract = () => {
    if (!inspection?.approval && !confirm('Le client n’a pas approuvé le retour. Terminer le contrat quand même ?')) return;
    run(async () => {
      const res = await fetch(`/api/bookings/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'completed' }),
      });
      if (!(await res.json()).success) throw new Error('Le contrat n’a pas pu être terminé');
      setBooking({ ...booking, status: 'completed' });
    });
  };
  const link = inspection ? `${window.location.origin}/etat-des-lieux/${inspection.token}` : '';
  const whatsapp = `https://wa.me/${booking.customerPhone.replace(/\D/g, '')}?text=${encodeURIComponent(
    `Costa Prime Cars - ${booking.bookingNumber}\n${isReturn ? 'Devolución del vehículo / Vehicle return / Retour du véhicule' : 'Revisión del vehículo / Vehicle inspection / État des lieux'} :\n${link}`
  )}`;
  const zone = INSPECTION_ZONES.find((z) => z.id === selected);
  const card = 'bg-white rounded-3xl border border-slate-200 p-5 shadow-xs';
  const input = 'w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm font-bold disabled:opacity-60';

  const photos = (zoneId?: string) => {
    const list = inspection?.photos.filter((p) => p.zone === zoneId) ?? [];
    return (
      <div className="mt-3 flex flex-wrap gap-2">
        {list.map((p) => (
          <div key={p.id} className="relative">
            <a href={`${api}/photos/${p.id}`} target="_blank" rel="noopener noreferrer">
              <img src={`${api}/photos/${p.id}`} alt="Photo du véhicule" className="w-24 h-20 object-cover rounded-xl border border-slate-200" />
            </a>
            {!locked && (
              <button
                type="button"
                aria-label="Supprimer la photo"
                disabled={busy}
                onClick={() => confirm('Supprimer cette photo ?') && run(async () => void (await request(`${api}/photos/${p.id}${query}`, { method: 'DELETE' })))}
                className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-rose-600 text-white flex items-center justify-center cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            )}
          </div>
        ))}
        {!locked && (
          <label className="w-24 h-20 rounded-xl border-2 border-dashed border-slate-300 flex flex-col items-center justify-center gap-1 text-[10px] font-bold text-slate-500 cursor-pointer hover:border-prime-500">
            <Camera className="w-5 h-5" />
            {busy ? 'Envoi…' : 'Ajouter'}
            <input
              type="file"
              accept="image/*"
              multiple
              disabled={busy}
              className="sr-only"
              onChange={(e) => {
                upload(e.target.files, zoneId);
                e.target.value = '';
              }}
            />
          </label>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-5 max-w-5xl pb-10">
      <Link href="/admin/bookings" className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-900">
        <ArrowLeft className="w-4 h-4" /> Retour aux réservations
      </Link>

      <div>
        <h1 className="text-2xl font-black text-slate-900">
          {isReturn ? 'État des lieux de retour' : 'État des lieux avant remise des clés'}
        </h1>
        <p className="text-sm text-slate-500">
          {booking.bookingNumber} • {booking.customerName} • {vehicle?.name ?? booking.vehicleId}
          {vehicle?.registrationNumber && ` • ${vehicle.registrationNumber}`}
        </p>
      </div>

      <div role="tablist" className="flex gap-2">
        {([['departure', 'Départ'], ['return', 'Retour']] as const).map(([value, label]) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={phase === value}
            onClick={() => {
              if (value === phase) return;
              if (dirty && inspection && !confirm('Quitter sans enregistrer vos modifications ?')) return;
              onPhase(value);
            }}
            className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase cursor-pointer ${phase === value ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 border border-slate-200'}`}
          >
            {label}
          </button>
        ))}
      </div>

      {isReturn && !booking.inspection && (
        <p className="text-sm font-bold text-amber-700 bg-amber-50 border border-amber-200 rounded-2xl p-4">
          Aucun état des lieux de départ : la comparaison et le calcul des kilomètres en trop sont impossibles.
        </p>
      )}

      {inspection?.approval && (
        <div className="flex flex-wrap items-center justify-between gap-3 bg-emerald-50 border border-emerald-200 rounded-2xl p-4">
          <p className="flex items-center gap-2 text-sm font-bold text-emerald-800">
            <CheckCircle2 className="w-5 h-5" />
            Approuvé par {inspection.approval.name} le {new Date(inspection.approval.at).toLocaleString('fr-FR')}
          </p>
          <button
            type="button"
            onClick={() => confirm('Rouvrir l’état des lieux ? L’approbation du client sera annulée.') && run(async () => void (await request(api + query, { method: 'DELETE' })))}
            className="text-xs font-bold text-slate-600 underline cursor-pointer"
          >
            Rouvrir (annule l’approbation)
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className={card}>
          <InspectionDiagram zones={zones} previous={departure?.zones} selected={selected} onSelect={setSelected} />
          <p className="mt-3 text-center text-[11px] text-slate-500">
            Avant en haut. Touchez une partie pour la cocher ou signaler un défaut.
            {isReturn && ' Orange : défaut déjà présent au départ. Rouge : nouveau défaut.'}
          </p>
          {!locked && (
            <button
              type="button"
              onClick={() => {
                setZones((prev) => Object.fromEntries(INSPECTION_ZONES.map((z) => [z.id, prev[z.id] ?? { state: 'ok' as const }])));
                setDirty(true);
              }}
              className="mt-3 w-full py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold cursor-pointer"
            >
              Cocher tout le reste « sans défaut »
            </button>
          )}
        </div>

        <div className="space-y-5">
          <div className={card}>
            {zone ? (
              <>
                <h2 className="text-lg font-black text-slate-900">{zone.label[0]}</h2>
                {departure?.zones[zone.id]?.state === 'defect' && (
                  <div className="mt-2 rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-800">
                    <strong>Déjà présent au départ.</strong> {departure.zones[zone.id].note}
                    <div className="mt-2 flex flex-wrap gap-2">
                      {departure.photos.filter((p) => p.zone === zone.id).map((p) => (
                        <a key={p.id} href={`${api}/photos/${p.id}`} target="_blank" rel="noopener noreferrer">
                          <img src={`${api}/photos/${p.id}`} alt="Photo au départ" className="w-20 h-16 object-cover rounded-lg" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {([['ok', isReturn ? 'Rien de nouveau' : 'Sans défaut'], ['defect', isReturn ? 'Nouveau défaut' : 'Défaut'], [null, 'Non relevé']] as const).map(([state, label]) => {
                    const active = (zones[zone.id]?.state ?? null) === state;
                    const color = state === 'ok' ? 'bg-emerald-600' : state === 'defect' ? 'bg-rose-600' : 'bg-slate-600';
                    return (
                      <button
                        key={label}
                        type="button"
                        disabled={locked}
                        aria-pressed={active}
                        onClick={() => setZone(zone.id, state)}
                        className={`py-2.5 rounded-xl text-xs font-bold border cursor-pointer ${active ? `${color} text-white border-transparent` : 'bg-white text-slate-600 border-slate-200'}`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
                {zones[zone.id] && (
                  <textarea
                    rows={2}
                    disabled={locked}
                    value={zones[zone.id].note ?? ''}
                    onChange={(e) => {
                      setZones((prev) => ({ ...prev, [zone.id]: { ...prev[zone.id], note: e.target.value } }));
                      setDirty(true);
                    }}
                    placeholder="Annotation : rayure, impact, jante abîmée…"
                    className={`${input} mt-3`}
                  />
                )}
                {photos(zone.id)}
              </>
            ) : (
              <p className="text-sm text-slate-500">Choisissez une partie sur le schéma.</p>
            )}
          </div>

          <div className={card}>
            <h2 className="text-sm font-black text-slate-900">
              {isReturn ? 'Nouveaux défauts' : 'Défauts relevés'} ({numbers.size})
            </h2>
            {numbers.size === 0 && <p className="text-xs text-slate-500 mt-1">Aucun pour le moment.</p>}
            <ul className="mt-2 space-y-1">
              {INSPECTION_ZONES.filter((z) => numbers.has(z.id)).map((z) => (
                <li key={z.id}>
                  <button type="button" onClick={() => setSelected(z.id)} className="text-left text-xs cursor-pointer">
                    <strong className="text-rose-600">{numbers.get(z.id)}. {z.label[0]}</strong>
                    {zones[z.id].note && <span className="text-slate-600"> — {zones[z.id].note}</span>}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className={card}>
        <h2 className="text-sm font-black text-slate-900">État général</h2>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <label className="text-xs font-bold text-slate-600">
            {isReturn ? 'Kilométrage au retour' : 'Kilométrage au départ'}
            {departure?.mileageKm != null && <span className="font-normal"> (départ : {departure.mileageKm} km)</span>}
            <input
              type="number"
              min={0}
              disabled={locked}
              value={mileage}
              onChange={(e) => {
                setMileage(e.target.value);
                setDirty(true);
              }}
              className={input}
            />
          </label>
          <label className="text-xs font-bold text-slate-600">
            Niveau de carburant
            <select
              disabled={locked}
              value={fuel}
              onChange={(e) => {
                setFuel(e.target.value);
                setDirty(true);
              }}
              className={input}
            >
              {[8, 7, 6, 5, 4, 3, 2, 1, 0].map((level) => (
                <option key={level} value={level}>
                  {level === 8 ? 'Plein' : `${level}/8`}
                </option>
              ))}
            </select>
          </label>
        </div>
        <textarea
          rows={3}
          disabled={locked}
          value={notes}
          onChange={(e) => {
            setNotes(e.target.value);
            setDirty(true);
          }}
          placeholder="Observations générales, accessoires remis (clés, siège enfant, GPS)…"
          className={`${input} mt-3`}
        />
        <p className="mt-3 text-xs font-bold text-slate-600">Photos d’ensemble</p>
        {photos(undefined)}
      </div>

      {isReturn && (
        <div className={card}>
          <h2 className="text-sm font-black text-slate-900">Décompte de fin de contrat</h2>
          <p className="text-xs text-slate-500 mt-1">
            Inclus : {DAILY_KM_LIMIT} km × {booking.totalDays} j = {DAILY_KM_LIMIT * booking.totalDays} km.
            {inspection?.charges && !dirty
              ? ` Parcourus : ${inspection.charges.drivenKm ?? '—'} km, en trop : ${inspection.charges.extraKm} km = ${euros(inspection.charges.extraKmAmount)}.`
              : ' Les kilomètres en trop sont calculés à l’enregistrement.'}
          </p>
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {CHARGE_FIELDS.map(([key, label, hint]) => (
              <label key={key} className="text-xs font-bold text-slate-600">
                {label} (€)
                <input
                  type="number"
                  min={0}
                  step={0.01}
                  disabled={locked}
                  value={charges[key]}
                  onChange={(e) => {
                    setCharges({ ...charges, [key]: e.target.value });
                    setDirty(true);
                  }}
                  className={input}
                />
                <span className="block mt-1 text-[10px] font-normal text-slate-400">{hint}</span>
              </label>
            ))}
          </div>
          <textarea
            rows={2}
            disabled={locked}
            value={charges.note}
            onChange={(e) => {
              setCharges({ ...charges, note: e.target.value });
              setDirty(true);
            }}
            placeholder="Détail des montants (visible par le client)"
            className={`${input} mt-3`}
          />
          {inspection?.charges && !dirty && (
            <p className="mt-3 text-right text-lg font-black text-slate-900">Total à régler : {euros(inspection.charges.total)}</p>
          )}
        </div>
      )}

      {!locked && (
        <button
          type="button"
          disabled={busy || !dirty}
          onClick={save}
          className="w-full py-4 rounded-2xl bg-prime-500 hover:bg-prime-600 text-white font-black disabled:opacity-50 cursor-pointer"
        >
          {dirty ? 'Enregistrer l’état des lieux' : 'État des lieux enregistré'}
        </button>
      )}
      {message && <p role="status" className="text-sm font-bold text-slate-700">{message}</p>}

      {inspection && !inspection.approval && (
        <div className={card}>
          <h2 className="text-sm font-black text-slate-900">Approbation du client</h2>
          {dirty ? (
            <p className="text-xs text-amber-700 font-bold mt-1">Enregistrez d’abord vos modifications.</p>
          ) : (
            <>
              <p className="text-xs text-slate-500 mt-1">
                Envoyez au client son lien personnel. Il consulte l’état des lieux et l’approuve avec son nom. Ne le partagez qu’avec lui.
              </p>
              <p className="mt-3 break-all text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl p-3">{link}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 bg-[#25D366] text-white rounded-xl px-4 py-2.5 text-xs font-bold">
                  <MessageCircle className="w-4 h-4" /> Envoyer par WhatsApp
                </a>
                <button
                  type="button"
                  onClick={() => navigator.clipboard.writeText(link).then(() => setMessage('Lien copié'))}
                  className="inline-flex items-center gap-1.5 border border-slate-300 rounded-xl px-4 py-2.5 text-xs font-bold cursor-pointer"
                >
                  <Copy className="w-4 h-4" /> Copier le lien
                </button>
                <a href={link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center px-4 py-2.5 text-xs font-bold text-slate-600 underline">
                  Ouvrir (signature sur place)
                </a>
              </div>
            </>
          )}
        </div>
      )}

      {isReturn && inspection && !dirty && (
        <button
          type="button"
          disabled={busy || completed}
          onClick={closeContract}
          className="w-full py-4 rounded-2xl bg-slate-900 text-white font-black disabled:opacity-50 cursor-pointer"
        >
          {completed ? 'Contrat terminé' : 'Terminer le contrat'}
        </button>
      )}
    </div>
  );
}
