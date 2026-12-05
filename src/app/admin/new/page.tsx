'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Booking, Customer, SeasonConfig, Vehicle } from '@/types';
import { EXTRA_SERVICES, LOCATIONS } from '@/lib/data';
import { defaultLocationId, locationRegion, REGION_LABELS, vehicleRegion } from '@/lib/regions';
import {
  CHARTER_FORMULA_INFO,
  CharterFormula,
  DEFAULT_SEASON_CONFIG,
  getCharterPrice,
  getVehicleEffectiveRate,
  isCharterVehicle,
} from '@/lib/pricing';
import BookingModal from '@/components/BookingModal';

const field = 'w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm font-semibold outline-none focus:ring-2 focus:ring-prime-500 focus:bg-white';
const INSURANCE = { basic: ['Basique', 0], comfort: ['Confort', 12], premium: ['Zéro Franchise VIP', 20] } as const;
const round = (n: number) => Math.round(n * 100) / 100;

const Label = ({ title, children, wide }: { title: string; children: React.ReactNode; wide?: boolean }) => (
  <label className={`block ${wide ? 'sm:col-span-2' : ''}`}>
    <span className="block mb-1 text-xs font-bold text-slate-500">{title}</span>
    {children}
  </label>
);

const Card = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-6">
    <h2 className="mb-4 text-lg font-black text-slate-900">{title}</h2>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">{children}</div>
  </section>
);

const EMPTY_CLIENT = { customerName: '', customerPhone: '', customerEmail: '', customerCountry: '', drivingLicenseNumber: '' };

