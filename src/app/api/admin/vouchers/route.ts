import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { createVoucher, toggleVoucherActive } from '@/lib/db';

async function requireAdmin() {
  const user = await getCurrentUser();
  return user && user.role === 'admin' ? user : null;
}

export async function POST(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ message: 'Akses ditolak. Khusus Administrator.' }, { status: 403 });
  }
  try {
    const body = await request.json();
    const created = await createVoucher({
      code: String(body.code || ''),
      name: String(body.name || ''),
      discount_percent: Math.max(1, Math.min(90, Number(body.discount_percent || 10))),
      min_order: Number(body.min_order || 0),
      max_discount: body.max_discount ? Number(body.max_discount) : null,
      quota: Math.max(1, Number(body.quota || 25)),
    });
    return NextResponse.json({ message: 'Kode voucher promo berhasil dibuat.', data: created }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { message: err instanceof Error ? err.message : 'Gagal membuat voucher.' },
      { status: 422 }
    );
  }
}

export async function PATCH(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ message: 'Akses ditolak.' }, { status: 403 });
  }
  const body = await request.json();
  await toggleVoucherActive(Number(body.id));
  return NextResponse.json({ message: 'Status voucher diperbarui.' });
}
