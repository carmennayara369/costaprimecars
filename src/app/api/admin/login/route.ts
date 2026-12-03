import { NextRequest, NextResponse } from 'next/server';
import {
  SESSION_COOKIE,
  SESSION_DURATION_SECONDS,
  checkPassword,
  createSessionToken,
  getAdminPassword,
} from '@/lib/auth';

const MAX_FAILURES = 5;
const WINDOW_MS = 15 * 60 * 1000;
// En mémoire : remis à zéro au redémarrage du serveur
const failures = new Map<string, { count: number; resetAt: number }>();

export async function POST(request: NextRequest) {
  if (!getAdminPassword()) {
    return NextResponse.json(
      { success: false, error: 'Accès admin non configuré (ADMIN_PASSWORD, 12 caractères minimum).' },
      { status: 503 }
    );
  }

  const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'local';
  const now = Date.now();
  let entry = failures.get(ip);
  if (!entry || entry.resetAt < now) entry = { count: 0, resetAt: now + WINDOW_MS };

  if (entry.count >= MAX_FAILURES) {
    return NextResponse.json(
      { success: false, error: 'Trop de tentatives. Réessayez dans 15 minutes.' },
      { status: 429 }
    );
  }

  const body = await request.json().catch(() => null);
  const password = typeof body?.password === 'string' ? body.password : '';

  if (!(await checkPassword(password))) {
    entry.count += 1;
    failures.set(ip, entry);
    return NextResponse.json({ success: false, error: 'Mot de passe incorrect' }, { status: 401 });
  }

  failures.delete(ip);
  const response = NextResponse.json({ success: true });
  response.cookies.set(SESSION_COOKIE, await createSessionToken(), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_DURATION_SECONDS,
  });
  return response;
}
