import { NextResponse } from 'next/server';
import { createMemberUser, findUserByEmail } from '@/lib/db';
import { AUTH_COOKIE, signSessionToken } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const phone = String(body.phone || '').trim();
    const password = String(body.password || '');

    if (!name || !email || !phone || password.length < 6) {
      return NextResponse.json(
        { message: 'Lengkapi nama, email, nomor WhatsApp, dan kata sandi minimal 6 karakter.' },
        { status: 422 }
      );
    }

    const existing = await findUserByEmail(email);
    if (existing) {
      return NextResponse.json({ message: 'Alamat email sudah terdaftar, silakan masuk.' }, { status: 422 });
    }

    const created = await createMemberUser({ name, email, phone, password });
    const sessionUser = {
      id: created.id,
      name: created.name,
      email: created.email,
      phone: created.phone,
      role: created.role,
    };
    const token = await signSessionToken(sessionUser);

    const response = NextResponse.json(
      { message: 'Registrasi akun member berhasil.', user: sessionUser, redirectTo: '/member' },
      { status: 201 }
    );
    response.cookies.set(AUTH_COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  } catch (err) {
    return NextResponse.json(
      { message: err instanceof Error ? err.message : 'Gagal mendaftarkan akun.' },
      { status: 500 }
    );
  }
}
