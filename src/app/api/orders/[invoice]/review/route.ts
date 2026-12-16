import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { createReview, getOrderByInvoice } from '@/lib/db';

export async function POST(
  request: Request,
  context: { params: Promise<{ invoice: string }> }
) {
  const user = await getCurrentUser();
  const { invoice } = await context.params;
  const detail = await getOrderByInvoice(invoice);

  if (!detail) {
    return NextResponse.json({ message: 'Pesanan tidak ditemukan.' }, { status: 404 });
  }

  // Jika pesanan milik member terdaftar, pastikan hanya pemiliknya atau admin yang mengulas
  if (detail.order.user_id !== null) {
    if (!user || (detail.order.user_id !== user.id && user.role !== 'admin')) {
      return NextResponse.json({ message: 'Silakan login ke akun pemesan untuk mengirim ulasan.' }, { status: 403 });
    }
  }

  if (detail.order.order_status !== 'completed') {
    return NextResponse.json({ message: 'Ulasan hanya dapat dikirim setelah pesanan selesai.' }, { status: 422 });
  }

  const body = await request.json();
  const rating = Math.max(1, Math.min(5, Number(body.rating || 5)));
  const comment = String(body.comment || '').trim();
  if (!comment) {
    return NextResponse.json({ message: 'Tulis komentar ulasan terlebih dahulu.' }, { status: 422 });
  }

  await createReview({
    order_id: detail.order.id,
    user_id: detail.order.user_id,
    guest_name: detail.order.user_id === null ? detail.order.user_name || 'Guest Pelanggan' : null,
    package_id: detail.order.package_id,
    rating,
    comment,
  });

  return NextResponse.json({ message: 'Terima kasih! Testimoni Winstreak berhasil dikirim.' }, { status: 201 });
}
