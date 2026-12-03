'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, useRouter } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Vehicle, InsuranceOption, SeasonConfig } from '@/types';
import { EXTRA_SERVICES, LOCATIONS } from '@/lib/data';
import {
  DEFAULT_SEASON_CONFIG,
  SEASON_INFO,
  getVehicleEffectiveRate,
  CHARTER_FORMULA_INFO,
  CHARTER_INCLUDED,
  CharterFormula,
  getCharterRates,
  getCharterPrice,
  isCharterVehicle,
} from '@/lib/pricing';
import {
  ShieldCheck,
  Calendar,
  MapPin,
  Clock,
  Car,
  Anchor,
  Check,
  CreditCard,
  Lock,
  ArrowRight,
  AlertCircle,
  FileCheck2,
} from 'lucide-react';

export default function BookingPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();

  const vehicleId = params.vehicleId as string;
  const daysParam = parseInt(searchParams.get('days') || '5', 10);
  const pickupParam = searchParams.get('pickup') || 'malaga-airport';
  const dropoffParam = searchParams.get('dropoff') || 'malaga-airport';
  const startParam = searchParams.get('start') || new Date().toISOString().split('T')[0];
  const endParam =
    searchParams.get('end') ||
    new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [seasonConfig, setSeasonConfig] = useState<SeasonConfig>(DEFAULT_SEASON_CONFIG);
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Tunnel de réservation
  const discountParam = parseInt(searchParams.get('discount') || '0', 10);
  const [charterFormula, setCharterFormula] = useState<CharterFormula>(
    searchParams.get('formula') === '8h' ? '8h' : '4h'
  );
  const [selectedInsurance, setSelectedInsurance] = useState<InsuranceOption>('comfort');
  const [selectedExtras, setSelectedExtras] = useState<string[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<'card_online' | 'on_arrival'>(
    discountParam === 15 ? 'card_online' : 'card_online'
  );

  // Coordonnées client
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerCountry, setCustomerCountry] = useState('France');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [flightNumber, setFlightNumber] = useState('');
  const [notes, setNotes] = useState('');

  // Coordonnées carte de paiement (Simulation passerelle)
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [cardHolder, setCardHolder] = useState('');

  // Statut soumission
  const [submitting, setSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<any | null>(null);

  // Charger les données du véhicule
  useEffect(() => {
    async function loadVehicle() {
      try {
        const res = await fetch(`/api/vehicles/${vehicleId}`);
        const data = await res.json();
        if (data.success && data.vehicle) {
          setVehicle(data.vehicle);
          if (data.seasonConfig) {
            setSeasonConfig(data.seasonConfig);
          }
        } else {
          setError('Véhicule introuvable.');
        }
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadVehicle();
  }, [vehicleId]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col justify-between">
        <Header />
        <div className="py-24 text-center">
          <div className="w-12 h-12 border-4 border-prime-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-600 font-bold">Préparation de votre réservation...</p>
        </div>
        <Footer />
      </div>
    );
  }

  if (error || !vehicle) {
    return (
      <div className="min-h-screen flex flex-col justify-between">
        <Header />
        <div className="max-w-md mx-auto py-24 px-4 text-center">
          <AlertCircle className="w-16 h-16 text-rose-500 mx-auto mb-4" />
          <h2 className="text-2xl font-black text-slate-800">Véhicule non trouvé</h2>
          <p className="text-slate-600 mt-2">Le véhicule demandé n'est pas disponible ou a été déplacé.</p>
          <button
            onClick={() => router.push('/')}
            className="mt-6 bg-prime-500 text-white px-6 py-3 rounded-xl font-bold"
          >
            Retour à l'accueil
          </button>
        </div>
        <Footer />
      </div>
    );
  }

  // Calculs des prix selon la saison active
  const isCharter = isCharterVehicle(vehicle);
  const charterRates = getCharterRates(vehicle);
  const totalDays = isCharter ? 1 : Math.max(1, daysParam);
  const { dailyRate: seasonBaseRate, season } = getVehicleEffectiveRate(
    vehicle,
    startParam,
    seasonConfig
  );
  const seasonMeta = SEASON_INFO[season];
  const effectiveDailyRate = isCharter
    ? getCharterPrice(vehicle, charterFormula)
    : paymentMethod === 'card_online'
    ? Math.round(seasonBaseRate * 0.85 * 100) / 100
    : seasonBaseRate;
  const baseRentalPrice = isCharter
    ? effectiveDailyRate
    : Math.round(effectiveDailyRate * totalDays * 100) / 100;

  const insuranceDailyPrice = isCharter
    ? 0
    : selectedInsurance === 'premium'
    ? 20
    : selectedInsurance === 'comfort'
    ? 12
    : 0;
  const totalInsurancePrice = insuranceDailyPrice * totalDays;

  const applicableExtras = EXTRA_SERVICES.filter((extra) =>
    extra.applicableTo ? extra.applicableTo.includes(vehicle.type) : true
  );

  const totalExtrasPrice = selectedExtras.reduce((sum, extraId) => {
    const extra = applicableExtras.find((e) => e.id === extraId);
    if (!extra) return sum;
    return sum + (extra.priceType === 'per_day' ? extra.price * totalDays : extra.price);
  }, 0);

  const grandTotal = baseRentalPrice + totalInsurancePrice + totalExtrasPrice;
  // Charter : acompte (50 %) à régler en ligne, solde avant le départ
  const amountDueNow = isCharter
    ? Math.round((grandTotal * charterRates.depositPercent) / 100)
    : grandTotal;
  const balanceLater = grandTotal - amountDueNow;

  const pickupLocationObj = LOCATIONS.find((l) => l.id === pickupParam) || LOCATIONS[0];
  const dropoffLocationObj = LOCATIONS.find((l) => l.id === dropoffParam) || LOCATIONS[0];

  const toggleExtra = (extraId: string) => {
    if (selectedExtras.includes(extraId)) {
      setSelectedExtras(selectedExtras.filter((id) => id !== extraId));
    } else {
      setSelectedExtras([...selectedExtras, extraId]);
    }
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      // 1. Si paiement par carte en ligne sélectionné, simuler le passage passerelle
      if (paymentMethod === 'card_online') {
        const payRes = await fetch('/api/payment/simulate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            cardNumber,
            expiry: cardExpiry,
            cvc: cardCvc,
            amount: amountDueNow,
            bookingNumber: 'TEMP',
          }),
        });
        const payData = await payRes.json();
        if (!payData.success) {
          alert(`Erreur de paiement : ${payData.error}`);
          setSubmitting(false);
          return;
        }
      }

      // 2. Créer la réservation dans la base de données
      const bookingPayload = {
        vehicleId: vehicle.id,
        vehicleType: vehicle.type,
        pickupLocation: pickupLocationObj.name,
        dropoffLocation: dropoffLocationObj.name,
        pickupDate: startParam,
        dropoffDate: endParam,
        pickupTime: '10:00',
        dropoffTime: '10:00',
        totalDays,
        rentalPrice: baseRentalPrice,
        insurancePrice: totalInsurancePrice,
        extrasPrice: totalExtrasPrice,
        totalPrice: grandTotal,
        customerName,
        customerEmail,
        customerPhone,
        customerCountry,
        drivingLicenseNumber: licenseNumber,
        flightNumber,
        status: 'confirmed',
        paymentStatus:
          paymentMethod === 'card_online'
            ? isCharter
              ? 'deposit_paid'
              : 'fully_paid'
            : 'unpaid',
        paymentMethod,
        insuranceType: selectedInsurance,
        extras: selectedExtras.map((id) => {
          const item = applicableExtras.find((e) => e.id === id);
          return { id, name: item?.name || id, price: item?.price || 0 };
        }),
        notes: isCharter
          ? `Formule Charter ${CHARTER_FORMULA_INFO[charterFormula].label} • Acompte ${charterRates.depositPercent}% : ${amountDueNow}€ • Solde avant départ : ${balanceLater}€${notes ? ' • ' + notes : ''}`
          : notes,
      };

      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bookingPayload),
      });

      const data = await res.json();
      if (data.success && data.booking) {
        setConfirmedBooking(data.booking);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        alert(data.error || 'Erreur lors de la réservation');
      }
    } catch (err: any) {
      alert(`Erreur : ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  // VUE DE CONFIRMATION
  if (confirmedBooking) {
    return (
      <div className="min-h-screen flex flex-col justify-between bg-slate-50">
        <Header />
        <div className="max-w-3xl mx-auto py-16 px-4">
          <div className="bg-white rounded-3xl p-8 sm:p-12 shadow-2xl border border-emerald-100 text-center space-y-6">
            <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
              <FileCheck2 className="w-10 h-10" />
            </div>

            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full">
                Réservation Confirmée
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-slate-900 mt-2">
                Merci {confirmedBooking.customerName} !
              </h2>
              <p className="text-slate-600 mt-1">
                Votre réservation a été enregistrée avec succès. Un bon récapitulatif vous a été envoyé à{' '}
                <strong className="text-slate-900">{confirmedBooking.customerEmail}</strong>.
              </p>
            </div>

            {/* Numéro de réservation */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl max-w-sm mx-auto">
              <span className="text-xs text-slate-500 uppercase font-semibold">Numéro de dossier</span>
              <p className="text-2xl font-black text-prime-600">{confirmedBooking.bookingNumber}</p>
            </div>

            {/* Détails express */}
            <div className="bg-slate-50/70 p-6 rounded-2xl border border-slate-100 text-left space-y-3 text-sm">
              <div className="flex justify-between border-b pb-2">
                <span className="text-slate-500">Véhicule réservé :</span>
                <span className="font-bold text-slate-900">{vehicle.name}</span>
              </div>
              <div className="flex justify-between border-b pb-2">
                <span className="text-slate-500">Prise en charge :</span>
                <span className="font-bold text-slate-900">{confirmedBooking.pickupLocation}</span>
              </div>
              <div className="flex justify-between border-b pb-2">
                <span className="text-slate-500">Dates :</span>
                <span className="font-bold text-slate-900">
                  Du {confirmedBooking.pickupDate} au {confirmedBooking.dropoffDate} ({confirmedBooking.totalDays} jours)
                </span>
              </div>
              <div className="flex justify-between border-b pb-2">
                <span className="text-slate-500">Paiement :</span>
                <span className="font-bold text-emerald-600">
                  {confirmedBooking.paymentStatus === 'fully_paid'
                    ? 'Payé en ligne par carte (Total : ' + confirmedBooking.totalPrice + '€)'
                    : 'À régler à l’arrivée (' + confirmedBooking.totalPrice + '€)'}
                </span>
              </div>
            </div>

            <div className="pt-4 flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => window.print()}
                className="bg-slate-900 text-white font-bold py-3.5 px-6 rounded-xl hover:bg-slate-800 transition-colors"
              >
                Imprimer le bon de réservation
              </button>
              <button
                onClick={() => router.push('/')}
                className="bg-prime-500 text-white font-bold py-3.5 px-6 rounded-xl hover:bg-prime-600 transition-colors"
              >
                Retour à l’accueil
              </button>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col justify-between bg-slate-50">
      <Header />

      <main className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="mb-8">
          <span className="text-xs font-bold uppercase tracking-widest text-prime-600 bg-prime-100 px-3 py-1 rounded-full">
            Étape 2 sur 2 • Finalisation
          </span>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight mt-2">
            Réservation : {vehicle.name}
          </h1>
          <p className="text-slate-600 text-sm mt-1">
            Complétez vos options, vos coordonnées et choisissez votre mode de règlement.
          </p>
        </div>

        <form onSubmit={handleBookingSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* GAUCHE : Options, Assurances & Coordonnées (2 cols) */}
          <div className="lg:col-span-2 space-y-8">
            {/* 1. Choix de la formule Yacht (Charter 4h / 8h) ou de l'Assurance (véhicules) */}
            {isCharter && (
              <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80 space-y-5">
                <div>
                  <h3 className="text-lg font-black text-slate-900">1. Choisissez Votre Formule</h3>
                  <p className="text-xs text-slate-500">
                    Skipper, carburant, boissons et paddle surf sont inclus dans chaque formule.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {(['4h', '8h'] as CharterFormula[]).map((f) => {
                    const price = getCharterPrice(vehicle, f);
                    const active = charterFormula === f;
                    return (
                      <div
                        key={f}
                        onClick={() => setCharterFormula(f)}
                        className={`p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                          active
                            ? 'border-prime-500 bg-prime-50/40 shadow-sm'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-baseline justify-between">
                          <span className="font-black text-slate-900">
                            {f === '4h' ? '4 heures' : '8 heures'}
                          </span>
                          <span className="text-2xl font-black text-prime-500">{price}€</span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">
                          {CHARTER_FORMULA_INFO[f].label}
                        </p>
                        <p className="text-[11px] font-semibold text-emerald-600 mt-1">
                          {CHARTER_FORMULA_INFO[f].subtitle}
                        </p>
                      </div>
                    );
                  })}
                </div>

                <div className="bg-[#f8f9fa] border border-slate-200/80 rounded-2xl p-4">
                  <span className="text-[11px] font-black uppercase tracking-wider text-slate-500 block mb-2">
                    Inclus dans le prix
                  </span>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-xs font-semibold text-slate-700">
                    {CHARTER_INCLUDED.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-prime-500 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="text-[11px] text-slate-400 mt-3">
                    Carburant supplémentaire au-delà du forfait : {charterRates.extraFuelPerHour}€ / heure.
                  </p>
                </div>

                <div className="flex items-start gap-2 bg-emerald-50 border border-emerald-100 text-emerald-800 text-xs rounded-xl p-3">
                  <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    <strong>Réservation simple :</strong> un acompte de {charterRates.depositPercent} % garantit votre date. Le solde est à régler avant le départ.
                  </span>
                </div>
              </div>
            )}

            {!isCharter && (
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-prime-100 text-prime-600 rounded-2xl">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900">1. Choisissez Votre Formule d’Assurance</h3>
                  <p className="text-xs text-slate-500">Roulez en toute tranquillité sur toute la Costa del Sol.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Basique */}
                <div
                  onClick={() => setSelectedInsurance('basic')}
                  className={`p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                    selectedInsurance === 'basic'
                      ? 'border-prime-500 bg-prime-50/40 shadow-sm'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <span className="font-bold text-sm text-slate-900">Formule Basique</span>
                    <span className="text-xs font-bold text-slate-500">Inclus</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-2">Franchise standard ({vehicle.deposit}€)</p>
                  <ul className="mt-3 space-y-1 text-[11px] text-slate-600">
                    <li className="flex items-center gap-1">
                      <Check className="w-3 h-3 text-emerald-500" /> Responsabilité civile
                    </li>
                    <li className="flex items-center gap-1">
                      <Check className="w-3 h-3 text-emerald-500" /> Couverture vol & collision
                    </li>
                  </ul>
                </div>

                {/* Confort (Recommandé) */}
                <div
                  onClick={() => setSelectedInsurance('comfort')}
                  className={`p-4 rounded-2xl border-2 cursor-pointer transition-all relative ${
                    selectedInsurance === 'comfort'
                      ? 'border-prime-500 bg-prime-50/50 shadow-md'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <span className="absolute -top-2.5 right-4 bg-prime-500 text-white text-[10px] font-black uppercase px-2 py-0.5 rounded-full">
                    Populaire
                  </span>
                  <div className="flex justify-between items-start">
                    <span className="font-bold text-sm text-slate-900">Formule Confort</span>
                    <span className="text-xs font-bold text-prime-600">+12€ / jour</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-2">Franchise réduite de 50%</p>
                  <ul className="mt-3 space-y-1 text-[11px] text-slate-600">
                    <li className="flex items-center gap-1">
                      <Check className="w-3 h-3 text-emerald-500" /> Bris de glace & optiques
                    </li>
                    <li className="flex items-center gap-1">
                      <Check className="w-3 h-3 text-emerald-500" /> Dépôt de garantie réduit
                    </li>
                  </ul>
                </div>

                {/* Premium Zéro Franchise */}
                <div
                  onClick={() => setSelectedInsurance('premium')}
                  className={`p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                    selectedInsurance === 'premium'
                      ? 'border-prime-500 bg-prime-50/50 shadow-md'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <span className="font-bold text-sm text-slate-900">Zéro Franchise VIP</span>
                    <span className="text-xs font-bold text-prime-600">+20€ / jour</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-2">0€ de Franchise & Sérénité Totale</p>
                  <ul className="mt-3 space-y-1 text-[11px] text-slate-600">
                    <li className="flex items-center gap-1">
                      <Check className="w-3 h-3 text-emerald-500" /> Roues, pneus & bas de caisse
                    </li>
                    <li className="flex items-center gap-1">
                      <Check className="w-3 h-3 text-emerald-500" /> Aucun dépôt bloqué
                    </li>
                    <li className="flex items-center gap-1">
                      <Check className="w-3 h-3 text-emerald-500" /> Assistance prioritaire 24/7
                    </li>
                  </ul>
                </div>
              </div>
            </div>
            )}

            {/* 2. Options & Services Additionnels */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80">
              <h3 className="text-lg font-black text-slate-900 mb-1">2. Options & Équipements</h3>
              <p className="text-xs text-slate-500 mb-5">Ajoutez les extras de votre choix pour votre séjour.</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {applicableExtras.map((extra) => {
                  const isChecked = selectedExtras.includes(extra.id);
                  const priceLabel =
                    extra.priceType === 'per_day' ? `+${extra.price}€ / jour` : `+${extra.price}€ fixe`;

                  return (
                    <div
                      key={extra.id}
                      onClick={() => toggleExtra(extra.id)}
                      className={`p-4 rounded-2xl border cursor-pointer flex items-center justify-between transition-all ${
                        isChecked ? 'border-prime-500 bg-prime-50/30' : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="pr-2">
                        <h4 className="font-bold text-sm text-slate-900">{extra.name}</h4>
                        <p className="text-xs text-slate-500 mt-0.5">{extra.description}</p>
                        <span className="text-xs font-bold text-prime-600 mt-1 inline-block">
                          {priceLabel}
                        </span>
                      </div>
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => {}}
                        className="w-5 h-5 text-prime-500 rounded focus:ring-prime-500 shrink-0"
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 3. Coordonnées Conducteur */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80 space-y-4">
              <h3 className="text-lg font-black text-slate-900">3. Coordonnées du Conducteur Principal</h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Nom & Prénom *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="ex: Jean Dupont"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-semibold focus:ring-2 focus:ring-prime-500 focus:bg-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Adresse Email *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="ex: jean.dupont@email.com"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-semibold focus:ring-2 focus:ring-prime-500 focus:bg-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Téléphone (avec indicatif) *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="ex: +33 6 12 34 56 78"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-semibold focus:ring-2 focus:ring-prime-500 focus:bg-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Pays de Résidence *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="ex: France / Belgique / Espagne"
                    value={customerCountry}
                    onChange={(e) => setCustomerCountry(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-semibold focus:ring-2 focus:ring-prime-500 focus:bg-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    N° Permis de Conduire {vehicle.type === 'boat' && '(ou Permis Côtier si requis)'}
                  </label>
                  <input
                    type="text"
                    placeholder="Optionnel à cette étape"
                    value={licenseNumber}
                    onChange={(e) => setLicenseNumber(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-semibold focus:ring-2 focus:ring-prime-500 focus:bg-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    N° de Vol Arrivée Málaga (AGP)
                  </label>
                  <input
                    type="text"
                    placeholder="ex: AF1428 / FR4512"
                    value={flightNumber}
                    onChange={(e) => setFlightNumber(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-semibold focus:ring-2 focus:ring-prime-500 focus:bg-white outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Remarques ou instructions spéciales
                </label>
                <textarea
                  rows={2}
                  placeholder="ex: heure d'arrivée précise, besoin d'un siège bébé pour enfant de 3 ans..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-semibold focus:ring-2 focus:ring-prime-500 focus:bg-white outline-none"
                />
              </div>
            </div>

            {/* 4. Passerelle de Paiement */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80 space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-emerald-100 text-emerald-600 rounded-2xl">
                    <Lock className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-slate-900">4. Mode de Paiement Sécurisé</h3>
                    <p className="text-xs text-slate-500">Chiffrement SSL 256-bit garanti.</p>
                  </div>
                </div>
              </div>

              {/* Sélecteur de méthode */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label
                  className={`p-4 rounded-2xl border-2 cursor-pointer flex items-center gap-3 transition-all ${
                    paymentMethod === 'card_online'
                      ? 'border-prime-500 bg-prime-50/30'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymethod"
                    checked={paymentMethod === 'card_online'}
                    onChange={() => setPaymentMethod('card_online')}
                    className="text-prime-500 focus:ring-prime-500"
                  />
                  <div>
                    <span className="font-bold text-sm text-slate-900 flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-prime-500" /> Carte Bancaire en Ligne
                    </span>
                    <span className="text-xs text-slate-500">Règlement instantané sécurisé</span>
                  </div>
                </label>

                {!isCharter && (
                <label
                  className={`p-4 rounded-2xl border-2 cursor-pointer flex items-center gap-3 transition-all ${
                    paymentMethod === 'on_arrival'
                      ? 'border-prime-500 bg-prime-50/30'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymethod"
                    checked={paymentMethod === 'on_arrival'}
                    onChange={() => setPaymentMethod('on_arrival')}
                    className="text-prime-500 focus:ring-prime-500"
                  />
                  <div>
                    <span className="font-bold text-sm text-slate-900">Paiement à l’Arrivée</span>
                    <span className="text-xs text-slate-500">Règlement en agence / remise des clés</span>
                  </div>
                </label>
                )}
              </div>

              {/* Formulaire carte bancaire (si sélectionné) */}
              {paymentMethod === 'card_online' && (
                <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-4">
                  <div className="flex justify-between items-center text-xs text-slate-500">
                    <span className="font-bold uppercase tracking-wider text-slate-700">Passerelle de paiement en ligne</span>
                    <span>Visa, Mastercard, Amex acceptées</span>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Numéro de Carte
                    </label>
                    <input
                      type="text"
                      required={paymentMethod === 'card_online'}
                      placeholder="4532 •••• •••• 8892"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-sm font-semibold outline-none focus:ring-2 focus:ring-prime-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                        Date Expiration (MM/AA)
                      </label>
                      <input
                        type="text"
                        required={paymentMethod === 'card_online'}
                        placeholder="12/28"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        className="w-full bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-sm font-semibold outline-none focus:ring-2 focus:ring-prime-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                        Cryptogramme CVC
                      </label>
                      <input
                        type="text"
                        required={paymentMethod === 'card_online'}
                        placeholder="123"
                        maxLength={4}
                        value={cardCvc}
                        onChange={(e) => setCardCvc(e.target.value)}
                        className="w-full bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-sm font-semibold outline-none focus:ring-2 focus:ring-prime-500"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Bouton de confirmation */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-prime-500 hover:bg-prime-600 text-white font-black text-lg py-5 rounded-2xl shadow-xl shadow-prime-500/30 flex items-center justify-center gap-3 transition-transform active:scale-98 disabled:opacity-50"
            >
              {submitting ? (
                <span>Validation en cours...</span>
              ) : (
                <>
                  <span>
                    {isCharter
                      ? `Payer l’acompte de ${amountDueNow}€`
                      : `Confirmer la Réservation (${grandTotal}€)`}
                  </span>
                  <ArrowRight className="w-6 h-6" />
                </>
              )}
            </button>
          </div>

          {/* DROITE : Récapitulatif Sticky (1 col) */}
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-200/80 sticky top-28 space-y-6">
              {/* Photo & Modèle */}
              <div>
                <img
                  src={
                    vehicle.gallery && vehicle.gallery.length > 0
                      ? vehicle.gallery[activePhotoIdx] || vehicle.image
                      : vehicle.image
                  }
                  alt={vehicle.name}
                  className={`w-full h-44 rounded-2xl shadow-sm mb-2.5 ${
                    vehicle.image.startsWith('/assets/fleet/')
                      ? 'object-contain bg-white border border-slate-100 p-2'
                      : 'object-cover'
                  }`}
                />
                {vehicle.gallery && vehicle.gallery.length > 1 && (
                  <div className="flex gap-2 mb-3">
                    {vehicle.gallery.map((photo, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setActivePhotoIdx(idx)}
                        className={`w-14 h-10 rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                          activePhotoIdx === idx
                            ? 'border-prime-500 scale-105'
                            : 'border-slate-200 opacity-70 hover:opacity-100'
                        }`}
                      >
                        <img src={photo} alt="" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
                <span className="text-[11px] font-bold text-prime-600 uppercase tracking-wider">
                  {vehicle.categoryLabel}
                </span>
                <h3 className="text-xl font-black text-slate-900">{vehicle.name}</h3>
                {vehicle.horsePower && (
                  <p className="text-xs font-bold text-slate-500 mt-0.5">
                    {vehicle.horsePower} CV • {vehicle.colorLabel || vehicle.model}
                  </p>
                )}
              </div>

              {/* Dates & Lieux */}
              <div className="space-y-3 pt-4 border-t border-slate-100 text-xs">
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-prime-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-slate-400">Prise en charge</span>
                    <p className="font-bold text-slate-800">{pickupLocationObj.name}</p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-slate-400">Restitution</span>
                    <p className="font-bold text-slate-800">{dropoffLocationObj.name}</p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Calendar className="w-4 h-4 text-prime-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-slate-400">
                      {isCharter ? 'Formule choisie' : `Période (${totalDays} jours)`}
                    </span>
                    <p className="font-bold text-slate-800">
                      {isCharter
                        ? `${CHARTER_FORMULA_INFO[charterFormula].label} • le ${startParam}`
                        : `Du ${startParam} au ${endParam}`}
                    </p>
                  </div>
                </div>
              </div>

              {/* Détails du Total */}
              <div className="space-y-2 pt-4 border-t border-slate-100 text-xs text-slate-600">
                {!isCharter && (
                <div className="flex justify-between items-center pb-1">
                  <span className="text-slate-400">Tarification appliquée</span>
                  <span
                    className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${seasonMeta.badgeBg} ${seasonMeta.badgeText} ${seasonMeta.border}`}
                  >
                    {seasonMeta.labelFr}
                  </span>
                </div>
                )}
                <div className="flex justify-between">
                  <span>
                    {isCharter
                      ? `Charter ${charterFormula === '8h' ? '8 heures' : '4 heures'} (tout inclus)`
                      : `Location (${totalDays}j × ${effectiveDailyRate}€${
                          paymentMethod === 'card_online' ? ' • -15% online' : ''
                        })`}
                  </span>
                  <span className="font-bold text-slate-900">{baseRentalPrice}€</span>
                </div>

                {!isCharter && (
                <div className="flex justify-between text-slate-500">
                  <span>Caution remboursable (empreinte)</span>
                  <span className="font-semibold text-slate-700">{vehicle.deposit}€</span>
                </div>
                )}

                {totalInsurancePrice > 0 && (
                  <div className="flex justify-between text-prime-600 font-semibold">
                    <span>Assurance ({selectedInsurance})</span>
                    <span>+{totalInsurancePrice}€</span>
                  </div>
                )}

                {totalExtrasPrice > 0 && (
                  <div className="flex justify-between text-prime-600 font-semibold">
                    <span>Options & Équipements</span>
                    <span>+{totalExtrasPrice}€</span>
                  </div>
                )}

                {!isCharter && (
                <div className="flex justify-between text-emerald-600 font-semibold">
                  <span>Livraison VIP Aéroport</span>
                  <span>Gratuit</span>
                </div>
                )}

                <div className="pt-4 border-t border-slate-200 flex justify-between items-baseline">
                  <span className="text-sm font-bold text-slate-900">Total TTC</span>
                  <span className="text-3xl font-black text-dark-900">{grandTotal}€</span>
                </div>

                {isCharter && (
                  <div className="bg-prime-50/60 border border-prime-200 rounded-xl p-3 space-y-1.5 text-xs">
                    <div className="flex justify-between font-black text-slate-900">
                      <span>À payer maintenant ({charterRates.depositPercent} %)</span>
                      <span className="text-prime-600">{amountDueNow}€</span>
                    </div>
                    <div className="flex justify-between text-slate-600 font-semibold">
                      <span>Solde avant le départ</span>
                      <span>{balanceLater}€</span>
                    </div>
                  </div>
                )}
              </div>

              <div className="bg-emerald-50 rounded-xl p-3 border border-emerald-100 text-emerald-800 text-[11px] space-y-1">
                <p className="font-bold flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" /> Annulation sans frais jusqu’à 48h
                </p>
                <p className="text-emerald-700">
                  {isCharter
                    ? 'Skipper, carburant, boissons et paddle surf inclus.'
                    : 'Remise des clés sans attente dès votre vol.'}
                </p>
              </div>
            </div>
          </div>
        </form>
      </main>

      <Footer />
    </div>
  );
}
