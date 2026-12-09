'use client';

import { useI18n } from '@/lib/i18n';
import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, useRouter } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import TransmissionBadge from '@/components/TransmissionBadge';
import PurchasePanel from '@/components/PurchasePanel';
import { defaultLocationId, locationRegion, vehicleRegion } from '@/lib/regions';
import RentalTerms from '@/components/RentalTerms';
import { DEFAULT_EXTRA_KM_PRICE } from '@/lib/terms';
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
  Lock,
  ArrowRight,
  AlertCircle,
  FileCheck2,
} from 'lucide-react';

export default function BookingPage() {
  const { t, d } = useI18n();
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
  const [cardFace, setCardFace] = useState<'rental' | 'sale'>('rental');
  const [extraKmPrice, setExtraKmPrice] = useState(DEFAULT_EXTRA_KM_PRICE);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Tunnel de réservation
  const discountParam = parseInt(searchParams.get('discount') || '0', 10);
  const [charterFormula, setCharterFormula] = useState<CharterFormula>(
    searchParams.get('formula') === '8h' ? '8h' : '4h'
  );
  const [selectedInsurance, setSelectedInsurance] = useState<InsuranceOption>('comfort');
  const [selectedExtras, setSelectedExtras] = useState<string[]>([]);

  // Coordonnées client
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerCountry, setCustomerCountry] = useState('France');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [flightNumber, setFlightNumber] = useState('');
  const [notes, setNotes] = useState('');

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
    fetch('/api/settings')
      .then((res) => res.json())
      .then((data) => data.success && setExtraKmPrice(data.extraKmPrice))
      .catch(() => {});
  }, [vehicleId]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col justify-between">
        <Header />
        <div className="py-24 text-center">
          <div className="w-12 h-12 border-4 border-prime-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-600 font-bold">{t("Préparation de votre réservation...", "Preparando tu reserva...", "Preparing your booking...")}</p>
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
          <h2 className="text-2xl font-black text-slate-800">{t("Véhicule non trouvé", "Vehículo no encontrado", "Vehicle not found")}</h2>
          <p className="text-slate-600 mt-2">{t("Le véhicule demandé n'est pas disponible ou a été déplacé.", "El vehículo solicitado no está disponible o ha cambiado de sitio.", "The requested vehicle is unavailable or has moved.")}</p>
          <button
            onClick={() => router.push('/')}
            className="mt-6 bg-prime-500 text-white px-6 py-3 rounded-xl font-bold"
          >
            {t("Retour à l'accueil", "Volver al inicio", "Back to home")}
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
    : discountParam === 15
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
  // Charter : acompte (50 %) demandé après la réservation, solde avant le départ
  const amountDueNow = isCharter
    ? Math.round((grandTotal * charterRates.depositPercent) / 100)
    : grandTotal;
  const balanceLater = grandTotal - amountDueNow;

  // Le lieu doit être dans la région du véhicule
  const region = vehicleRegion(vehicle);
  const locationFor = (id: string) =>
    LOCATIONS.find((l) => l.id === id && locationRegion(l) === region) ||
    LOCATIONS.find((l) => l.id === defaultLocationId(region))!;
  const pickupLocationObj = locationFor(pickupParam);
  const dropoffLocationObj = locationFor(dropoffParam);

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
      // Créer la réservation dans la base de données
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
        status: isCharter ? 'pending' : 'confirmed',
        paymentStatus: 'unpaid',
        paymentMethod: 'on_arrival',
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
        setConfirmedBooking({ ...data.booking, emailSent: data.emailSent });
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        alert(data.error || 'Erreur lors de la réservation');
      }
    } catch (err: any) {
      alert(`${t("Erreur", "Error", "Error")} : ${err.message}`);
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
                {t("Réservation Confirmée", "Reserva confirmada", "Booking confirmed")}
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-slate-900 mt-2">
                {t("Merci", "Gracias", "Thank you")} {confirmedBooking.customerName} !
              </h2>
              <p className="text-slate-600 mt-1">
                {confirmedBooking.emailSent ? (
                  <>
                    {t("Votre réservation a été enregistrée avec succès. Un récapitulatif vous a été envoyé à", "Tu reserva se ha registrado correctamente. Te hemos enviado un resumen a", "Your booking has been registered. A summary has been sent to")}{' '}
                    <strong className="text-slate-900">{confirmedBooking.customerEmail}</strong>.
                  </>
                ) : (
                  t("Votre réservation a été enregistrée avec succès. Notez votre numéro de dossier.", "Tu reserva se ha registrado correctamente. Anota tu número de reserva.", "Your booking has been registered. Please keep your booking reference.")
                )}
              </p>
            </div>

            {/* Numéro de réservation */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl max-w-sm mx-auto">
              <span className="text-xs text-slate-500 uppercase font-semibold">{t("Numéro de dossier", "Número de reserva", "Booking reference")}</span>
              <p className="text-2xl font-black text-prime-600">{confirmedBooking.bookingNumber}</p>
            </div>

            {/* Détails express */}
            <div className="bg-slate-50/70 p-6 rounded-2xl border border-slate-100 text-left space-y-3 text-sm">
              <div className="flex justify-between border-b pb-2">
                <span className="text-slate-500">{t("Véhicule réservé :", "Vehículo reservado:", "Booked vehicle:")}</span>
                <span className="font-bold text-slate-900">{d(vehicle.name)}</span>
              </div>
              <div className="flex justify-between border-b pb-2">
                <span className="text-slate-500">{t("Prise en charge :", "Recogida:", "Pick-up:")}</span>
                <span className="font-bold text-slate-900">{d(confirmedBooking.pickupLocation)}</span>
              </div>
              <div className="flex justify-between border-b pb-2">
                <span className="text-slate-500">{t("Dates :", "Fechas:", "Dates:")}</span>
                <span className="font-bold text-slate-900">
                  {t("Du", "Del", "From")} {confirmedBooking.pickupDate} {t("au", "al", "to")} {confirmedBooking.dropoffDate} ({confirmedBooking.totalDays} {t("jours", "días", "days")})
                </span>
              </div>
              <div className="flex justify-between border-b pb-2">
                <span className="text-slate-500">{t("Paiement :", "Pago:", "Payment:")}</span>
                <span className="font-bold text-emerald-600">
                  {isCharter
                    ? t("Acompte à régler : nous vous contactons (Total : ", "Señal pendiente: te contactaremos (Total: ", "Deposit due: we will contact you (Total: ") + confirmedBooking.totalPrice + '€)'
                    : t("À régler à l’arrivée (", "A pagar a la llegada (", "Pay on arrival (") + confirmedBooking.totalPrice + '€)'}
                </span>
              </div>
            </div>

            <div className="pt-4 flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => window.print()}
                className="bg-slate-900 text-white font-bold py-3.5 px-6 rounded-xl hover:bg-slate-800 transition-colors"
              >
                {t("Imprimer le bon de réservation", "Imprimir el resumen de la reserva", "Print booking summary")}
              </button>
              <button
                onClick={() => router.push('/')}
                className="bg-prime-500 text-white font-bold py-3.5 px-6 rounded-xl hover:bg-prime-600 transition-colors"
              >
                {t("Retour à l’accueil", "Volver al inicio", "Back to home")}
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
            {t("Étape 2 sur 2 • Finalisation", "Paso 2 de 2 • Finalización", "Step 2 of 2 • Checkout")}
          </span>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight mt-2">
            {t("Réservation", "Reserva", "Booking")} : {d(vehicle.name)}
          </h1>
          <p className="text-slate-600 text-sm mt-1">
            {t("Complétez vos options, vos coordonnées et choisissez votre mode de règlement.", "Elige tus opciones y completa tus datos.", "Choose your options and enter your details.")}
          </p>
        </div>

        <form onSubmit={handleBookingSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* GAUCHE : Options, Assurances & Coordonnées (2 cols) */}
          <div className="lg:col-span-2 space-y-8">
            {/* 1. Choix de la formule Yacht (Charter 4h / 8h) ou de l'Assurance (véhicules) */}
            {isCharter && (
              <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80 space-y-5">
                <div>
                  <h3 className="text-lg font-black text-slate-900">{t("1. Choisissez Votre Formule", "1. Elige tu fórmula", "1. Choose your package")}</h3>
                  <p className="text-xs text-slate-500">
                    {t("Skipper, carburant, boissons et paddle surf sont inclus dans chaque formule.", "Skipper, carburante, bebidas y paddle surf incluidos en cada fórmula.", "Skipper, fuel, drinks and paddle board are included in every package.")}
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
                            {f === '4h' ? t("4 heures", "4 horas", "4 hours") : t("8 heures", "8 horas", "8 hours")}
                          </span>
                          <span className="text-2xl font-black text-prime-500">{price}€</span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">
                          {d(CHARTER_FORMULA_INFO[f].label)}
                        </p>
                        <p className="text-[11px] font-semibold text-emerald-600 mt-1">
                          {d(CHARTER_FORMULA_INFO[f].subtitle)}
                        </p>
                      </div>
                    );
                  })}
                </div>

                <div className="bg-[#f8f9fa] border border-slate-200/80 rounded-2xl p-4">
                  <span className="text-[11px] font-black uppercase tracking-wider text-slate-500 block mb-2">
                    {t("Inclus dans le prix", "Incluido en el precio", "Included in the price")}
                  </span>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-xs font-semibold text-slate-700">
                    {CHARTER_INCLUDED.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-prime-500 shrink-0 mt-0.5" />
                        <span>{d(item)}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="text-[11px] text-slate-400 mt-3">
                    {t("Carburant supplémentaire au-delà du forfait :", "Carburante extra fuera del forfait:", "Extra fuel beyond the package:")} {charterRates.extraFuelPerHour}€ / {t("heure", "hora", "hour")}.
                  </p>
                </div>

                <div className="flex items-start gap-2 bg-emerald-50 border border-emerald-100 text-emerald-800 text-xs rounded-xl p-3">
                  <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    <strong>{t("Réservation simple :", "Reserva sencilla:", "Simple booking:")}</strong> {t("nous vous contactons pour régler l’acompte qui garantit votre date. Le solde est à régler avant le départ. Acompte :", "te contactaremos para abonar la señal que garantiza tu fecha. El resto se paga antes de la salida. Señal:", "we will contact you to arrange the deposit that secures your date. The balance is due before departure. Deposit:")} {charterRates.depositPercent} %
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
                  <h3 className="text-lg font-black text-slate-900">{t("1. Choisissez Votre Formule d’Assurance", "1. Elige tu seguro", "1. Choose your insurance")}</h3>
                  <p className="text-xs text-slate-500">{t("Roulez en toute tranquillité sur toute la Costa del Sol.", "Conduce con total tranquilidad por toda la Costa del Sol.", "Drive with peace of mind across the Costa del Sol.")}</p>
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
                    <span className="font-bold text-sm text-slate-900">{t("Formule Basique", "Seguro Básico", "Basic cover")}</span>
                    <span className="text-xs font-bold text-slate-500">{t("Inclus", "Incluido", "Included")}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-2">{t("Franchise standard", "Franquicia estándar", "Standard excess")} ({vehicle.deposit}€)</p>
                  <ul className="mt-3 space-y-1 text-[11px] text-slate-600">
                    <li className="flex items-center gap-1">
                      <Check className="w-3 h-3 text-emerald-500" /> {t("Responsabilité civile", "Responsabilidad civil", "Third-party liability")}
                    </li>
                    <li className="flex items-center gap-1">
                      <Check className="w-3 h-3 text-emerald-500" /> {t("Couverture vol & collision", "Cobertura de robo y colisión", "Theft and collision cover")}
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
                    {t("Populaire", "Popular", "Popular")}
                  </span>
                  <div className="flex justify-between items-start">
                    <span className="font-bold text-sm text-slate-900">{t("Formule Confort", "Seguro Confort", "Comfort cover")}</span>
                    <span className="text-xs font-bold text-prime-600">+12€ / {t("jour", "día", "day")}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-2">{t("Franchise réduite de 50%", "Franquicia reducida un 50%", "Excess reduced by 50%")}</p>
                  <ul className="mt-3 space-y-1 text-[11px] text-slate-600">
                    <li className="flex items-center gap-1">
                      <Check className="w-3 h-3 text-emerald-500" /> {t("Bris de glace & optiques", "Lunas y faros", "Glass and headlights")}
                    </li>
                    <li className="flex items-center gap-1">
                      <Check className="w-3 h-3 text-emerald-500" /> {t("Dépôt de garantie réduit", "Fianza reducida", "Reduced security deposit")}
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
                    <span className="font-bold text-sm text-slate-900">{t("Zéro Franchise VIP", "Sin franquicia VIP", "VIP zero excess")}</span>
                    <span className="text-xs font-bold text-prime-600">+20€ / {t("jour", "día", "day")}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-2">{t("0€ de Franchise & Sérénité Totale", "Franquicia 0€ y total tranquilidad", "€0 excess, total peace of mind")}</p>
                  <ul className="mt-3 space-y-1 text-[11px] text-slate-600">
                    <li className="flex items-center gap-1">
                      <Check className="w-3 h-3 text-emerald-500" /> {t("Roues, pneus & bas de caisse", "Ruedas, neumáticos y bajos", "Wheels, tyres and underbody")}
                    </li>
                    <li className="flex items-center gap-1">
                      <Check className="w-3 h-3 text-emerald-500" /> {t("Aucun dépôt bloqué", "Sin fianza bloqueada", "No deposit held")}
                    </li>
                    <li className="flex items-center gap-1">
                      <Check className="w-3 h-3 text-emerald-500" /> {t("Assistance prioritaire 24/7", "Asistencia prioritaria 24/7", "Priority 24/7 assistance")}
                    </li>
                  </ul>
                </div>
              </div>
            </div>
            )}

            {/* 2. Options & Services Additionnels */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80">
              <h3 className="text-lg font-black text-slate-900 mb-1">{t("2. Options & Équipements", "2. Opciones y equipamiento", "2. Extras and equipment")}</h3>
              <p className="text-xs text-slate-500 mb-5">{t("Ajoutez les extras de votre choix pour votre séjour.", "Añade los extras que quieras para tu estancia.", "Add any extras you want for your stay.")}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {applicableExtras.map((extra) => {
                  const isChecked = selectedExtras.includes(extra.id);
                  const priceLabel =
                    extra.priceType === 'per_day' ? `+${extra.price}€ / ${t("jour", "día", "day")}` : `+${extra.price}€ ${t("fixe", "fijo", "flat")}`;

                  return (
                    <div
                      key={extra.id}
                      onClick={() => toggleExtra(extra.id)}
                      className={`p-4 rounded-2xl border cursor-pointer flex items-center justify-between transition-all ${
                        isChecked ? 'border-prime-500 bg-prime-50/30' : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="pr-2">
                        <h4 className="font-bold text-sm text-slate-900">{d(extra.name)}</h4>
                        <p className="text-xs text-slate-500 mt-0.5">{d(extra.description)}</p>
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
              <h3 className="text-lg font-black text-slate-900">{t("3. Coordonnées du Conducteur Principal", "3. Datos del conductor principal", "3. Main driver details")}</h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    {t("Nom & Prénom *", "Nombre y apellidos *", "Full name *")}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={t("ex : Jean Dupont", "ej.: Juan García", "e.g. John Smith")}
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-semibold focus:ring-2 focus:ring-prime-500 focus:bg-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    {t("Adresse Email *", "Correo electrónico *", "Email address *")}
                  </label>
                  <input
                    type="email"
                    required
                    placeholder={t("ex : jean.dupont@email.com", "ej.: juan.garcia@email.com", "e.g. john.smith@email.com")}
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-semibold focus:ring-2 focus:ring-prime-500 focus:bg-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    {t("Téléphone (avec indicatif) *", "Teléfono (con prefijo) *", "Phone (with country code) *")}
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder={t("ex : +33 6 12 34 56 78", "ej.: +34 612 34 56 78", "e.g. +44 7700 900123")}
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-semibold focus:ring-2 focus:ring-prime-500 focus:bg-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    {t("Pays de Résidence *", "País de residencia *", "Country of residence *")}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={t("ex : France / Belgique / Espagne", "ej.: España / Francia / Bélgica", "e.g. United Kingdom / Spain")}
                    value={customerCountry}
                    onChange={(e) => setCustomerCountry(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-semibold focus:ring-2 focus:ring-prime-500 focus:bg-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    {t("N° de permis de conduire", "N.º de permiso de conducir", "Driving licence number")}{' '}
                    {vehicle.type === 'boat' && t("(ou permis côtier si requis)", "(o título náutico si se requiere)", "(or boating licence if required)")}
                  </label>
                  <input
                    type="text"
                    placeholder={t("Optionnel à cette étape", "Opcional en este paso", "Optional at this stage")}
                    value={licenseNumber}
                    onChange={(e) => setLicenseNumber(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-semibold focus:ring-2 focus:ring-prime-500 focus:bg-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    {region === 'brussels'
                      ? t("N° de vol d'arrivée à Bruxelles", "N.º de vuelo de llegada a Bruselas", "Arrival flight number at Brussels")
                      : t("N° de Vol Arrivée Málaga (AGP)", "N.º de vuelo de llegada a Málaga (AGP)", "Arrival flight number at Malaga (AGP)")}
                  </label>
                  <input
                    type="text"
                    placeholder={t("ex : AF1428 / FR4512", "ej.: IB1428 / FR4512", "e.g. BA1428 / FR4512")}
                    value={flightNumber}
                    onChange={(e) => setFlightNumber(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-semibold focus:ring-2 focus:ring-prime-500 focus:bg-white outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  {t("Remarques ou instructions spéciales", "Comentarios o instrucciones especiales", "Comments or special requests")}
                </label>
                <textarea
                  rows={2}
                  placeholder={t("ex : heure d'arrivée précise, siège enfant pour 3 ans...", "ej.: hora exacta de llegada, silla infantil para 3 años...", "e.g. exact arrival time, child seat for a 3-year-old...")}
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
                    <h3 className="text-lg font-black text-slate-900">{t("4. Paiement", "4. Pago", "4. Payment")}</h3>
                    <p className="text-xs text-slate-500">{t("Aucune carte bancaire n’est demandée sur le site.", "En la web no se pide ninguna tarjeta bancaria.", "No bank card is required on this website.")}</p>
                  </div>
                </div>
              </div>

              <p className="p-4 rounded-2xl border-2 border-prime-500 bg-prime-50/30 text-sm text-slate-700">
                {isCharter
                  ? `${t("Nous vous contactons pour le règlement de l’acompte :", "Te contactaremos para el pago de la señal:", "We will contact you about the deposit:")} ${amountDueNow}€`
                  : t("Règlement à l’arrivée, en agence ou à la remise des clés.", "Pago a la llegada, en la oficina o al entregar las llaves.", "Pay on arrival, at the office or when you collect the keys.")}
              </p>
            </div>

            {vehicle.type !== 'boat' && (
              <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80 space-y-5">
                <h3 className="text-lg font-black text-slate-900">{t("Conditions de location", "Condiciones de alquiler", "Rental terms")}</h3>
                <RentalTerms extraKmPrice={extraKmPrice} days={totalDays} />
              </div>
            )}

            {vehicle.type !== 'boat' && (
              <label className="flex items-start gap-2.5 text-sm text-slate-700 cursor-pointer">
                <input type="checkbox" required className="mt-0.5 w-4 h-4 accent-prime-500" />
                <span>
                  {t("J’ai lu et j’accepte les", "He leído y acepto las", "I have read and accept the")}{' '}
                  <a href="/conditions#location" target="_blank" className="font-bold text-prime-600 underline">
                    {t("conditions générales", "condiciones generales", "terms and conditions")}
                  </a>{' '}
                  {t("et les", "y las", "and the")}{' '}
                  <a href="/conditions#assurance" target="_blank" className="font-bold text-prime-600 underline">
                    {t("conditions d’assurance", "condiciones del seguro", "insurance terms")}
                  </a>.
                </span>
              </label>
            )}

            {/* Bouton de confirmation */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-prime-500 hover:bg-prime-600 text-white font-black text-lg py-5 rounded-2xl shadow-xl shadow-prime-500/30 flex items-center justify-center gap-3 transition-transform active:scale-98 disabled:opacity-50"
            >
              {submitting ? (
                <span>{t("Validation en cours...", "Validando...", "Submitting...")}</span>
              ) : (
                <>
                  <span>
                    {isCharter
                      ? `${t("Demander la réservation (acompte", "Solicitar la reserva (señal", "Request booking (deposit")} ${amountDueNow}€)`
                      : `${t("Confirmer la réservation", "Confirmar la reserva", "Confirm booking")} (${grandTotal}€)`}
                  </span>
                  <ArrowRight className="w-6 h-6" />
                </>
              )}
            </button>
          </div>

          {/* DROITE : Récapitulatif Sticky (1 col) */}
          <div className="space-y-6">
            <div className="sticky top-28 [perspective:1200px]">
            {vehicle.forSale && (
              <div role="tablist" className="flex gap-1 px-4">
                {(['rental', 'sale'] as const).map((face) => (
                  <button
                    key={face}
                    type="button"
                    role="tab"
                    aria-selected={cardFace === face}
                    onClick={() => setCardFace(face)}
                    className={`flex-1 rounded-t-2xl border border-b-0 py-2.5 text-xs font-black uppercase tracking-wider cursor-pointer transition-colors ${
                      cardFace === face
                        ? 'bg-prime-500 border-prime-500 text-white'
                        : 'bg-white border-slate-200 text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    {face === 'rental'
                      ? t("Location", "Alquiler", "Rental")
                      : t("Acheter ce véhicule", "Comprar", "Buy this car")}
                  </button>
                ))}
              </div>
            )}
            {vehicle.forSale && cardFace === 'sale' ? (
              <div key="sale" className="card-flip bg-white rounded-3xl p-6 shadow-md border border-slate-200/80">
                <PurchasePanel vehicle={vehicle} />
              </div>
            ) : (
            <div key="rental" className={`${vehicle.forSale ? 'card-flip ' : ''}bg-white rounded-3xl p-6 shadow-md border border-slate-200/80 space-y-6`}>
              {/* Photo & Modèle */}
              <div className="relative">
                <TransmissionBadge vehicle={vehicle} className="top-2 right-2" />
                <img
                  src={
                    vehicle.gallery && vehicle.gallery.length > 0
                      ? vehicle.gallery[activePhotoIdx] || vehicle.image
                      : vehicle.image
                  }
                  alt={d(vehicle.name)}
                  className={`w-full h-44 rounded-2xl shadow-sm mb-2.5 ${
                    vehicle.image.startsWith('/assets/fleet/')
                      ? 'object-contain bg-white border border-slate-100 p-2'
                      : /layout|-portrait/.test(vehicle.gallery?.[activePhotoIdx] ?? '')
                      ? 'object-contain bg-slate-100'
                      : (vehicle.gallery?.[activePhotoIdx] ?? vehicle.image).startsWith('/assets/uploads/')
                      ? 'object-cover object-[50%_58%]'
                      : 'object-cover'
                  }`}
                />
                {vehicle.gallery && vehicle.gallery.length > 1 && (
                  <div className="flex flex-wrap gap-2 mb-3">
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
                  {d(vehicle.categoryLabel)}
                </span>
                <h3 className="text-xl font-black text-slate-900">{d(vehicle.name)}</h3>
                {vehicle.horsePower && (
                  <p className="text-xs font-bold text-slate-500 mt-0.5">
                    {vehicle.horsePower} CV • {d(vehicle.colorLabel || vehicle.model)}
                  </p>
                )}
              </div>

              {/* Dates & Lieux */}
              <div className="space-y-3 pt-4 border-t border-slate-100 text-xs">
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-prime-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-slate-400">{t("Prise en charge", "Recogida", "Pick-up")}</span>
                    <p className="font-bold text-slate-800">{d(pickupLocationObj.name)}</p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-slate-400">{t("Restitution", "Devolución", "Drop-off")}</span>
                    <p className="font-bold text-slate-800">{d(dropoffLocationObj.name)}</p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Calendar className="w-4 h-4 text-prime-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-slate-400">
                      {isCharter
                      ? t("Formule choisie", "Fórmula elegida", "Chosen package")
                      : `${t("Période", "Periodo", "Period")} (${totalDays} ${t("jours", "días", "days")})`}
                    </span>
                    <p className="font-bold text-slate-800">
                      {isCharter
                        ? `${d(CHARTER_FORMULA_INFO[charterFormula].label)} • ${startParam}`
                        : `${t("Du", "Del", "From")} ${startParam} ${t("au", "al", "to")} ${endParam}`}
                    </p>
                  </div>
                </div>
              </div>

              {/* Détails du Total */}
              <div className="space-y-2 pt-4 border-t border-slate-100 text-xs text-slate-600">
                {!isCharter && (
                <div className="flex justify-between items-center pb-1">
                  <span className="text-slate-400">{t("Tarification appliquée", "Tarifa aplicada", "Applied rate")}</span>
                  <span
                    className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${seasonMeta.badgeBg} ${seasonMeta.badgeText} ${seasonMeta.border}`}
                  >
                    {{ low: t("Basse saison", "Temporada baja", "Low season"), medium: t("Moyenne saison", "Temporada media", "Mid season"), high: t("Haute saison", "Temporada alta", "High season") }[season]}
                  </span>
                </div>
                )}
                <div className="flex justify-between">
                  <span>
                    {isCharter
                      ? `Charter ${charterFormula === '8h' ? t("8 heures", "8 horas", "8 hours") : t("4 heures", "4 horas", "4 hours")} (${t("tout inclus", "todo incluido", "all inclusive")})`
                      : `${t("Location", "Alquiler", "Rental")} (${totalDays}${t("j", "d", "d")} × ${effectiveDailyRate}€${
                          discountParam === 15 ? ' • -15% online' : ''
                        })`}
                  </span>
                  <span className="font-bold text-slate-900">{baseRentalPrice}€</span>
                </div>

                {!isCharter && (
                <div className="flex justify-between text-slate-500">
                  <span>{t("Caution remboursable (empreinte)", "Fianza reembolsable (preautorización)", "Refundable deposit (card hold)")}</span>
                  <span className="font-semibold text-slate-700">{vehicle.deposit}€</span>
                </div>
                )}

                {totalInsurancePrice > 0 && (
                  <div className="flex justify-between text-prime-600 font-semibold">
                    <span>{t("Assurance", "Seguro", "Insurance")} ({{ basic: t("Basique", "Básico", "Basic"), comfort: t("Confort", "Confort", "Comfort"), premium: 'VIP' }[selectedInsurance]})</span>
                    <span>+{totalInsurancePrice}€</span>
                  </div>
                )}

                {totalExtrasPrice > 0 && (
                  <div className="flex justify-between text-prime-600 font-semibold">
                    <span>{t("Options & Équipements", "Opciones y equipamiento", "Extras and equipment")}</span>
                    <span>+{totalExtrasPrice}€</span>
                  </div>
                )}

                {!isCharter && (
                <div className="flex justify-between text-emerald-600 font-semibold">
                  <span>{t("Livraison VIP Aéroport", "Entrega VIP en el aeropuerto", "VIP airport delivery")}</span>
                  <span>{t("Gratuit", "Gratis", "Free")}</span>
                </div>
                )}

                <div className="pt-4 border-t border-slate-200 flex justify-between items-baseline">
                  <span className="text-sm font-bold text-slate-900">{t("Total TTC", "Total con IVA", "Total incl. VAT")}</span>
                  <span className="text-3xl font-black text-dark-900">{grandTotal}€</span>
                </div>

                {isCharter && (
                  <div className="bg-prime-50/60 border border-prime-200 rounded-xl p-3 space-y-1.5 text-xs">
                    <div className="flex justify-between font-black text-slate-900">
                      <span>{t("Acompte", "Señal", "Deposit")} ({charterRates.depositPercent} %)</span>
                      <span className="text-prime-600">{amountDueNow}€</span>
                    </div>
                    <div className="flex justify-between text-slate-600 font-semibold">
                      <span>{t("Solde avant le départ", "Resto antes de la salida", "Balance before departure")}</span>
                      <span>{balanceLater}€</span>
                    </div>
                  </div>
                )}
              </div>

              <div className="bg-emerald-50 rounded-xl p-3 border border-emerald-100 text-emerald-800 text-[11px] space-y-1">
                <p className="font-bold flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" /> {t("Annulation sans frais jusqu’à 48h", "Cancelación gratuita hasta 48 h antes", "Free cancellation up to 48 h before")}
                </p>
                <p className="text-emerald-700">
                  {isCharter
                    ? t("Skipper, carburant, boissons et paddle surf inclus.", "Skipper, carburante, bebidas y paddle surf incluidos.", "Skipper, fuel, drinks and paddle board included.")
                    : t("Remise des clés sans attente dès votre vol.", "Entrega de llaves sin esperas al aterrizar.", "Keys handed over without waiting when you land.")}
                </p>
              </div>
            </div>
            )}
            </div>
          </div>
        </form>
      </main>

      <Footer />
    </div>
  );
}
