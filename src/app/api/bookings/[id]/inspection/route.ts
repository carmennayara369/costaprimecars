import { requireAdmin } from '@/lib/auth';
import { NextRequest, NextResponse } from 'next/server';
import { inspectionFailure, phaseOf, readInspection, reopen, saveReport } from '@/lib/inspection-store';

type Context = { params: Promise<{ id: string }> };

export async function GET(request: NextRequest, { params }: Context) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  try {
    return NextResponse.json({ success: true, ...readInspection((await params).id) });
  } catch (err) {
    return inspectionFailure(err);
  }
}

export async function PUT(request: NextRequest, { params }: Context) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  try {
    const { id } = await params;
    return NextResponse.json({ success: true, inspection: saveReport(id, phaseOf(request.nextUrl.searchParams.get('phase')), await request.json()) });
  } catch (err) {
    return inspectionFailure(err);
  }
}

export async function DELETE(request: NextRequest, { params }: Context) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  try {
    return NextResponse.json({ success: true, inspection: reopen((await params).id, phaseOf(request.nextUrl.searchParams.get('phase'))) });
  } catch (err) {
    return inspectionFailure(err);
  }
}
