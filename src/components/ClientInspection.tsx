'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import InspectionDiagram, { defectNumbers } from './InspectionDiagram';
import LangSwitch from './LangSwitch';
import { useI18n } from '@/lib/i18n';
import { INSPECTION_ZONES } from '@/lib/inspection';
import { Inspection } from '@/types';

interface View {
  phase: 'departure' | 'return';
  departure?: Omit<Inspection, 'token'>;
  bookingNumber: string;
  customerName: string;
  vehicleName: string;
  registrationNumber?: string;
  pickupDate: string;
  dropoffDate: string;
  inspection: Omit<Inspection, 'token'>;
}

/** Page du client : il consulte l'état des lieux et l'approuve. */
export default function ClientInspection({ token }: { token: string }) {
  const { t, d, lang } = useI18n();
  const [view, setView] = useState<View | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'invalid'>('loading');
  const [name, setName] = useState('');
  const [accepted, setAccepted] = useState(false);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const api = `/api/etat-des-lieux/${encodeURIComponent(token)}`;

  const load = useCallback(async () => {
    try {
      const data = await (await fetch(api, { cache: 'no-store' })).json();
      if (!data.success) return setStatus('invalid');
      setView(data.view);
      setStatus('ready');
    } catch {
      setStatus('invalid');
    }
  }, [api]);

  useEffect(() => {
    load();
  }, [load]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setError('');
    try {
      const res = await fetch(api, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, version: view!.inspection.updatedAt }),
      });
      const data = await res.json();
      if (data.success) {
        setView(data.view);
      } else if (res.status === 409) {
        await load();
        setAccepted(false);
        setError(t('Le document vient d’être modifié : relisez-le avant d’approuver.', 'El documento acaba de cambiar: revísalo antes de aprobarlo.', 'The report has just changed: please review it before approving.'));
      } else {
        throw new Error();
      }
    } catch {
      setError(t('Envoi impossible. Réessayez.', 'No se ha podido enviar. Inténtalo de nuevo.', 'Could not send. Please try again.'));
    } finally {
      setSending(false);
    }
  };

  if (status !== 'ready' || !view) {
    return (
      <main className="max-w-md mx-auto px-4 py-24 text-center text-slate-600 font-semibold">
        {status === 'loading'
          ? t('Chargement…', 'Cargando…', 'Loading…')
          : t('Ce lien n’est pas valide. Demandez un nouveau lien à l’agence.', 'Este enlace no es válido. Pide uno nuevo a la agencia.', 'This link is not valid. Ask the agency for a new one.')}
      </main>
    );
  }

  const { inspection } = view;
  const { departure } = view;
  const isReturn = view.phase === 'return';
  const charges = inspection.charges;
  const money = (value: number) =>
    value.toLocaleString({ fr: 'fr-FR', es: 'es-ES', en: 'en-GB' }[lang], { style: 'currency', currency: 'EUR' });
  const previousDefects = INSPECTION_ZONES.filter((z) => departure?.zones[z.id]?.state === 'defect');
  const fuelText = (level?: number) => (level == null ? '—' : level === 8 ? t('Plein', 'Lleno', 'Full') : `${level}/8`);
  const numbers = defectNumbers(inspection.zones);
  const zonePhotos = (zone?: string) => inspection.photos.filter((p) => p.zone === zone);
  const checked = INSPECTION_ZONES.filter((z) => inspection.zones[z.id]);
  const date = (value: string) => new Date(value).toLocaleString({ fr: 'fr-FR', es: 'es-ES', en: 'en-GB' }[lang]);

  const photoGrid = (photos: Inspection['photos']) =>
    photos.length > 0 && (
      <div className="mt-2 grid grid-cols-3 gap-2">
        {photos.map((p) => (
          <a key={p.id} href={`${api}/photos/${p.id}`} target="_blank" rel="noopener noreferrer">
            <img src={`${api}/photos/${p.id}`} alt="" className="w-full aspect-[4/3] object-cover rounded-lg" />
          </a>
        ))}
      </div>
    );

  const card = 'bg-white rounded-3xl border border-slate-200 p-5 sm:p-6';

  return (
    <main className="max-w-2xl mx-auto w-full px-4 py-8 space-y-5">
      <header className="flex items-center justify-between gap-4">
        <span className="text-xl font-black tracking-tight">
          COSTA<span className="text-prime-500">PRIME</span>CARS
        </span>
        <LangSwitch />
      </header>

      <div className={card}>
        <h1 className="text-2xl font-black text-slate-900">
          {isReturn
            ? t('Retour du véhicule', 'Devolución del vehículo', 'Vehicle return')
            : t('État des lieux du véhicule', 'Revisión del vehículo', 'Vehicle inspection')}
        </h1>
        <p className="mt-2 text-sm font-bold text-slate-800">
          {d(view.vehicleName)} {view.registrationNumber && `• ${view.registrationNumber}`}
        </p>
        <p className="text-xs text-slate-500">
          {view.bookingNumber} • {view.customerName} • {view.pickupDate} → {view.dropoffDate}
        </p>
        <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
          <div className="bg-slate-50 rounded-xl p-3">
            <dt className="text-[11px] text-slate-400">{isReturn
                ? t('Kilométrage au retour', 'Kilómetros a la devolución', 'Mileage at return')
                : t('Kilométrage au départ', 'Kilómetros a la salida', 'Mileage at pick-up')}</dt>
            <dd className="font-black">{inspection.mileageKm != null ? `${inspection.mileageKm} km` : '—'}</dd>
          </div>
          <div className="bg-slate-50 rounded-xl p-3">
            <dt className="text-[11px] text-slate-400">{t('Carburant', 'Combustible', 'Fuel')}</dt>
            <dd className="font-black">{fuelText(inspection.fuelLevel)}</dd>
          </div>
        </dl>
        {departure && (
          <p className="mt-3 text-xs text-slate-500">
            {t('Au départ :', 'A la salida:', 'At pick-up:')} {departure.mileageKm != null ? `${departure.mileageKm} km` : '—'} • {fuelText(departure.fuelLevel)}
          </p>
        )}
      </div>

      <div className={card}>
        <InspectionDiagram zones={inspection.zones} previous={departure?.zones} />
        <p className="mt-3 text-center text-[11px] text-slate-500">
          {isReturn
            ? t('Avant en haut. Vert : rien de nouveau. Rouge : nouveau défaut. Orange : déjà présent au départ.', 'Parte delantera arriba. Verde: sin novedad. Rojo: daño nuevo. Naranja: ya presente a la salida.', 'Front at the top. Green: nothing new. Red: new damage. Orange: already there at pick-up.')
            : t('Avant en haut. Vert : sans défaut. Rouge : défaut. Gris : non relevé.', 'Parte delantera arriba. Verde: sin daños. Rojo: daño. Gris: sin revisar.', 'Front at the top. Green: no damage. Red: damage. Grey: not recorded.')}
        </p>
        <ul className="mt-4 divide-y divide-slate-100">
          {checked.map((z) => {
            const zone = inspection.zones[z.id];
            return (
              <li key={z.id} className="py-3">
                <div className="flex justify-between gap-3 text-sm">
                  <span className="font-bold text-slate-900">
                    {numbers.has(z.id) && `${numbers.get(z.id)}. `}
                    {t(...z.label)}
                  </span>
                  <span className={`font-bold ${zone.state === 'ok' ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {zone.state === 'ok' ? t('Sans défaut', 'Sin daños', 'No damage') : t('Défaut', 'Daño', 'Damage')}
                  </span>
                </div>
                {zone.note && <p className="text-xs text-slate-600 mt-1">{zone.note}</p>}
                {photoGrid(zonePhotos(z.id))}
              </li>
            );
          })}
        </ul>
      </div>

      {(inspection.notes || inspection.photos.some((p) => !p.zone || !inspection.zones[p.zone])) && (
        <div className={card}>
          <h2 className="text-sm font-black text-slate-900">{t('État général', 'Estado general', 'General condition')}</h2>
          {inspection.notes && <p className="text-sm text-slate-600 mt-1 whitespace-pre-line">{inspection.notes}</p>}
          {photoGrid(inspection.photos.filter((p) => !p.zone || !inspection.zones[p.zone]))}
        </div>
      )}

      {previousDefects.length > 0 && (
        <div className={card}>
          <h2 className="text-sm font-black text-slate-900">{t('Défauts déjà présents au départ', 'Daños ya presentes a la salida', 'Damage already there at pick-up')}</h2>
          <ul className="mt-2 space-y-3">
            {previousDefects.map((z) => (
              <li key={z.id} className="text-sm">
                <strong>{t(...z.label)}</strong> <span className="text-slate-600">{departure!.zones[z.id].note}</span>
                {photoGrid(departure!.photos.filter((p) => p.zone === z.id))}
              </li>
            ))}
          </ul>
        </div>
      )}

      {charges && (
        <div className={card}>
          <h2 className="text-sm font-black text-slate-900">{t('Décompte de fin de contrat', 'Liquidación final', 'Final statement')}</h2>
          <p className="mt-1 text-xs text-slate-500">
            {t('Kilomètres parcourus', 'Kilómetros recorridos', 'Distance driven')}: {charges.drivenKm ?? '—'} • {t('inclus', 'incluidos', 'included')}: {charges.includedKm}
          </p>
          <dl className="mt-3 text-sm divide-y divide-slate-100">
            {(
              [
                [`${t('Kilomètres en plus', 'Kilómetros extra', 'Extra kilometres')} (${charges.extraKm} × ${money(charges.extraKmPrice)})`, charges.extraKmAmount],
                [t('Carburant', 'Combustible', 'Fuel'), charges.fuelAmount],
                [t('Nettoyage', 'Limpieza', 'Cleaning'), charges.cleaningAmount],
                [t('Dégâts', 'Daños', 'Damage'), charges.damageAmount],
                [t('Autres', 'Otros', 'Other'), charges.otherAmount],
              ] as const
            )
              .filter(([, value]) => value > 0)
              .map(([label, value]) => (
                <div key={label} className="flex justify-between gap-3 py-2">
                  <dt className="text-slate-600">{label}</dt>
                  <dd className="font-bold">{money(value)}</dd>
                </div>
              ))}
            <div className="flex justify-between gap-3 py-2 text-base font-black">
              <dt>{t('Total à régler', 'Total a pagar', 'Total due')}</dt>
              <dd>{money(charges.total)}</dd>
            </div>
          </dl>
          {charges.note && <p className="mt-2 text-xs text-slate-600 whitespace-pre-line">{charges.note}</p>}
        </div>
      )}

      {inspection.approval ? (
        <div className="bg-emerald-50 border border-emerald-200 rounded-3xl p-5 flex items-start gap-3 text-emerald-800">
          <CheckCircle2 className="w-6 h-6 shrink-0" />
          <p className="text-sm font-bold">
            {t('Approuvé par', 'Aprobado por', 'Approved by')} {inspection.approval.name} — {date(inspection.approval.at)}
          </p>
        </div>
      ) : (
        <form onSubmit={submit} className={`${card} space-y-3`}>
          <h2 className="text-sm font-black text-slate-900">{t('Votre approbation', 'Tu aprobación', 'Your approval')}</h2>
          <label className="flex items-start gap-2 text-sm text-slate-700 cursor-pointer">
            <input type="checkbox" required checked={accepted} onChange={(e) => setAccepted(e.target.checked)} className="mt-0.5 w-4 h-4 accent-prime-500" />
            {isReturn
              ? t('Je confirme l’état du véhicule au retour et le décompte ci-dessus, qui terminent mon contrat. Sans accord, je ne valide pas et je contacte l’agence.', 'Confirmo el estado del vehículo a la devolución y la liquidación anterior, que cierran mi contrato. Si no estoy de acuerdo, no valido y contacto con la agencia.', 'I confirm the condition at return and the statement above, which close my contract. If I disagree, I do not approve and I contact the agency.')
              : t('J’ai vérifié le véhicule et je confirme l’état décrit ci-dessus.', 'He revisado el vehículo y confirmo el estado descrito.', 'I have checked the vehicle and confirm the condition described above.')}
          </label>
          <input
            type="text"
            required
            minLength={3}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t('Votre nom et prénom', 'Tu nombre y apellidos', 'Your full name')}
            aria-label={t('Votre nom et prénom', 'Tu nombre y apellidos', 'Your full name')}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-semibold outline-none focus:ring-2 focus:ring-prime-500"
          />
          <button
            type="submit"
            disabled={sending}
            className="w-full rounded-xl bg-gradient-to-r from-prime-500 to-prime-600 text-white font-extrabold py-4 disabled:opacity-50 cursor-pointer"
          >
            {isReturn
              ? t('J’approuve le retour', 'Apruebo la devolución', 'I approve the return')
              : t('J’approuve l’état des lieux', 'Apruebo la revisión', 'I approve the inspection')}
          </button>
        </form>
      )}
      {error && <p role="alert" className="text-sm font-bold text-rose-600">{error}</p>}
    </main>
  );
}
