'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, Printer, Star, Copy, Check, ShieldCheck, Zap, UploadCloud } from 'lucide-react';
import type { PaymentStatus } from '@/lib/types';

export default function InvoiceActionsClient({
  invoiceNumber,
  paymentStatus,
  paymentCode,
  totalAmount,
  isAdmin,
  canReview,
}: {
  invoiceNumber: string;
  paymentStatus: PaymentStatus;
  paymentCode: string;
  totalAmount: number;
  isAdmin: boolean;
  canReview: boolean;
}) {
  const router = useRouter();
  const [proofNote, setProofNote] = useState('');
  const [payFeedback, setPayFeedback] = useState('');
  const [paying, setPaying] = useState(false);
  const [copiedField, setCopiedField] = useState<'code' | 'amount' | null>(null);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewMsg, setReviewMsg] = useState('');
  const [sendingReview, setSendingReview] = useState(false);

  async function copyText(value: string, field: 'code' | 'amount') {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 1800);
    } catch {
      // ignore clipboard errors
    }
  }

  async function handlePaymentAction(mode: 'submit_proof' | 'verify_admin' | 'simulate_qris') {
    setPaying(true);
    setPayFeedback('');
    try {
      const res = await fetch(`/api/orders/${invoiceNumber}/pay`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode, proof_note: proofNote }),
      });
      const data = await res.json();
      setPayFeedback(data.message || '');
      if (res.ok) {
        router.refresh();
      }
    } finally {
      setPaying(false);
    }
  }

  async function handleSubmitReview(e: React.FormEvent) {
    e.preventDefault();
    setSendingReview(true);
    setReviewMsg('');
    try {
      const res = await fetch(`/api/orders/${invoiceNumber}/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rating, comment }),
      });
      const data = await res.json();
      setReviewMsg(data.message || 'Ulasan terkirim.');
      if (res.ok) {
        setComment('');
        router.refresh();
      }
    } finally {
      setSendingReview(false);
    }
  }

  return (
    <div className="no-print space-y-5">
      {/* Quick Copy Buttons for Unpaid Orders */}
      {paymentStatus !== 'paid' && (
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => copyText(paymentCode, 'code')}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-purple-500/35 bg-[#150B29] px-3.5 py-2 text-xs font-bold text-purple-100 transition hover:border-amber-300"
          >
            {copiedField === 'code' ? (
              <Check className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-amber-300" />
            )}
            <span>{copiedField === 'code' ? 'Kode Disalin!' : `Salin Kode Bayar (${paymentCode})`}</span>
          </button>

          <button
            type="button"
            onClick={() => copyText(String(totalAmount), 'amount')}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-purple-500/35 bg-[#150B29] px-3.5 py-2 text-xs font-bold text-purple-100 transition hover:border-amber-300"
          >
            {copiedField === 'amount' ? (
              <Check className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-fuchsia-300" />
            )}
            <span>
              {copiedField === 'amount'
                ? 'Nominal Disalin!'
                : `Salin Nominal (Rp ${totalAmount.toLocaleString('id-ID')})`}
            </span>
          </button>
        </div>
      )}

      {/* Payment Confirmation Box */}
      {paymentStatus === 'unpaid' && (
        <div className="rounded-3xl border border-purple-400/35 bg-[#150B29] p-6 shadow-xl">
          <h3 className="text-sm font-extrabold text-white">Konfirmasi Bukti Pembayaran</h3>
          <p className="mt-0.5 text-xs text-purple-300/80">
            Sudah transfer atau scan QRIS? Masukkan Nama Pengirim &amp; Nomor Referensi agar segera diverifikasi Admin:
          </p>

          <div className="mt-3.5 flex flex-col gap-2.5 sm:flex-row">
            <input
              type="text"
              value={proofNote}
              onChange={(e) => setProofNote(e.target.value)}
              placeholder="Contoh: DANA a.n. Rizky Pratama - Ref 881920"
              className="flex-1 rounded-xl border border-purple-500/35 bg-[#0D061A] px-3.5 py-2.5 text-xs text-white placeholder-purple-400/45 focus:border-fuchsia-400 focus:outline-none"
            />
            <button
              type="button"
              disabled={paying}
              onClick={() => handlePaymentAction('submit_proof')}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-400 px-5 py-2.5 text-xs font-extrabold text-slate-950 shadow-md transition hover:brightness-105 disabled:opacity-60"
            >
              <UploadCloud className="h-4 w-4" />
              <span>{paying ? 'Mengirim...' : 'Kirim Konfirmasi Bayar'}</span>
            </button>
          </div>

          {payFeedback && <p className="mt-2.5 text-xs font-bold text-amber-300">{payFeedback}</p>}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-purple-500/20 pt-3.5">
            <span className="text-[11px] text-purple-300/75">
              {isAdmin
                ? 'Anda login sebagai Role Admin — bisa langsung verifikasi lunas:'
                : 'Mode Pengujian / Simulasi Webhook Payment Gateway:'}
            </span>
            {isAdmin ? (
              <button
                type="button"
                disabled={paying}
                onClick={() => handlePaymentAction('verify_admin')}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-extrabold text-slate-950 transition hover:bg-emerald-400"
              >
                <ShieldCheck className="h-4 w-4" />
                <span>✔ ACC Lunas Sekarang (Role Admin)</span>
              </button>
            ) : process.env.NODE_ENV !== 'production' ? (
              <button
                type="button"
                disabled={paying}
                onClick={() => handlePaymentAction('simulate_qris')}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-purple-400/35 bg-purple-900/40 px-3.5 py-1.5 text-[11px] font-bold text-fuchsia-200 transition hover:border-fuchsia-300 hover:bg-purple-800/50"
              >
                <Zap className="h-3.5 w-3.5 text-amber-300" />
                <span>Simulasi Callback QRIS Otomatis (Demo)</span>
              </button>
            ) : null}
          </div>
        </div>
      )}

      {/* Waiting Verification Box */}
      {paymentStatus === 'waiting_verification' && (
        <div className="rounded-3xl border border-fuchsia-400/40 bg-gradient-to-r from-[#28114B] to-[#170B2D] p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-fuchsia-500/20 px-3 py-0.5 text-[11px] font-extrabold text-fuchsia-200">
                ● MENUNGGU VERIFIKASI ADMIN
              </span>
              <p className="mt-1.5 text-xs text-purple-100">
                Bukti pembayaran kamu sudah masuk! Admin DIWS Store sedang mengecek mutasi (estimasi 1-3 menit).
              </p>
            </div>

            {isAdmin && (
              <button
                type="button"
                disabled={paying}
                onClick={() => handlePaymentAction('verify_admin')}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 px-5 py-3 text-xs font-extrabold text-slate-950 shadow-lg transition hover:brightness-105"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>✔ Verifikasi &amp; ACC Lunas (Role Admin)</span>
              </button>
            )}
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-purple-500/35 bg-[#150B29] px-4 py-3 text-xs font-bold text-purple-100 transition hover:border-fuchsia-400"
        >
          <Printer className="h-4 w-4 text-fuchsia-400" />
          <span>Cetak E-Invoice Resmi (A4 / PDF)</span>
        </button>
      </div>

      {canReview && (
        <form onSubmit={handleSubmitReview} className="rounded-2xl border border-purple-500/35 bg-[#150B29] p-5">
          <h3 className="text-sm font-extrabold text-white">Beri Rating &amp; Testimoni Winstreak</h3>
          <p className="mt-0.5 text-xs text-purple-300/80">
            Pesanan kamu telah selesai! Bagikan pengalaman Joki / Top-Up di DIWS STORE:
          </p>

          <div className="mt-3 flex items-center gap-1.5">
            {[1, 2, 3, 4, 5].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => setRating(num)}
                className="cursor-pointer p-1"
              >
                <Star
                  className={`h-6 w-6 ${
                    num <= rating ? 'fill-amber-400 text-amber-400' : 'text-purple-900'
                  }`}
                />
              </button>
            ))}
            <span className="ml-2 text-xs font-bold text-amber-300">{rating} / 5 Bintang</span>
          </div>

          <textarea
            required
            rows={2}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Tulis pengalaman kamu menggunakan layanan DIWS STORE..."
            className="mt-3 w-full rounded-xl border border-purple-500/35 bg-[#0D061A] p-3 text-xs text-white focus:border-fuchsia-400 focus:outline-none"
          />

          {reviewMsg && <p className="mt-2 text-xs font-bold text-emerald-400">{reviewMsg}</p>}

          <button
            type="submit"
            disabled={sendingReview}
            className="mt-3 cursor-pointer rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#C026D3] px-4 py-2 text-xs font-extrabold text-white hover:brightness-110"
          >
            {sendingReview ? 'Mengirim...' : 'Kirim Testimoni'}
          </button>
        </form>
      )}
    </div>
  );
}