export default function NewBookingPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [seasonConfig, setSeasonConfig] = useState<SeasonConfig>(DEFAULT_SEASON_CONFIG);

  const today = new Date().toLocaleDateString('en-CA');
  const [vehicleId, setVehicleId] = useState('');
  const [pickupDate, setPickupDate] = useState(today);
  const [dropoffDate, setDropoffDate] = useState(today);
  const [pickupTime, setPickupTime] = useState('10:00');
  const [dropoffTime, setDropoffTime] = useState('10:00');
  const [pickupId, setPickupId] = useState('');
  const [dropoffId, setDropoffId] = useState('');
  const [formula, setFormula] = useState<CharterFormula>('4h');
  const [insurance, setInsurance] = useState<keyof typeof INSURANCE>('basic');
  const [extraIds, setExtraIds] = useState<string[]>([]);
  const [client, setClient] = useState(EMPTY_CLIENT);
  const [flightNumber, setFlightNumber] = useState('');
  const [notes, setNotes] = useState('');
  const [customTotal, setCustomTotal] = useState('');
  const [status, setStatus] = useState('confirmed');
  const [paymentStatus, setPaymentStatus] = useState('unpaid');
  const [sendEmail, setSendEmail] = useState(false);
  const [lang, setLang] = useState('fr');

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [created, setCreated] = useState<{ booking: Booking; emailSent: boolean; asked: boolean } | null>(null);
  const [showBooking, setShowBooking] = useState(false);

  useEffect(() => {
    const load = async (url: string) => (await fetch(url)).json();
    load('/api/vehicles').then((d) => d.success && setVehicles(d.vehicles.filter((v: Vehicle) => v.status !== 'hidden')));
    load('/api/customers').then((d) => d.success && setCustomers(d.customers));
  }, []);

  useEffect(() => {
    if (!vehicleId) return;
    fetch(`/api/vehicles/${vehicleId}`)
      .then((res) => res.json())
      .then((d) => d.seasonConfig && setSeasonConfig(d.seasonConfig))
      .catch(() => {});
  }, [vehicleId]);

  const vehicle = vehicles.find((v) => v.id === vehicleId);
  const isBoat = vehicle?.type === 'boat';
  const charter = !!vehicle && isCharterVehicle(vehicle);
  const region = vehicle ? vehicleRegion(vehicle) : 'costa';
  const places = LOCATIONS.filter((l) => locationRegion(l) === region);
  const defaultPlace = isBoat && region === 'costa' ? 'puerto-marina' : defaultLocationId(region);
  const placeFor = (id: string) => places.find((l) => l.id === id) ?? places.find((l) => l.id === defaultPlace) ?? places[0];
  const pickup = placeFor(pickupId);
  const dropoff = placeFor(dropoffId || pickup.id);

  const endDate = charter ? pickupDate : dropoffDate < pickupDate ? pickupDate : dropoffDate;
  const days = charter ? 1 : Math.max(1, Math.round((Date.parse(endDate) - Date.parse(pickupDate)) / 86_400_000));
  const rental = !vehicle
    ? 0
    : charter
    ? getCharterPrice(vehicle, formula)
    : round(getVehicleEffectiveRate(vehicle, pickupDate, seasonConfig).dailyRate * days);
  const insurancePrice = isBoat ? 0 : INSURANCE[insurance][1] * days;
  const applicable = EXTRA_SERVICES.filter((e) => !vehicle || !e.applicableTo || e.applicableTo.includes(vehicle.type));
  const extras = applicable.filter((e) => extraIds.includes(e.id));
  const extrasPrice = extras.reduce((sum, e) => sum + (e.priceType === 'per_day' ? e.price * days : e.price), 0);
  const computed = round(rental + insurancePrice + extrasPrice);
  const total = customTotal === '' ? computed : Math.max(0, Number(customTotal) || 0);

  const chooseCustomer = (id: string) => {
    const c = customers.find((x) => x.id === id);
    setClient(
      c
        ? { customerName: c.name, customerPhone: c.phone, customerEmail: c.email, customerCountry: c.country, drivingLicenseNumber: c.licenseNumber ?? '' }
        : EMPTY_CLIENT
    );
  };

  const input = (key: keyof typeof EMPTY_CLIENT, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <input className={field} value={client[key]} onChange={(e) => setClient({ ...client, [key]: e.target.value })} {...props} />
  );

  const save = async (force = false) => {
    if (!vehicle) return;
    setSaving(true);
    setError('');
    // Prix fixé à la main : le détail doit rester cohérent avec le total
    const detail =
      total >= insurancePrice + extrasPrice
        ? { rentalPrice: round(total - insurancePrice - extrasPrice), insurancePrice, extrasPrice }
        : { rentalPrice: total, insurancePrice: 0, extrasPrice: 0 };
    try {
      const res = await fetch('/api/admin/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vehicleId,
          pickupDate,
          dropoffDate: endDate,
          pickupTime,
          dropoffTime,
          pickupLocation: pickup.name,
          dropoffLocation: dropoff.name,
          ...detail,
          totalPrice: total,
          ...client,
          flightNumber,
          status,
          paymentStatus,
          insuranceType: isBoat ? 'basic' : insurance,
          extras: extras.map(({ id, name, price }) => ({ id, name, price })),
          notes: charter ? `Formule Charter ${CHARTER_FORMULA_INFO[formula].label}${notes ? ' • ' + notes : ''}` : notes,
          sendEmail,
          lang,
          force,
        }),
      });
      const data = await res.json();
      if (res.status === 409 && !force) {
        if (confirm(`${data.error} :\n\n${data.conflicts.join('\n')}\n\nEnregistrer quand même ?`)) return await save(true);
        return;
      }
      if (!data.success) throw new Error(data.error);
      setCreated({ booking: data.booking, emailSent: data.emailSent, asked: sendEmail && !!client.customerEmail });
      window.scrollTo(0, 0);
    } catch (err: any) {
      setError(err.message || 'Enregistrement impossible');
    } finally {
      setSaving(false);
    }
  };

  if (created) {
    const { booking, emailSent, asked } = created;
    return (
      <div className="max-w-xl mx-auto bg-white rounded-3xl border border-slate-200 shadow-sm p-8 text-center space-y-4">
        <h1 className="text-2xl font-black text-slate-900">Réservation enregistrée</h1>
        <p className="text-3xl font-black text-prime-600">{booking.bookingNumber}</p>
        <p className="text-sm text-slate-600">
          {booking.customerName} • {booking.vehicle?.name} • {booking.totalPrice} €
        </p>
        {asked && (
          <p className={`text-sm font-bold ${emailSent ? 'text-emerald-700' : 'text-rose-700'}`}>
            {emailSent ? 'E-mail envoyé au client.' : 'L’e-mail n’a pas pu être envoyé au client.'}
          </p>
        )}
        <div className="flex flex-wrap justify-center gap-2 text-sm font-bold">
          <button type="button" onClick={() => setShowBooking(true)} className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-prime-500 to-prime-600 text-white">
            Voir la fiche
          </button>
          <button type="button" onClick={() => window.location.reload()} className="px-4 py-2.5 rounded-xl bg-slate-900 text-white">
            Nouvelle réservation
          </button>
          <Link href="/admin/calendar" className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-800">
            Calendrier
          </Link>
        </div>
        {showBooking && (
          <BookingModal
            booking={booking}
            onClose={() => setShowBooking(false)}
            onUpdated={(_, changes) => setCreated({ ...created, booking: { ...booking, ...changes } })}
          />
        )}
      </div>
    );
  }

  return (
    <form
      className="space-y-6 max-w-4xl"
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      <div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Créer une Réservation</h1>
        <p className="text-sm text-slate-500 mt-1">Pour un client au téléphone, au comptoir ou une connaissance.</p>
      </div>

      <Card title="1. Véhicule et dates">
        <Label title="Véhicule ou bateau *" wide>
          <select required className={field} value={vehicleId} onChange={(e) => { setVehicleId(e.target.value); setExtraIds([]); setCustomTotal(''); }}>
            <option value="">Choisir…</option>
            {(['costa', 'brussels'] as const).map((r) => {
              const list = vehicles.filter((v) => vehicleRegion(v) === r);
              return list.length ? (
                <optgroup key={r} label={REGION_LABELS[r]}>
                  {list.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name}
                      {v.registrationNumber ? ` (${v.registrationNumber})` : ''}
                      {v.status === 'maintenance' ? ' - en entretien' : ''}
                    </option>
                  ))}
                </optgroup>
              ) : null;
            })}
          </select>
        </Label>

        <Label title={charter ? 'Date de sortie *' : 'Départ *'}>
          <input type="date" required className={field} value={pickupDate} onChange={(e) => setPickupDate(e.target.value)} />
        </Label>
        <Label title="Heure de départ *">
          <input type="time" required className={field} value={pickupTime} onChange={(e) => setPickupTime(e.target.value)} />
        </Label>
        {!charter && (
          <Label title="Retour *">
            <input type="date" required min={pickupDate} className={field} value={endDate} onChange={(e) => setDropoffDate(e.target.value)} />
          </Label>
        )}
        <Label title="Heure de retour *">
          <input type="time" required className={field} value={dropoffTime} onChange={(e) => setDropoffTime(e.target.value)} />
        </Label>

        {([['Lieu de prise en charge', pickup.id, setPickupId], ['Lieu de retour', dropoff.id, setDropoffId]] as const).map(
          ([title, value, set]) => (
            <Label key={title} title={title}>
              <select className={field} value={value} onChange={(e) => set(e.target.value)}>
                {places.map((l) => (
                  <option key={l.id} value={l.id}>{l.name}</option>
                ))}
              </select>
            </Label>
          )
        )}

        {charter && (
          <Label title="Formule">
            <select className={field} value={formula} onChange={(e) => setFormula(e.target.value as CharterFormula)}>
              {(['4h', '8h'] as const).map((f) => (
                <option key={f} value={f}>{CHARTER_FORMULA_INFO[f].label}</option>
              ))}
            </select>
          </Label>
        )}
        {!isBoat && (
          <Label title="Assurance">
            <select className={field} value={insurance} onChange={(e) => setInsurance(e.target.value as keyof typeof INSURANCE)}>
              {Object.entries(INSURANCE).map(([key, [name, price]]) => (
                <option key={key} value={key}>{name}{price ? ` (+${price} €/jour)` : ''}</option>
              ))}
            </select>
          </Label>
        )}
        {vehicle && applicable.length > 0 && (
          <div className="sm:col-span-2 flex flex-wrap gap-2">
            {applicable.map((e) => (
              <label key={e.id} className="flex items-center gap-2 text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 cursor-pointer">
                <input
                  type="checkbox"
                  className="accent-prime-500"
                  checked={extraIds.includes(e.id)}
                  onChange={() => setExtraIds(extraIds.includes(e.id) ? extraIds.filter((x) => x !== e.id) : [...extraIds, e.id])}
                />
                {e.name} ({e.price} €{e.priceType === 'per_day' ? '/jour' : ''})
              </label>
            ))}
          </div>
        )}
      </Card>

      <Card title="2. Client">
        {customers.length > 0 && (
          <Label title="Client déjà enregistré" wide>
            <select className={field} defaultValue="" onChange={(e) => chooseCustomer(e.target.value)}>
              <option value="">Nouveau client</option>
              {[...customers].sort((a, b) => a.name.localeCompare(b.name, 'fr')).map((c) => (
                <option key={c.id} value={c.id}>{c.name} • {c.phone}</option>
              ))}
            </select>
          </Label>
        )}
        <Label title="Nom et prénom *">{input('customerName', { required: true })}</Label>
        <Label title="Téléphone *">{input('customerPhone', { required: true, type: 'tel' })}</Label>
        <Label title="E-mail (facultatif)">{input('customerEmail', { type: 'email' })}</Label>
        <Label title="Pays">{input('customerCountry')}</Label>
        {!isBoat && <Label title="Numéro de permis">{input('drivingLicenseNumber')}</Label>}
        {!isBoat && (
          <Label title="Numéro de vol">
            <input className={field} value={flightNumber} onChange={(e) => setFlightNumber(e.target.value)} />
          </Label>
        )}
        <Label title="Remarques" wide>
          <textarea rows={2} className={field} value={notes} onChange={(e) => setNotes(e.target.value)} />
        </Label>
      </Card>

      <Card title="3. Prix et validation">
        <Label title={`Prix total en € (calculé : ${computed} €)`}>
          <input
            type="number"
            min="0"
            step="0.01"
            className={field}
            placeholder={String(computed)}
            value={customTotal}
            onChange={(e) => setCustomTotal(e.target.value)}
          />
          <span className="block mt-1 text-[11px] text-slate-400">Laissez vide pour le prix calculé, ou saisissez votre prix.</span>
        </Label>
        <Label title="Paiement">
          <select className={field} value={paymentStatus} onChange={(e) => setPaymentStatus(e.target.value)}>
            <option value="unpaid">À régler</option>
            <option value="deposit_paid">Acompte payé</option>
            <option value="fully_paid">Payé</option>
          </select>
        </Label>
        <Label title="Statut">
          <select className={field} value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="confirmed">Confirmée</option>
            <option value="pending">En attente</option>
          </select>
        </Label>
        <div className="space-y-2 self-end">
          <label className="flex items-center gap-2 text-sm font-bold cursor-pointer">
            <input type="checkbox" className="accent-prime-500 w-4 h-4" checked={sendEmail} disabled={!client.customerEmail} onChange={(e) => setSendEmail(e.target.checked)} />
            Envoyer le récapitulatif par e-mail au client
          </label>
          {sendEmail && (
            <select aria-label="Langue de l’e-mail" className={field} value={lang} onChange={(e) => setLang(e.target.value)}>
              <option value="fr">En français</option>
              <option value="es">En espagnol</option>
              <option value="en">En anglais</option>
            </select>
          )}
        </div>
      </Card>

      {error && <p role="alert" className="text-sm font-bold text-rose-700">{error}</p>}

      <div className="bg-dark-900 text-white rounded-3xl p-5 flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm font-bold">
          Total{charter ? '' : ` pour ${days} jour(s)`} : <span className="text-2xl font-black text-prime-500">{total} €</span>
        </p>
        <button
          type="submit"
          disabled={saving || !vehicle}
          className="px-6 py-3 rounded-xl bg-gradient-to-r from-prime-500 to-prime-600 text-white font-black text-sm disabled:opacity-50"
        >
          {saving ? 'Enregistrement…' : 'Enregistrer la réservation'}
        </button>
      </div>
    </form>
  );
}
