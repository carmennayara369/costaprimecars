// Réservation saisie par le gérant (téléphone, connaissance, comptoir).
import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { createBooking, getAllBookings, getExtraKmPrice, getVehicleById } from '@/lib/storage';
import { LOCATIONS } from '@/lib/data';
import { locationRegion, vehicleRegion } from '@/lib/regions';
import { isEmail, sendBookingEmails } from '@/lib/mail';

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const TIME = /^\d{2}:\d{2}$/;

const text = (value: unknown, max = 200) => (typeof value === 'string' ? value.trim().slice(0, max) : '');
const money = (value: unknown) => {
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 && n <= 1_000_000 ? Math.round(n * 100) / 100 : 0;
};
const fail = (error: string, status = 400, extra = {}) =>
  NextResponse.json({ success: false, error, ...extra }, { status });

export async function POST(request: NextRequest) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  try {
    const body = await request.json();
    const vehicle = getVehicleById(text(body.vehicleId));
    if (!vehicle) return fail('Choisissez un véhicule');

    const { pickupDate, dropoffDate, pickupTime, dropoffTime } = body;
    if (!DATE.test(pickupDate) || !DATE.test(dropoffDate) || dropoffDate < pickupDate) {
      return fail('Dates invalides');
    }
    if (!TIME.test(pickupTime) || !TIME.test(dropoffTime)) return fail('Heures invalides');

    const places = [body.pickupLocation, body.dropoffLocation].map((name) => LOCATIONS.find((l) => l.name === name));
    if (places.some((place) => !place || locationRegion(place) !== vehicleRegion(vehicle))) {
      return fail('Lieu non disponible pour ce véhicule');
    }

    const customerName = text(body.customerName, 120);
    const customerPhone = text(body.customerPhone, 40);
    const customerEmail = text(body.customerEmail);
    if (!customerName || !customerPhone) return fail('Le nom et le téléphone sont obligatoires');
    if (customerEmail && !isEmail(customerEmail)) return fail('Adresse e-mail invalide');

    // Véhicule déjà pris sur ces dates : on prévient, le gérant peut passer outre
    const conflicts = getAllBookings().filter(
      (b) =>
        b.vehicleId === vehicle.id &&
        b.status !== 'cancelled' &&
        b.status !== 'completed' &&
        pickupDate <= b.dropoffDate &&
        dropoffDate >= b.pickupDate
    );
    if (conflicts.length && body.force !== true) {
      return fail('Ce véhicule est déjà réservé sur ces dates', 409, {
        conflicts: conflicts.map((b) => `${b.bookingNumber} • ${b.customerName} • ${b.pickupDate} → ${b.dropoffDate}`),
      });
    }

    const booking = createBooking({
      vehicleId: vehicle.id,
      vehicleType: vehicle.type,
      pickupLocation: places[0]!.name,
      dropoffLocation: places[1]!.name,
      pickupDate,
      dropoffDate,
      pickupTime,
      dropoffTime,
      totalDays: Math.max(1, Math.round((Date.parse(dropoffDate) - Date.parse(pickupDate)) / 86_400_000)),
      rentalPrice: money(body.rentalPrice),
      insurancePrice: money(body.insurancePrice),
      extrasPrice: money(body.extrasPrice),
      totalPrice: money(body.totalPrice),
      customerName,
      customerEmail,
      customerPhone,
      customerCountry: text(body.customerCountry, 60),
      drivingLicenseNumber: text(body.drivingLicenseNumber, 60),
      flightNumber: text(body.flightNumber, 20),
      status: body.status === 'pending' ? 'pending' : 'confirmed',
      paymentStatus: ['deposit_paid', 'fully_paid'].includes(body.paymentStatus) ? body.paymentStatus : 'unpaid',
      paymentMethod: 'on_arrival',
      insuranceType: ['comfort', 'premium'].includes(body.insuranceType) ? body.insuranceType : 'basic',
      extras: (Array.isArray(body.extras) ? body.extras : [])
        .slice(0, 20)
        .map((e: any) => ({ id: text(e?.id, 60), name: text(e?.name, 120), price: money(e?.price) })),
      notes: text(body.notes, 1000),
    });

    const emailSent =
      body.sendEmail === true && customerEmail
        ? (await sendBookingEmails(booking, vehicle, ['es', 'en'].includes(body.lang) ? body.lang : 'fr', getExtraKmPrice(), false))
            .customer
        : false;

    return NextResponse.json({ success: true, booking: { ...booking, vehicle }, emailSent }, { status: 201 });
  } catch (err: any) {
    return fail(err.message);
  }
}
