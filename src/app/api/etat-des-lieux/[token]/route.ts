// Accès public protégé par le lien secret du client.
import { NextRequest, NextResponse } from 'next/server';
import { approve, clientView, inspectionFailure } from '@/lib/inspection-store';

type Context = { params: Promise<{ token: string }> };

export async function GET(_request: NextRequest, { params }: Context) {
  try {
    const view = clientView((await params).token);
    return NextResponse.json({ success: true, view }, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (err) {
    return inspectionFailure(err);
  }
}

export async function POST(request: NextRequest, { params }: Context) {
  try {
    const { token } = await params;
    const body = await request.json().catch(() => ({}));
    return NextResponse.json({ success: true, view: approve(token, body.name, body.version) });
  } catch (err) {
    return inspectionFailure(err);
  }
}
