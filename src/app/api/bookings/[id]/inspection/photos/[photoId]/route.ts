import { requireAdmin } from '@/lib/auth';
import { NextRequest, NextResponse } from 'next/server';
import { inspectionFailure, phaseOf, photoResponse, readInspection, removePhoto } from '@/lib/inspection-store';

type Context = { params: Promise<{ id: string; photoId: string }> };

export async function GET(request: NextRequest, { params }: Context) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  try {
    const { id, photoId } = await params;
    return photoResponse(readInspection(id).booking, photoId);
  } catch (err) {
    return inspectionFailure(err);
  }
}

export async function DELETE(request: NextRequest, { params }: Context) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  try {
    const { id, photoId } = await params;
    return NextResponse.json({ success: true, inspection: removePhoto(id, phaseOf(request.nextUrl.searchParams.get('phase')), photoId) });
  } catch (err) {
    return inspectionFailure(err);
  }
}
