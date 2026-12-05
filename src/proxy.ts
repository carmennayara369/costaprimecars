import { NextRequest, NextResponse } from 'next/server';
import { isAdminRequest } from '@/lib/auth';

// SITE_PRIVE=1 : le public voit la page d'attente, le site complet demande une session.
// Sans cette variable, seul le back-office est protégé.
// Les routes API admin vérifient en plus la session elles-mêmes (requireAdmin).
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  // État des lieux : ouvert au client, protégé par le lien secret vérifié dans la route
  if (pathname.startsWith('/etat-des-lieux/') || pathname.startsWith('/api/etat-des-lieux/')) {
    return NextResponse.next();
  }
  const isAdminPage = pathname === '/admin' || pathname.startsWith('/admin/');
  if (!isAdminPage && process.env.SITE_PRIVE !== '1') return NextResponse.next();

  const isLogin = ['/admin/login', '/api/admin/login', '/api/admin/logout'].includes(pathname);
  if (isLogin || (await isAdminRequest(request))) return NextResponse.next();

  if (isAdminPage) {
    const url = new URL('/admin/login', request.url);
    url.searchParams.set('next', pathname);
    return NextResponse.redirect(url);
  }
  if (pathname === '/') return NextResponse.rewrite(new URL('/vitrine/index.html', request.url));
  if (pathname.startsWith('/api/')) {
    return NextResponse.json({ success: false, error: 'Accès non autorisé' }, { status: 401 });
  }
  return NextResponse.redirect(new URL('/', request.url));
}

export const config = {
  matcher: ['/((?!_next/|vitrine/|assets/|favicon.ico).*)'],
};
