import { requireAdmin } from '@/lib/auth';
import { NextRequest, NextResponse } from 'next/server';
import { getVehicleById, updateVehicle, deleteVehicle, getSeasonConfig } from '@/lib/storage';

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const vehicle = getVehicleById(id);
  if (!vehicle || (vehicle.status === 'hidden' && (await requireAdmin(request)))) {
    return NextResponse.json({ success: false, error: 'Véhicule non trouvé' }, { status: 404 });
  }
  return NextResponse.json({ success: true, vehicle, seasonConfig: getSeasonConfig() });
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const denied = await requireAdmin(request);
  if (denied) return denied;

  try {
    const body = await request.json();
    const updated = updateVehicle(id, body);
    if (!updated) {
      return NextResponse.json({ success: false, error: 'Véhicule non trouvé' }, { status: 404 });
    }
    return NextResponse.json({ success: true, vehicle: updated });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 400 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const denied = await requireAdmin(request);
  if (denied) return denied;

  const deleted = deleteVehicle(id);
  if (!deleted) {
    return NextResponse.json({ success: false, error: 'Véhicule non trouvé' }, { status: 404 });
  }
  return NextResponse.json({ success: true, message: 'Véhicule supprimé avec succès' });
}
