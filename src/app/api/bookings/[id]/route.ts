import { requireAdmin } from '@/lib/auth';
import { NextRequest, NextResponse } from 'next/server';
import { getBookingById, updateBooking, getVehicleById } from '@/lib/storage';

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const denied = await requireAdmin(request);
  if (denied) return denied;

  const booking = getBookingById(id);
  if (!booking) {
    return NextResponse.json({ success: false, error: 'Réservation non trouvée' }, { status: 404 });
  }
  const vehicle = getVehicleById(booking.vehicleId);
  return NextResponse.json({ success: true, booking: { ...booking, vehicle } });
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const denied = await requireAdmin(request);
  if (denied) return denied;

  try {
    // L'état des lieux a sa propre route (verrouillage après approbation)
    const { inspection, returnInspection, id: _id, ...body } = await request.json();
    const updated = updateBooking(id, body);
    if (!updated) {
      return NextResponse.json({ success: false, error: 'Réservation non trouvée' }, { status: 404 });
    }
    return NextResponse.json({ success: true, booking: updated });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 400 });
  }
}
