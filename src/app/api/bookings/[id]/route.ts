import { NextRequest, NextResponse } from 'next/server';
import { getBookingById, updateBooking, getVehicleById } from '@/lib/storage';

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  const booking = getBookingById(params.id);
  if (!booking) {
    return NextResponse.json({ success: false, error: 'Réservation non trouvée' }, { status: 404 });
  }
  const vehicle = getVehicleById(booking.vehicleId);
  return NextResponse.json({ success: true, booking: { ...booking, vehicle } });
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await request.json();
    const updated = updateBooking(params.id, body);
    if (!updated) {
      return NextResponse.json({ success: false, error: 'Réservation non trouvée' }, { status: 404 });
    }
    return NextResponse.json({ success: true, booking: updated });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 400 });
  }
}
