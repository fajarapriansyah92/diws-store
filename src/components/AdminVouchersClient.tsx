'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Ticket, PlusCircle, Power, CheckCircle2 } from 'lucide-react';
import type { VoucherItem } from '@/lib/types';

function formatIdr(value: number) {
  return 'Rp ' + Math.round(value).toLocaleString('id-ID');
}

export default function AdminVouchersClient({ initialVouchers }: { initialVouchers: VoucherItem[] }) {
  const router = useRouter();
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [discountPercent, setDiscountPercent] = useState('15');
  const [minOrder, setMinOrder] = useState('25000');
  const [maxDiscount, setMaxDiscount] = useState('30000');
  const [quota, setQuota] = useState('50');
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Kirim data voucher baru ke endpoint API Admin
  async function handleCreateVoucher(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin/vouchers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: code.trim().toUpperCase(),
          name: name.trim(),
          discount_percent: Number(discountPercent),
          min_order: Number(minOrder || 0),
          max_discount: maxDiscount ? Number(maxDiscount) : null,
          quota: Number(quota || 25),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: data.message || 'Gagal menambah voucher.' });
      } else {
        setFeedback({ type: 'ok', text: data.message || 'Voucher promo berhasil ditambahkan.' });
        setCode('');
        setName('');
        router.refresh();
      }
    } catch {
      setFeedback({ type: 'err', text: 'Terjadi gangguan jaringan saat menyimpan voucher.' });
    } finally {
      setLoading(false);
    }
  }

  // Aktifkan / nonaktifkan status voucher promo
  async function handleToggle(id: number) {
    await fetch('/api/admin/vouchers', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    router.refresh();
  }

  return (
    <div className="space-y-8">
      {/* Form Buat Kode Voucher Baru */}
      <form
        onSubmit={handleCreateVoucher}
        className="rounded-2xl border border-purple-500/30 bg-[#150B29] p-6 shadow-lg"
      >
        <div className="mb-4 flex items-center gap-2.5">
          <PlusCircle className="h-5 w-5 text-fuchsia-400" />
          <h2 className="text-base font-extrabold text-white">Buat Kode Voucher Promo Baru</h2>
        </div>

        {feedback && (
          <div
            className={`mb-4 flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-bold ${
              feedback.type === 'ok'
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                : 'border-rose-500/30 bg-rose-500/10 text-rose-300'
            }`}
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{feedback.text}</span>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-bold text-purple-200">Kode Voucher</label>
            <input
              type="text"
              required
              placeholder="Contoh: SAVAGE25"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              className="w-full rounded-xl border border-purple-500/35 bg-[#0C0618] px-3.5 py-2.5 text-xs font-bold uppercase text-white focus:border-fuchsia-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-purple-200">Nama Kampanye Promo</label>
            <input
              type="text"
              required
              placeholder="Diskon Push Rank Akhir Season"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-purple-500/35 bg-[#0C0618] px-3.5 py-2.5 text-xs text-white focus:border-fuchsia-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-purple-200">Persentase Diskon (%)</label>
            <input
              type="number"
              min={1}
              max={90}
              required
              value={discountPercent}
              onChange={(e) => setDiscountPercent(e.target.value)}
              className="w-full rounded-xl border border-purple-500/35 bg-[#0C0618] px-3.5 py-2.5 text-xs text-white focus:border-fuchsia-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-purple-200">Minimal Belanja (Rp)</label>
            <input
              type="number"
              min={0}
              required
              value={minOrder}
              onChange={(e) => setMinOrder(e.target.value)}
              className="w-full rounded-xl border border-purple-500/35 bg-[#0C0618] px-3.5 py-2.5 text-xs text-white focus:border-fuchsia-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-purple-200">Maksimal Potongan (Rp)</label>
            <input
              type="number"
              min={0}
              placeholder="Kosongkan jika tanpa batas"
              value={maxDiscount}
              onChange={(e) => setMaxDiscount(e.target.value)}
              className="w-full rounded-xl border border-purple-500/35 bg-[#0C0618] px-3.5 py-2.5 text-xs text-white focus:border-fuchsia-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-purple-200">Kuota Klaim</label>
            <input
              type="number"
              min={1}
              required
              value={quota}
              onChange={(e) => setQuota(e.target.value)}
              className="w-full rounded-xl border border-purple-500/35 bg-[#0C0618] px-3.5 py-2.5 text-xs text-white focus:border-fuchsia-400 focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="cursor-pointer rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#C026D3] px-5 py-2.5 text-xs font-extrabold text-white shadow-md transition hover:opacity-95 disabled:opacity-50"
          >
            {loading ? 'Menyimpan...' : 'Simpan Voucher Promo'}
          </button>
        </div>
      </form>

      {/* Tabel Daftar Voucher */}
      <div className="overflow-hidden rounded-2xl border border-purple-500/30 bg-[#150B29]">
        <div className="border-b border-purple-500/30 px-6 py-4">
          <h2 className="text-sm font-extrabold text-white">Daftar Voucher Promo ({initialVouchers.length})</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0D061A] text-[11px] uppercase text-purple-300/80">
              <tr>
                <th className="px-5 py-3.5">Kode</th>
                <th className="px-5 py-3.5">Nama Promo</th>
                <th className="px-5 py-3.5">Potongan</th>
                <th className="px-5 py-3.5">Min. Order</th>
                <th className="px-5 py-3.5">Pemakaian Kuota</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-purple-500/20">
              {initialVouchers.map((v) => (
                <tr key={v.id} className="hover:bg-purple-900/20">
                  <td className="px-5 py-3.5">
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/30 bg-amber-400/10 px-2.5 py-1 font-mono font-extrabold text-amber-300">
                      <Ticket className="h-3.5 w-3.5" />
                      {v.code}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 font-semibold text-purple-100">{v.name}</td>
                  <td className="px-5 py-3.5 text-fuchsia-300 font-bold">
                    {v.discount_percent}%
                    {v.max_discount ? (
                      <span className="block text-[11px] font-normal text-purple-300/80">
                        Maks. {formatIdr(v.max_discount)}
                      </span>
                    ) : null}
                  </td>
                  <td className="px-5 py-3.5 text-purple-200">{formatIdr(v.min_order)}</td>
                  <td className="px-5 py-3.5 text-purple-200">
                    <span className="font-bold text-white">{v.used_count}</span> / {v.quota} klaim
                  </td>
                  <td className="px-5 py-3.5">
                    {v.is_active ? (
                      <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-300">
                        Aktif
                      </span>
                    ) : (
                      <span className="rounded-full bg-purple-950 px-2.5 py-1 text-[11px] font-bold text-purple-300/80">
                        Nonaktif
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => handleToggle(v.id)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-purple-500/35 bg-[#0C0618] px-3 py-1.5 text-[11px] font-bold text-purple-100 hover:border-fuchsia-400 hover:text-fuchsia-300"
                    >
                      <Power className="h-3.5 w-3.5" />
                      {v.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
