import { requireAdmin } from '@/lib/auth';
import { NextRequest, NextResponse } from 'next/server';
import { getAllBookings, createBooking, getAllVehicles, getExtraKmPrice, getVehicleById } from '@/lib/storage';
import { isEmail, sendBookingEmails } from '@/lib/mail';
import { LANG_COOKIE, pickLang } from '@/lib/lang';
import { LOCATIONS } from '@/lib/data';
import { locationRegion, vehicleRegion } from '@/lib/regions';
import { allowEmail } from '@/lib/rate-limit';

export async function GET(request: NextRequest) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const vehicleType = searchParams.get('vehicleType');

    let bookings = getAllBookings();
    const vehicles = getAllVehicles();

    // Associer les détails complets du véhicule
    const enriched = bookings.map((b) => ({
      ...b,
      vehicle: vehicles.find((v) => v.id === b.vehicleId),
    }));

    let filtered = enriched;
    if (status && status !== 'all') {
      filtered = filtered.filter((b) => b.status === status);
    }
    if (vehicleType && vehicleType !== 'all') {
      filtered = filtered.filter((b) => b.vehicleType === vehicleType);
    }

    return NextResponse.json({ success: true, bookings: filtered });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validation minimale
    if (!body.vehicleId || !body.customerName || !body.customerEmail || !body.pickupDate || !body.dropoffDate) {
      return NextResponse.json(
        { success: false, error: 'Champs obligatoires manquants pour la réservation' },
        { status: 400 }
      );
    }

    const vehicle = getVehicleById(body.vehicleId);
    const places = [body.pickupLocation, body.dropoffLocation].map((name) => LOCATIONS.find((l) => l.name === name));
    if (!vehicle || vehicle.status === 'hidden' || !isEmail(body.customerEmail)) {
      return NextResponse.json({ success: false, error: 'Réservation invalide' }, { status: 400 });
    }
    if (places.some((place) => !place || locationRegion(place) !== vehicleRegion(vehicle))) {
      return NextResponse.json({ success: false, error: 'Ce véhicule n’est pas disponible dans ce lieu' }, { status: 400 });
    }

    // Pas de paiement en ligne : le client ne peut pas déclarer une réservation payée
    const booking = createBooking({
      ...body,
      paymentStatus: 'unpaid',
      paymentMethod: 'on_arrival',
      inspection: undefined, // réservé au gérant
      returnInspection: undefined,
    });
    // Limite les envois répétés depuis une même adresse (le formulaire est public)
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'inconnue';
    const lang = pickLang(request.cookies.get(LANG_COOKIE)?.value, request.headers.get('accept-language'));
    const sent = allowEmail(ip)
      ? await sendBookingEmails(booking, vehicle, lang, getExtraKmPrice())
      : { customer: false, admin: false };

    return NextResponse.json({ success: true, booking, emailSent: sent.customer }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 400 });
  }
}
