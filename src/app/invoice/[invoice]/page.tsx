import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Trophy, Star, QrCode, Clock, ShieldCheck } from 'lucide-react';
import Navbar from '@/components/Navbar';
import InvoiceActionsClient from '@/components/InvoiceActionsClient';
import { getCurrentUser } from '@/lib/auth';
import { getOrderByInvoice } from '@/lib/db';
import { getPackageVisual, STORE_CONTACTS } from '@/lib/mlbb-assets';

export const dynamic = 'force-dynamic';

function estimateTargetStars(packageName: string, quantity: number): number {
  if (quantity > 1) return quantity;
  const lower = packageName.toLowerCase();
  if (lower.includes('immortal')) return 50;
  if (lower.includes('25')) return 25;
  if (lower.includes('paket') || lower.includes('full push')) return 25;
  return Math.max(1, quantity);
}

export default async function InvoiceDetailPage({
  params,
}: {
  params: Promise<{ invoice: string }>;
}) {
  const { invoice } = await params;
  const [detail, user] = await Promise.all([getOrderByInvoice(invoice), getCurrentUser()]);

  if (!detail) {
    notFound();
  }

  const { order, progressLogs, review } = detail;
  const isAdmin = user?.role === 'admin';
  if (order.user_id !== null && (!user || (user.id !== order.user_id && !isAdmin))) {
    notFound();
  }
  const isOwnerOrGuest = order.user_id === null || (user && (user.id === order.user_id || isAdmin));
  const canReview = Boolean(isOwnerOrGuest && order.order_status === 'completed' && !review);

  const visual = getPackageVisual({
    id: order.package_id,
    category_id: order.service_type === 'topup' ? 1 : 2,
    code: order.package_name,
    name: order.package_name,
    service_type: order.service_type,
    diamond_amount: null,
    rank_target: order.package_name,
    price: order.unit_price,
    estimated_time: '',
    badge_label: null,
    is_active: true,
    created_at: order.created_at,
  });

  const statusLabels: Record<string, string> = {
    pending: 'Menunggu Pembayaran',
    processing: 'Sedang Dikerjakan Tim Penjoki WS',
    completed: 'Selesai (Target Tercapai)',
    cancelled: 'Dibatalkan',
  };

  // Hitung visual progress bar bintang joki
  const targetStars = estimateTargetStars(order.package_name, order.quantity);
  const gainedStars =
    order.order_status === 'completed'
      ? targetStars
      : progressLogs.reduce((acc, log) => Math.max(acc, log.stars_gained), 0);
  const progressPercent = Math.min(100, Math.round((gainedStars / Math.max(1, targetStars)) * 100));

  const isQris = order.payment_method.toUpperCase().includes('QRIS');

  return (
    <div className="min-h-screen bg-[#0C0617]">
      <Navbar />

      <main className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
        <div className="no-print flex flex-wrap items-center justify-between gap-2">
          <Link
            href={user ? (isAdmin ? '/admin/orders' : '/member') : '/'}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-300 hover:text-fuchsia-300"
          >
            <ArrowLeft className="h-4 w-4" />
            {isAdmin ? 'Kembali ke Panel Pesanan Admin' : 'Kembali'}
          </Link>
          {isAdmin && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-3 py-0.5 text-[11px] font-extrabold text-amber-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Mode Tampilan Administrator
            </span>
          )}
        </div>

        {/* E-Invoice Card */}
        <section className="print-surface rounded-3xl border border-purple-400/35 bg-[#150B29]/95 p-6 shadow-2xl shadow-purple-950/60 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-purple-500/25 pb-6">
            <div className="flex items-center gap-4">
              <div className="no-print flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-purple-400/30 bg-[#0D061A] p-2">
                <img src={visual.icon} alt={order.package_name} className="h-full w-full object-contain" />
              </div>
              <div>
                <span className="text-xs font-extrabold tracking-wider text-fuchsia-300 uppercase">
                  E-INVOICE RESMI DIWS STORE
                </span>
                <h1 className="mt-1 font-mono text-2xl font-extrabold text-white">{order.invoice_number}</h1>
                <p className="mt-1 text-xs text-purple-200/80">
                  Pemesan: <strong className="text-white">{order.user_name}</strong> ·{' '}
                  {new Date(order.created_at).toLocaleString('id-ID')}
                </p>
              </div>
            </div>

            <div className="flex flex-col items-end gap-2">
              <span
                className={`rounded-full px-3.5 py-1 text-xs font-extrabold ${
                  order.payment_status === 'paid'
                    ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                    : order.payment_status === 'waiting_verification'
                      ? 'border border-fuchsia-400/45 bg-fuchsia-500/20 text-fuchsia-200'
                      : 'border border-amber-500/40 bg-amber-500/15 text-amber-300'
                }`}
              >
                {order.payment_status === 'paid'
                  ? 'LUNAS TERVERIFIKASI'
                  : order.payment_status === 'waiting_verification'
                    ? 'MENUNGGU VERIFIKASI ADMIN'
                    : 'MENUNGGU PEMBAYARAN'}
              </span>
              <span className="text-xs font-bold text-purple-200">
                Status Layanan: {statusLabels[order.order_status] || order.order_status}
              </span>
            </div>
          </div>

          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            <div className="space-y-2 rounded-2xl border border-purple-500/25 bg-[#0D061A]/80 p-4 text-xs">
              <p className="font-extrabold text-purple-300 uppercase">Detail Akun Mobile Legends</p>
              <p className="text-purple-100">
                Nickname IGN: <strong className="text-white">{order.mlbb_nickname || '-'}</strong>
              </p>
              <p className="text-purple-100">
                User ID &amp; Zone:{' '}
                <code className="text-fuchsia-300">
                  {order.mlbb_user_id} ({order.mlbb_zone_id})
                </code>
              </p>
              {order.service_type === 'joki' && (
                <>
                  <p className="text-purple-100">
                    Metode Joki: <strong className="text-amber-300">{order.joki_login_via}</strong>
                  </p>
                  <p className="text-purple-100">
                    Request Hero: <strong className="text-white">{order.joki_request_hero}</strong>
                  </p>
                  {order.custom_note && (
                    <p className="text-purple-100">
                      Rincian Tier: <strong className="text-fuchsia-200">{order.custom_note}</strong>
                    </p>
                  )}
                </>
              )}
            </div>

            <div className="space-y-2 rounded-2xl border border-purple-500/25 bg-[#0D061A]/80 p-4 text-xs">
              <p className="font-extrabold text-purple-300 uppercase">Instruksi &amp; Kanal Pembayaran</p>
              <p className="text-purple-100">
                Kanal: <strong className="text-white">{order.payment_method}</strong>
              </p>
              <p className="text-purple-100">
                Kode Bayar / VA:{' '}
                <code className="rounded bg-purple-500/20 px-2 py-0.5 font-mono text-sm font-extrabold text-amber-300">
                  {order.payment_code}
                </code>
              </p>
              {order.payment_proof_note && (
                <p className="text-emerald-300">
                  Catatan Bayar: <strong>{order.payment_proof_note}</strong>
                </p>
              )}
              <p className="text-purple-300/80">
                {order.payment_status === 'paid'
                  ? 'Pembayaran telah diterima dan pesanan otomatis masuk antrean prioritas DIWS Store.'
                  : 'Transfer sesuai nominal tagihan lalu kirim konfirmasi pembayaran di bawah.'}
              </p>
            </div>
          </div>

          {/* Visual QRIS Scanner Card if QRIS & Unpaid */}
          {isQris && order.payment_status === 'unpaid' && (
            <div className="no-print mt-6 flex flex-col items-center justify-between gap-5 rounded-2xl border border-purple-400/35 bg-gradient-to-r from-[#1D0E38] via-[#130826] to-[#1D0E38] p-5 sm:flex-row">
              <div className="space-y-1.5 text-center sm:text-left">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-3 py-0.5 text-[11px] font-extrabold text-amber-300">
                  <QrCode className="h-3.5 w-3.5" />
                  QRIS NATIONAL PAYMENT · DIWS STORE
                </div>
                <p className="text-sm font-extrabold text-white">
                  Scan QRIS via GoPay, DANA, OVO, ShopeePay, atau Mobile Banking
                </p>
                <p className="text-xs text-purple-200/80">
                  NMID: <code className="text-fuchsia-300">ID2026DIWS089651870590</code> · Total:{' '}
                  <strong className="text-amber-300">Rp {order.total_amount.toLocaleString('id-ID')}</strong>
                </p>
                <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-purple-300">
                  <Clock className="h-3.5 w-3.5 text-amber-300" />
                  Batas waktu pembayaran: 30 Menit sejak invoice diterbitkan
                </p>
              </div>

              {/* Stylized Clean SVG QR Matrix */}
              <div className="flex flex-col items-center rounded-2xl bg-white p-3 shadow-xl">
                <svg viewBox="0 0 120 120" className="h-28 w-28 text-slate-950" fill="currentColor">
                  <rect x="8" y="8" width="32" height="32" rx="4" fill="none" stroke="currentColor" strokeWidth="6" />
                  <rect x="18" y="18" width="12" height="12" rx="2" />
                  <rect x="80" y="8" width="32" height="32" rx="4" fill="none" stroke="currentColor" strokeWidth="6" />
                  <rect x="90" y="18" width="12" height="12" rx="2" />
                  <rect x="8" y="80" width="32" height="32" rx="4" fill="none" stroke="currentColor" strokeWidth="6" />
                  <rect x="18" y="90" width="12" height="12" rx="2" />
                  <rect x="48" y="12" width="8" height="8" />
                  <rect x="62" y="12" width="8" height="16" />
                  <rect x="48" y="28" width="10" height="10" />
                  <rect x="12" y="48" width="14" height="8" />
                  <rect x="32" y="48" width="12" height="12" />
                  <rect x="52" y="48" width="16" height="16" rx="3" fill="#6D28D9" />
                  <rect x="74" y="48" width="10" height="14" />
                  <rect x="92" y="48" width="18" height="8" />
                  <rect x="12" y="62" width="8" height="10" />
                  <rect x="48" y="72" width="12" height="8" />
                  <rect x="66" y="70" width="10" height="16" />
                  <rect x="84" y="66" width="12" height="12" />
                  <rect x="102" y="66" width="8" height="20" />
                  <rect x="48" y="88" width="16" height="8" />
                  <rect x="48" y="102" width="10" height="10" />
                  <rect x="68" y="94" width="14" height="18" />
                  <rect x="88" y="86" width="10" height="10" />
                  <rect x="96" y="102" width="16" height="10" />
                </svg>
                <span className="mt-1 font-mono text-[9px] font-extrabold text-purple-900">DIWS QRIS</span>
              </div>
            </div>
          )}

          {/* Rincian Biaya */}
          <div className="mt-6 rounded-2xl border border-purple-500/25 bg-[#0D061A]/80 p-5 text-xs">
            <div className="flex justify-between py-1.5 text-purple-200">
              <span>Paket Layanan</span>
              <span className="font-bold text-white">{order.package_name}</span>
            </div>
            <div className="flex justify-between py-1.5 text-purple-200">
              <span>Kuantitas x Harga Satuan</span>
              <span className="font-mono">
                {order.quantity} x Rp {order.unit_price.toLocaleString('id-ID')}
              </span>
            </div>
            {order.discount_amount > 0 && (
              <div className="flex justify-between py-1.5 text-emerald-400">
                <span>Potongan Voucher ({order.voucher_code})</span>
                <span className="font-mono font-bold">-Rp {order.discount_amount.toLocaleString('id-ID')}</span>
              </div>
            )}
            <div className="mt-2 flex justify-between border-t border-purple-500/25 pt-3 text-base font-extrabold text-white">
              <span>Total Pembayaran</span>
              <span className="text-amber-300">Rp {order.total_amount.toLocaleString('id-ID')}</span>
            </div>
          </div>

          <p className="mt-4 text-center text-[11px] font-semibold italic text-purple-300">
            “{STORE_CONTACTS.fullTagline}”
          </p>
        </section>

        {/* Live Tracker Progres Joki Rank dengan Visual Progress Bar */}
        {order.service_type === 'joki' && (
          <section className="print-surface rounded-3xl border border-amber-400/35 bg-[#150B29]/95 p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <Trophy className="h-5 w-5 text-amber-400" />
                <h2 className="text-base font-extrabold text-white">Live Tracker Progres Bintang &amp; Winstreak</h2>
              </div>
              <span className="rounded-full border border-amber-300/40 bg-amber-400/15 px-3 py-0.5 text-xs font-extrabold text-amber-300">
                {gainedStars} / {targetStars} ★ ({progressPercent}%)
              </span>
            </div>

            {/* Visual Star Progress Bar */}
            <div className="no-print mt-4 flex items-center gap-3 rounded-2xl border border-purple-500/25 bg-[#0D061A] p-4">
              <img src="/images/ranks/epic.png" alt="Start" className="h-10 w-10 shrink-0 object-contain opacity-85" />
              <div className="flex-1 space-y-1.5">
                <div className="flex justify-between text-[11px] font-bold">
                  <span className="text-purple-200">Progres Push Bintang</span>
                  <span className="text-amber-300">{progressPercent}% Selesai</span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-purple-950 p-0.5">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#7C3AED] via-[#D946EF] to-amber-400 transition-all duration-500"
                    style={{ width: `${Math.max(6, progressPercent)}%` }}
                  />
                </div>
              </div>
              <img
                src={visual.icon}
                alt="Target"
                className="h-11 w-11 shrink-0 object-contain drop-shadow-[0_0_10px_rgba(251,191,36,0.5)]"
              />
            </div>

            {progressLogs.length === 0 ? (
              <p className="mt-4 rounded-xl border border-purple-500/25 bg-[#0D061A] p-4 text-xs text-purple-200/80">
                {order.payment_status === 'paid'
                  ? 'Tim penjoki sedang bersiap login ke akun kamu. Update winstreak pertama akan segera tampil di sini.'
                  : 'Progres pengerjaan joki akan berjalan segera setelah pembayaran terverifikasi.'}
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {progressLogs.map((log, idx) => (
                  <div
                    key={log.id}
                    className="rounded-2xl border border-purple-500/25 bg-[#0D061A]/90 p-4 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-extrabold text-amber-300">
                        Tahap #{idx + 1}: {log.current_rank} (+{log.stars_gained} ★)
                      </span>
                      {log.win_rate_note && (
                        <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                          {log.win_rate_note}
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 text-purple-100">{log.note}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Review Display if already reviewed */}
        {review && (
          <section className="rounded-2xl border border-purple-500/25 bg-[#150B29]/90 p-5 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-extrabold text-white">Ulasan Kamu pada Transaksi Ini</span>
              <span className="flex items-center gap-1 font-bold text-amber-400">
                <Star className="h-4 w-4 fill-amber-400" /> {review.rating}/5
              </span>
            </div>
            <p className="mt-2 text-purple-100">“{review.comment}”</p>
            {review.admin_reply && (
              <p className="mt-2 rounded-lg bg-[#0D061A] p-2.5 text-purple-300">
                <strong className="text-fuchsia-300">Balasan Admin:</strong> {review.admin_reply}
              </p>
            )}
          </section>
        )}

        <InvoiceActionsClient
          invoiceNumber={order.invoice_number}
          paymentStatus={order.payment_status}
          paymentCode={order.payment_code}
          totalAmount={order.total_amount}
          isAdmin={isAdmin}
          canReview={canReview}
        />
      </main>
    </div>
  );
}
