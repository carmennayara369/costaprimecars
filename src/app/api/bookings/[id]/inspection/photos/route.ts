import { requireAdmin } from '@/lib/auth';
import { NextRequest, NextResponse } from 'next/server';
import { addPhoto, inspectionFailure, InspectionError, phaseOf } from '@/lib/inspection-store';
import { MAX_PHOTO_BYTES } from '@/lib/inspection';

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  try {
    const { id } = await params;
    if (Number(request.headers.get('content-length')) > MAX_PHOTO_BYTES) {
      throw new InspectionError('Photo trop lourde', 413);
    }
    const bytes = Buffer.from(await request.arrayBuffer());
    const zone = request.nextUrl.searchParams.get('zone');
    return NextResponse.json({ success: true, inspection: addPhoto(id, phaseOf(request.nextUrl.searchParams.get('phase')), bytes, zone) }, { status: 201 });
  } catch (err) {
    return inspectionFailure(err);
  }
}
