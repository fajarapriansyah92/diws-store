import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { addJokiProgressLog, confirmOrderPayment, updateOrderStatusByAdmin } from '@/lib/db';
import type { OrderStatus } from '@/lib/types';

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ message: 'Akses ditolak. Khusus Administrator.' }, { status: 403 });
  }
  const body = await request.json();

  if (body.action === 'verify_payment' && body.invoice_number) {
    const updated = await confirmOrderPayment(
      String(body.invoice_number),
      `ACC Lunas oleh Admin (${user.name})`
    );
    if (!updated) {
      return NextResponse.json({ message: 'Invoice tidak ditemukan.' }, { status: 404 });
    }
    return NextResponse.json({ message: 'Pembayaran berhasil di-ACC Lunas!', order: updated });
  }

  const orderId = Number(body.order_id);
  const status = String(body.order_status) as OrderStatus;
  await updateOrderStatusByAdmin(orderId, status);
  return NextResponse.json({ message: 'Status pesanan berhasil diperbarui.' });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ message: 'Akses ditolak. Khusus Administrator.' }, { status: 403 });
  }
  const body = await request.json();
  if (!body.current_rank || !body.note) {
    return NextResponse.json({ message: 'Rank saat ini dan catatan progres wajib diisi.' }, { status: 422 });
  }
  await addJokiProgressLog({
    order_id: Number(body.order_id),
    updated_by: user.id,
    current_rank: String(body.current_rank),
    stars_gained: Number(body.stars_gained || 1),
    win_rate_note: String(body.win_rate_note || ''),
    note: String(body.note),
    mark_completed: Boolean(body.mark_completed),
  });
  return NextResponse.json({ message: 'Progres joki berhasil dikirim ke halaman pelanggan.' }, { status: 201 });
}
