import { requireAdmin } from '@/lib/auth';
import { NextRequest, NextResponse } from 'next/server';
import { getAllBookings, createBooking, getAllVehicles } from '@/lib/storage';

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

    // Pas de paiement en ligne : le client ne peut pas déclarer une réservation payée
    const booking = createBooking({
      ...body,
      paymentStatus: 'unpaid',
      paymentMethod: 'on_arrival',
      inspection: undefined, // réservé au gérant
      returnInspection: undefined,
    });
    return NextResponse.json({ success: true, booking }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 400 });
  }
}
