import { NextRequest, NextResponse } from 'next/server';
import { isAdminRequest } from '@/lib/auth';

// Redirige vers la connexion. Les routes API vérifient elles-mêmes la session (requireAdmin).
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === '/admin/login' || (await isAdminRequest(request))) {
    return NextResponse.next();
  }
  const url = new URL('/admin/login', request.url);
  url.searchParams.set('next', pathname);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ['/admin/:path*'],
};
