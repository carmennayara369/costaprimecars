// Session du back-office. Utilise Web Crypto pour fonctionner dans le proxy et les routes API.
import { NextRequest, NextResponse } from 'next/server';

export const SESSION_COOKIE = 'cpc_admin';
export const SESSION_DURATION_SECONDS = 12 * 60 * 60;
export const MIN_PASSWORD_LENGTH = 12;

const encoder = new TextEncoder();

// Sans mot de passe valide configuré, tout l'accès admin reste fermé.
export function getAdminPassword(): string | null {
  const password = process.env.ADMIN_PASSWORD;
  return password && password.length >= MIN_PASSWORD_LENGTH ? password : null;
}

async function sign(value: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(value));
  return Array.from(new Uint8Array(signature), (b) => b.toString(16).padStart(2, '0')).join('');
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function checkPassword(candidate: string): Promise<boolean> {
  const password = getAdminPassword();
  if (!password) return false;
  // Comparaison de deux empreintes de même longueur
  return safeEqual(await sign('password', candidate || ' '), await sign('password', password));
}

export async function createSessionToken(): Promise<string> {
  const password = getAdminPassword();
  if (!password) throw new Error('ADMIN_PASSWORD non configuré');
  const expires = String(Date.now() + SESSION_DURATION_SECONDS * 1000);
  return `${expires}.${await sign(expires, password)}`;
}

export async function isAdminRequest(request: NextRequest): Promise<boolean> {
  const password = getAdminPassword();
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (!password || !token) return false;
  const [expires, signature] = token.split('.');
  if (!expires || !signature || !(Number(expires) > Date.now())) return false;
  return safeEqual(signature, await sign(expires, password));
}

/** À appeler en tête de chaque route API réservée au gérant. */
export async function requireAdmin(request: NextRequest): Promise<NextResponse | null> {
  if (await isAdminRequest(request)) return null;
  return NextResponse.json({ success: false, error: 'Accès non autorisé' }, { status: 401 });
}
