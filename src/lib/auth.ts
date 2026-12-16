import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import type { SessionUser } from './types';

export const AUTH_COOKIE = 'diws_session_token';

function getJwtKey(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (process.env.NODE_ENV === 'production' && (!secret || secret.length < 32)) {
    throw new Error('JWT_SECRET wajib diatur dengan minimal 32 karakter saat production.');
  }
  const resolvedSecret = secret || 'local-development-only-diws-store-secret';
  return new TextEncoder().encode(resolvedSecret);
}

// Buat token JWT HMAC-SHA256 berisi profil & role pengguna (admin / member)
export async function signSessionToken(user: SessionUser): Promise<string> {
  return await new SignJWT({
    sub: String(user.id),
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(getJwtKey());
}

// Verifikasi keaslian token JWT dari cookie browser
export async function verifySessionToken(token: string): Promise<SessionUser | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtKey());
    if (!payload.sub || !payload.role) return null;
    return {
      id: Number(payload.sub),
      name: String(payload.name || ''),
      email: String(payload.email || ''),
      phone: String(payload.phone || ''),
      role: payload.role === 'admin' ? 'admin' : 'member',
    };
  } catch {
    return null;
  }
}

// Ambil sesi user yang sedang login pada Server Component / API Route
export async function getCurrentUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE)?.value;
  if (!token) return null;
  return await verifySessionToken(token);
}

export function formatRupiah(amount: number): string {
  return 'Rp ' + Math.round(amount).toLocaleString('id-ID');
}
