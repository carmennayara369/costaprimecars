import { requireAdmin } from '@/lib/auth';
import { NextRequest, NextResponse } from 'next/server';
import { getExtraKmPrice, updateExtraKmPrice } from '@/lib/storage';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json({ success: true, extraKmPrice: getExtraKmPrice() });
}

export async function PUT(request: NextRequest) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  const { extraKmPrice } = await request.json().catch(() => ({}));
  if (typeof extraKmPrice !== 'number' || !(extraKmPrice >= 0 && extraKmPrice <= 100)) {
    return NextResponse.json({ success: false, error: 'Prix invalide' }, { status: 400 });
  }
  return NextResponse.json({ success: true, extraKmPrice: updateExtraKmPrice(extraKmPrice) });
}
