// Sert les photos envoyées depuis l'administration (publiques, comme le reste de /assets).
import fs from 'fs';
import path from 'path';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(_request: NextRequest, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const full = path.join(process.cwd(), 'data', 'uploads', file);
  if (!/^[a-f0-9]{24}\.jpg$/.test(file) || !fs.existsSync(full)) {
    return new NextResponse('Introuvable', { status: 404 });
  }
  return new NextResponse(new Uint8Array(fs.readFileSync(full)), {
    headers: {
      'Content-Type': 'image/jpeg',
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
