'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CheckCircle2, MessageCircle, Eye, EyeOff, Swords } from 'lucide-react';
import type { OrderRecord } from '@/lib/types';

function formatWaUrl(phoneRaw: string | undefined, order: OrderRecord): string | null {
  if (!phoneRaw) return null;
  let digits = phoneRaw.replace(/\D/g, '');
  if (digits.startsWith('0')) digits = '62' + digits.slice(1);
  if (digits.length < 9) return null;
  const msg = encodeURIComponent(
    `Halo kak ${order.user_name || ''}, Admin DIWS Store menginfokan terkait pesanan *${order.invoice_number}* (${order.package_name} - IGN: ${order.mlbb_nickname || '-'}): `
  );
  return `https://wa.me/${digits}?text=${msg}`;
}

export default function AdminOrdersClient({ orders }: { orders: OrderRecord[] }) {
  const router = useRouter();
  const [filterMode, setFilterMode] = useState<'all' | 'verify' | 'joki_active' | 'completed'>('all');
  const [revealedIds, setRevealedIds] = useState<Record<number, boolean>>({});
  const [selectedJoki, setSelectedJoki] = useState<OrderRecord | null>(null);
  const [currentRank, setCurrentRank] = useState('');
  const [starsGained, setStarsGained] = useState(3);
  const [winRateNote, setWinRateNote] = useState('');
  const [note, setNote] = useState('');
  const [markCompleted, setMarkCompleted] = useState(false);
  const [saving, setSaving] = useState(false);

  const visibleOrders = orders.filter((o) => {
    if (filterMode === 'verify') return o.payment_status === 'waiting_verification' || o.payment_status === 'unpaid';
    if (filterMode === 'joki_active') return o.service_type === 'joki' && o.order_status === 'processing';
    if (filterMode === 'completed') return o.order_status === 'completed';
    return true;
  });

  async function handleStatusChange(orderId: number, status: string) {
    await fetch('/api/admin/orders', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ order_id: orderId, order_status: status }),
    });
    router.refresh();
  }

  async function handleVerifyPayment(invoiceNumber: string) {
    await fetch('/api/admin/orders', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'verify_payment', invoice_number: invoiceNumber }),
    });
    router.refresh();
  }

  async function handleAddProgress(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedJoki) return;
    setSaving(true);
    try {
      const res = await fetch('/api/admin/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          order_id: selectedJoki.id,
          current_rank: currentRank,
          stars_gained: starsGained,
          win_rate_note: winRateNote,
          note,
          mark_completed: markCompleted,
        }),
      });
      if (res.ok) {
        setSelectedJoki(null);
        setCurrentRank('');
        setWinRateNote('');
        setNote('');
        setMarkCompleted(false);
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Filter Bar */}
      <div className="inline-flex flex-wrap gap-1.5 rounded-2xl border border-purple-500/30 bg-[#150B29] p-1.5">
        {[
          { key: 'all', label: `Semua (${orders.length})` },
          {
            key: 'verify',
            label: `Butuh Cek Bayar (${orders.filter((o) => o.payment_status !== 'paid').length})`,
          },
          {
            key: 'joki_active',
            label: `Antrean Joki Aktif (${orders.filter((o) => o.service_type === 'joki' && o.order_status === 'processing').length})`,
          },
          {
            key: 'completed',
            label: `Selesai (${orders.filter((o) => o.order_status === 'completed').length})`,
          },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilterMode(tab.key as typeof filterMode)}
            className={`cursor-pointer rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
              filterMode === tab.key
                ? 'bg-gradient-to-r from-[#7C3AED] to-[#C026D3] text-white shadow'
                : 'text-purple-300 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Form Update Progres Bintang Joki */}
      {selectedJoki && (
        <form
          onSubmit={handleAddProgress}
          className="rounded-3xl border border-amber-400/45 bg-gradient-to-br from-[#231044] to-[#150B29] p-6 shadow-2xl"
        >
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-extrabold text-amber-300">
              <Swords className="h-4 w-4" />
              <span>
                Update Bintang &amp; Winstreak — {selectedJoki.invoice_number} ({selectedJoki.mlbb_nickname})
              </span>
            </h2>
            <button
              type="button"
              onClick={() => setSelectedJoki(null)}
              className="cursor-pointer text-xs font-bold text-purple-300 hover:text-white"
            >
              Tutup ✕
            </button>
          </div>
          <p className="mt-1 text-xs text-purple-200/85">
            Metode: <strong>{selectedJoki.joki_login_via}</strong> ({selectedJoki.joki_account_id || 'Tanpa Login'}) ·
            Request Hero: <strong className="text-fuchsia-200">{selectedJoki.joki_request_hero}</strong>
          </p>

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-[11px] font-bold text-purple-200">Posisi Rank Saat Ini</label>
              <input
                type="text"
                required
                value={currentRank}
                onChange={(e) => setCurrentRank(e.target.value)}
                placeholder="Contoh: Mythic ★22"
                className="w-full rounded-xl border border-purple-500/35 bg-[#0C0618] px-3 py-2 text-xs text-white focus:border-amber-300 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold text-purple-200">Total Bintang Tercapai (+★)</label>
              <input
                type="number"
                min={1}
                value={starsGained}
                onChange={(e) => setStarsGained(Number(e.target.value) || 1)}
                className="w-full rounded-xl border border-purple-500/35 bg-[#0C0618] px-3 py-2 font-mono text-xs font-bold text-amber-300 focus:border-amber-300 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold text-purple-200">Badge Winstreak / MVP</label>
              <input
                type="text"
                value={winRateNote}
                onChange={(e) => setWinRateNote(e.target.value)}
                placeholder="Win Streak 8x MVP Kagura"
                className="w-full rounded-xl border border-purple-500/35 bg-[#0C0618] px-3 py-2 text-xs text-white focus:border-amber-300 focus:outline-none"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="mb-1 block text-[11px] font-bold text-purple-200">Pesan Laporan ke Pelanggan</label>
              <input
                type="text"
                required
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Push berjalan mulus full WS, target sebentar lagi selesai!"
                className="w-full rounded-xl border border-purple-500/35 bg-[#0C0618] px-3 py-2 text-xs text-white focus:border-amber-300 focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold text-emerald-300">
              <input
                type="checkbox"
                checked={markCompleted}
                onChange={(e) => setMarkCompleted(e.target.checked)}
              />
              Tandai SELESAI &amp; Hapus Otomatis Password Akun Pelanggan
            </label>
            <button
              type="submit"
              disabled={saving}
              className="cursor-pointer rounded-xl bg-gradient-to-r from-amber-400 to-orange-400 px-5 py-2 text-xs font-extrabold text-slate-950 shadow hover:brightness-105"
            >
              {saving ? 'Menyimpan...' : 'Kirim Update Progres'}
            </button>
          </div>
        </form>
      )}

      <div className="overflow-hidden rounded-2xl border border-purple-500/30 bg-[#150B29]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0D061A] text-[11px] text-purple-300 uppercase">
              <tr>
                <th className="px-4 py-3.5">Invoice &amp; Bayar</th>
                <th className="px-4 py-3.5">Pelanggan &amp; WA</th>
                <th className="px-4 py-3.5">Paket &amp; Kredensial Akun</th>
                <th className="px-4 py-3.5">Total</th>
                <th className="px-4 py-3.5">Status Order</th>
                <th className="px-4 py-3.5 text-right">Aksi Admin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-purple-500/20">
              {visibleOrders.map((o) => {
                const waUrl = formatWaUrl(o.user_phone, o);
                const isRevealed = Boolean(revealedIds[o.id]);

                return (
                  <tr key={o.id} className="hover:bg-purple-900/15">
                    <td className="px-4 py-3.5 align-top">
                      <Link
                        href={`/invoice/${o.invoice_number}`}
                        className="font-mono font-bold text-fuchsia-300 hover:underline"
                      >
                        {o.invoice_number}
                      </Link>
                      <span className="block text-[10px] text-purple-300/75">{o.payment_method}</span>
                      {o.payment_proof_note && (
                        <span className="mt-1 block max-w-[180px] truncate rounded bg-purple-900/40 px-1.5 py-0.5 text-[10px] text-amber-200">
                          Bukti: {o.payment_proof_note}
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-3.5 align-top">
                      <span className="font-bold text-white">{o.user_name}</span>
                      <span className="block text-[10px] text-purple-300/75">{o.user_phone || o.user_email}</span>
                      {waUrl && (
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1.5 inline-flex items-center gap-1 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-300 hover:bg-emerald-500/20"
                        >
                          <MessageCircle className="h-3 w-3" />
                          Chat WA
                        </a>
                      )}
                    </td>

                    <td className="px-4 py-3.5 align-top">
                      <span className="font-bold text-white">{o.package_name}</span>
                      <span className="block text-[11px] text-purple-200">
                        IGN: <strong>{o.mlbb_nickname}</strong> ({o.mlbb_user_id} / {o.mlbb_zone_id})
                      </span>
                      {o.service_type === 'joki' && (
                        <div className="mt-1 space-y-0.5 text-[10px] text-purple-300">
                          <span className="block">
                            Hero: <strong className="text-amber-200">{o.joki_request_hero}</strong>
                          </span>
                          {o.joki_account_id && (
                            <span className="block">
                              Login ({o.joki_login_via}): <code className="text-fuchsia-200">{o.joki_account_id}</code>
                            </span>
                          )}
                          {o.joki_password_note && (
                            <div className="flex items-center gap-1.5">
                              <span>
                                Akses:{' '}
                                <code className="text-purple-100">
                                  {isRevealed ? o.joki_password_note : '••••••••••••'}
                                </code>
                              </span>
                              <button
                                type="button"
                                onClick={() => setRevealedIds((p) => ({ ...p, [o.id]: !p[o.id] }))}
                                className="cursor-pointer text-fuchsia-300 hover:text-white"
                                title="Tampilkan / Sembunyikan"
                              >
                                {isRevealed ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </td>

                    <td className="px-4 py-3.5 align-top font-mono font-bold text-white">
                      Rp {o.total_amount.toLocaleString('id-ID')}
                      <span
                        className={`mt-1 inline-block rounded-full px-2 py-0.5 font-sans text-[10px] font-extrabold ${
                          o.payment_status === 'paid'
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : o.payment_status === 'waiting_verification'
                              ? 'bg-fuchsia-500/20 text-fuchsia-200'
                              : 'bg-amber-500/15 text-amber-300'
                        }`}
                      >
                        {o.payment_status === 'paid'
                          ? 'LUNAS'
                          : o.payment_status === 'waiting_verification'
                            ? 'MENUNGGU ACC'
                            : 'BELUM BAYAR'}
                      </span>
                    </td>

                    <td className="px-4 py-3.5 align-top">
                      <select
                        value={o.order_status}
                        onChange={(e) => handleStatusChange(o.id, e.target.value)}
                        className="rounded-lg border border-purple-500/35 bg-[#0C0618] px-2.5 py-1.5 text-xs font-bold text-white focus:border-fuchsia-400 focus:outline-none"
                      >
                        <option value="pending">Pending</option>
                        <option value="processing">Processing</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>

                    <td className="space-y-1.5 px-4 py-3.5 text-right align-top">
                      {o.payment_status !== 'paid' && (
                        <button
                          type="button"
                          onClick={() => handleVerifyPayment(o.invoice_number)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-emerald-500 px-2.5 py-1.5 text-[11px] font-extrabold text-slate-950 shadow hover:bg-emerald-400"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          ACC Lunas
                        </button>
                      )}
                      {o.service_type === 'joki' ? (
                        <div>
                          <button
                            type="button"
                            onClick={() => setSelectedJoki(o)}
                            className="cursor-pointer rounded-lg border border-amber-400/40 bg-amber-400/15 px-3 py-1.5 text-[11px] font-extrabold text-amber-300 hover:bg-amber-400/25"
                          >
                            + Update ★
                          </button>
                        </div>
                      ) : (
                        <span className="block text-[10px] text-purple-400">Top-Up Instan</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
