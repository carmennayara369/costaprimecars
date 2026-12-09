// Photos de véhicules envoyées depuis l'administration (dossier data/uploads).
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';

const MAX_BYTES = 6 * 1024 * 1024;

export async function POST(request: NextRequest) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  const bytes = Buffer.from(await request.arrayBuffer());
  if (bytes.length > MAX_BYTES) {
    return NextResponse.json({ success: false, error: 'Photo trop lourde' }, { status: 413 });
  }
  // Signature JPEG : le navigateur convertit toutes les photos avant l'envoi
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) {
    return NextResponse.json({ success: false, error: 'Photo illisible' }, { status: 400 });
  }

  const name = `${crypto.randomBytes(12).toString('hex')}.jpg`;
  const dir = path.join(process.cwd(), 'data', 'uploads');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, name), bytes);
  return NextResponse.json({ success: true, url: `/assets/uploads/${name}` }, { status: 201 });
}
