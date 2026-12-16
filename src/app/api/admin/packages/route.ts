import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { createPackage, deletePackage, togglePackageActive } from '@/lib/db';
import type { ServiceType } from '@/lib/types';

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
    const service_type: ServiceType = body.service_type === 'joki' ? 'joki' : 'topup';
    const created = await createPackage({
      code: String(body.code || ''),
      name: String(body.name || ''),
      service_type,
      diamond_amount: body.diamond_amount ? Number(body.diamond_amount) : null,
      rank_target: body.rank_target ? String(body.rank_target) : null,
      price: Number(body.price || 0),
      estimated_time: String(body.estimated_time || '1 - 5 Menit'),
      badge_label: body.badge_label ? String(body.badge_label) : null,
    });
    return NextResponse.json({ message: 'Paket layanan baru berhasil ditambahkan.', data: created }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { message: err instanceof Error ? err.message : 'Gagal menambah paket layanan.' },
      { status: 422 }
    );
  }
}

export async function PATCH(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ message: 'Akses ditolak.' }, { status: 403 });
  }
  const body = await request.json();
  await togglePackageActive(Number(body.id));
  return NextResponse.json({ message: 'Status paket diperbarui.' });
}

export async function DELETE(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ message: 'Akses ditolak.' }, { status: 403 });
  }
  const { searchParams } = new URL(request.url);
  await deletePackage(Number(searchParams.get('id')));
  return NextResponse.json({ message: 'Paket layanan dihapus.' });
}
