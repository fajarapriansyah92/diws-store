import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { confirmOrderPayment, getOrderByInvoice, submitOrderPaymentProof } from '@/lib/db';

export async function POST(
  request: Request,
  context: { params: Promise<{ invoice: string }> }
) {
  const { invoice } = await context.params;
  const user = await getCurrentUser();
  const detail = await getOrderByInvoice(invoice);
  if (!detail) {
    return NextResponse.json({ message: 'Nomor invoice tidak ditemukan.' }, { status: 404 });
  }
  if (
    detail.order.user_id !== null &&
    (!user || (user.id !== detail.order.user_id && user.role !== 'admin'))
  ) {
    return NextResponse.json({ message: 'Akses ditolak. Invoice ini bukan milik akun Anda.' }, { status: 403 });
  }

  let mode = 'submit_proof';
  let proofNote = '';
  try {
    const body = await request.json();
    if (body?.mode) mode = String(body.mode);
    if (body?.proof_note) proofNote = String(body.proof_note).trim();
  } catch {
    // empty body fallback
  }

  // 1) Verifikasi Lunas oleh Role Admin atau Simulasi Webhook QRIS Otomatis
  if (mode === 'simulate_qris' && process.env.NODE_ENV === 'production') {
    return NextResponse.json({ message: 'Simulasi pembayaran hanya tersedia di development.' }, { status: 403 });
  }
  if (mode === 'verify_admin' && user?.role !== 'admin') {
    return NextResponse.json({ message: 'Akses ditolak. Khusus Administrator.' }, { status: 403 });
  }
  if ((mode === 'verify_admin' && user?.role === 'admin') || mode === 'simulate_qris') {
    const label =
      mode === 'verify_admin'
        ? `${proofNote ? proofNote + ' · ' : ''}Diverifikasi Admin (${user?.name})`
        : proofNote || 'Webhook QRIS Otomatis (Simulasi)';
    const updated = await confirmOrderPayment(invoice, label);
    if (!updated) {
      return NextResponse.json({ message: 'Nomor invoice tidak ditemukan.' }, { status: 404 });
    }
    return NextResponse.json({
      message: 'Pembayaran berhasil diverifikasi LUNAS!',
      order: updated,
    });
  }

  // 2) Alur Pelanggan Real: Kirim Bukti / Nama Pengirim -> Menunggu Verifikasi Admin
  if (!proofNote || proofNote.length < 3) {
    return NextResponse.json(
      { message: 'Masukkan nama pengirim / nomor referensi bukti transfer terlebih dahulu.' },
      { status: 422 }
    );
  }

  const submitted = await submitOrderPaymentProof(invoice, proofNote);
  if (!submitted) {
    return NextResponse.json({ message: 'Nomor invoice tidak ditemukan.' }, { status: 404 });
  }
  return NextResponse.json({
    message: 'Bukti pembayaran terkirim! Menunggu verifikasi Admin DIWS Store.',
    order: submitted,
  });
}
