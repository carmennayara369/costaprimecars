import { NextRequest, NextResponse } from 'next/server';
import {
  getAllVehicles,
  getSeasonConfig,
  updateSeasonConfig,
  bulkUpdateVehiclePricing,
} from '@/lib/storage';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const seasonConfig = getSeasonConfig();
    const vehicles = getAllVehicles();
    return NextResponse.json({ success: true, seasonConfig, vehicles });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();

    if (body.seasonConfig) {
      updateSeasonConfig(body.seasonConfig);
    }

    if (Array.isArray(body.items) && body.items.length > 0) {
      bulkUpdateVehiclePricing(body.items);
    }

    return NextResponse.json({
      success: true,
      seasonConfig: getSeasonConfig(),
      vehicles: getAllVehicles(),
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 400 });
  }
}
