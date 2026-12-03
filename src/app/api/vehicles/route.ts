import { requireAdmin } from '@/lib/auth';
import { NextRequest, NextResponse } from 'next/server';
import { getAllVehicles, createVehicle, checkVehicleAvailability } from '@/lib/storage';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');
    const category = searchParams.get('category');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    let vehicles = getAllVehicles();

    if (type && type !== 'all') {
      vehicles = vehicles.filter((v) => v.type === type);
    }

    if (category && category !== 'all') {
      vehicles = vehicles.filter((v) => v.category === category);
    }

    if (startDate && endDate) {
      vehicles = vehicles.map((v) => ({
        ...v,
        isAvailableForDates: checkVehicleAvailability(v.id, startDate, endDate),
      }));
    }

    return NextResponse.json({ success: true, vehicles });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  try {
    const body = await request.json();
    const newVehicle = createVehicle(body);
    return NextResponse.json({ success: true, vehicle: newVehicle }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 400 });
  }
}
