import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { AUTH_COOKIE, verifySessionToken } from './lib/auth';

// Middleware proteksi akses halaman berdasarkan Role (Admin & Member)
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(AUTH_COOKIE)?.value;
  const user = token ? await verifySessionToken(token) : null;

  // Proteksi halaman /admin/* hanya untuk role admin
  if (pathname.startsWith('/admin')) {
    if (!user) {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('next', pathname);
      return NextResponse.redirect(loginUrl);
    }
    if (user.role !== 'admin') {
      return NextResponse.redirect(new URL('/member', request.url));
    }
  }

  // Proteksi halaman /member/* wajib sudah login
  if (pathname.startsWith('/member')) {
    if (!user) {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('next', pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/member/:path*'],
};
