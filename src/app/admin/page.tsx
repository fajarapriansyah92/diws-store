import Link from 'next/link';
import { Wallet, Swords, ShoppingBag, Users, ArrowRight, BellRing } from 'lucide-react';
import { getAdminStats, listOrders } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const [stats, orders] = await Promise.all([getAdminStats(), listOrders()]);

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-block rounded-full border border-amber-400/40 bg-amber-400/15 px-3 py-0.5 text-[10px] font-extrabold text-amber-300">
            ROLE: ADMINISTRATOR · PANEL OPERASIONAL
          </span>
          <h1 className="mt-1.5 text-2xl font-extrabold text-white">Dashboard Kontrol DIWS STORE</h1>
          <p className="text-xs text-purple-300/80">
            Ringkasan real-time penjualan Top-Up Diamond, antrean Joki Push Rank, verifikasi bayar, dan member
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/admin/packages"
            className="rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#C026D3] px-4 py-2.5 text-xs font-extrabold text-white shadow-md shadow-purple-600/30 hover:brightness-110"
          >
            + Tambah Paket Layanan
          </Link>
          <Link
            href="/admin/reports"
            className="rounded-xl border border-purple-500/35 bg-[#150B29] px-4 py-2.5 text-xs font-bold text-purple-100 hover:border-amber-300"
          >
            Cetak Laporan A4
          </Link>
        </div>
      </div>

      {/* Alert Banner if Waiting Payment Verification */}
      {stats.waitingVerificationCount > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-fuchsia-400/45 bg-gradient-to-r from-fuchsia-600/25 via-purple-900/40 to-[#150B29] p-4">
          <div className="flex items-center gap-3">
            <BellRing className="h-5 w-5 animate-bounce text-amber-300" />
            <div className="text-xs">
              <p className="font-extrabold text-white">
                Ada {stats.waitingVerificationCount} Pesanan Menunggu Verifikasi Pembayaran!
              </p>
              <p className="text-purple-200/85">
                Pelanggan sudah mengirim konfirmasi bukti bayar. Cek dan klik ACC Lunas agar joki segera diproses.
              </p>
            </div>
          </div>
          <Link
            href="/admin/orders"
            className="rounded-xl bg-amber-400 px-4 py-2 text-xs font-extrabold text-slate-950 shadow hover:brightness-105"
          >
            Verifikasi Sekarang →
          </Link>
        </div>
      )}

      {/* 4 KPI Cards */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl bg-gradient-to-br from-[#6D28D9] via-[#7E22CE] to-[#C026D3] p-5 text-white shadow-lg shadow-purple-700/30">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-purple-100">Total Pendapatan Lunas</span>
            <Wallet className="h-5 w-5 text-amber-300" />
          </div>
          <p className="mt-3 text-2xl font-extrabold">Rp {stats.totalRevenue.toLocaleString('id-ID')}</p>
          <p className="mt-1 text-[11px] text-purple-100">{stats.paidOrdersCount} transaksi terverifikasi</p>
        </div>

        <div className="rounded-2xl border border-purple-500/30 bg-[#150B29] p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-purple-300">Antrean Joki Aktif</span>
            <Swords className="h-5 w-5 text-amber-400" />
          </div>
          <p className="mt-3 text-2xl font-extrabold text-amber-300">{stats.activeJokiCount} Akun Push</p>
          <p className="mt-1 text-[11px] text-purple-300/80">
            {stats.waitingVerificationCount} menunggu ACC bayar
          </p>
        </div>

        <div className="rounded-2xl border border-purple-500/30 bg-[#150B29] p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-purple-300">Total Transaksi Masuk</span>
            <ShoppingBag className="h-5 w-5 text-fuchsia-400" />
          </div>
          <p className="mt-3 text-2xl font-extrabold text-white">{stats.totalOrders} Invoice</p>
          <p className="mt-1 text-[11px] text-emerald-400">Rating Kepuasan ★ {stats.averageRating}/5.0</p>
        </div>

        <div className="rounded-2xl border border-purple-500/30 bg-[#150B29] p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-purple-300">Member &amp; Paket Aktif</span>
            <Users className="h-5 w-5 text-emerald-400" />
          </div>
          <p className="mt-3 text-2xl font-extrabold text-white">
            {stats.memberCount} Member · {stats.activePackagesCount} Paket
          </p>
          <p className="mt-1 text-[11px] text-purple-300/80">{stats.activeVouchersCount} voucher promo aktif</p>
        </div>
      </section>

      {/* Breakdown Omzet Top-Up vs Joki */}
      <section className="grid gap-4 md:grid-cols-2">
        <div className="flex items-center gap-4 rounded-2xl border border-purple-500/30 bg-[#150B29] p-5">
          <img src="/images/items/diamond.png" alt="Diamond" className="h-12 w-12 shrink-0 object-contain" />
          <div>
            <span className="text-xs font-extrabold tracking-wide text-fuchsia-300 uppercase">
              Kontribusi Top-Up Diamond
            </span>
            <p className="mt-1 text-xl font-extrabold text-white">
              Rp {stats.topupRevenue.toLocaleString('id-ID')}
            </p>
            <p className="mt-0.5 text-xs text-purple-300/80">
              Diamond &amp; Weekly Diamond Pass diproses instan setelah pembayaran lunas.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-purple-500/30 bg-[#150B29] p-5">
          <img
            src="/images/ranks/mythical-immortal.png"
            alt="Joki Rank"
            className="h-14 w-14 shrink-0 object-contain"
          />
          <div>
            <span className="text-xs font-extrabold tracking-wide text-amber-300 uppercase">
              Kontribusi Jasa Joki Push Rank
            </span>
            <p className="mt-1 text-xl font-extrabold text-white">
              Rp {stats.jokiRevenue.toLocaleString('id-ID')}
            </p>
            <p className="mt-0.5 text-xs text-purple-300/80">
              Joki Eceran, Paketan Auto WS, &amp; Custom Kalkulator All Tier MLBB.
            </p>
          </div>
        </div>
      </section>

      {/* Tabel Pesanan Terbaru */}
      <section className="overflow-hidden rounded-2xl border border-purple-500/30 bg-[#150B29]">
        <div className="flex items-center justify-between border-b border-purple-500/20 px-6 py-4">
          <h2 className="text-sm font-extrabold text-white">Pesanan Masuk Terbaru</h2>
          <Link href="/admin/orders" className="inline-flex items-center gap-1 text-xs font-bold text-amber-300">
            Kelola Semua <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0D061A] text-[11px] text-purple-300 uppercase">
              <tr>
                <th className="px-5 py-3">Invoice</th>
                <th className="px-5 py-3">Pelanggan</th>
                <th className="px-5 py-3">Layanan</th>
                <th className="px-5 py-3">Total</th>
                <th className="px-5 py-3">Pembayaran</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-purple-500/20">
              {orders.slice(0, 6).map((o) => (
                <tr key={o.id} className="hover:bg-purple-900/20">
                  <td className="px-5 py-3 font-mono font-bold text-fuchsia-300">
                    <Link href={`/invoice/${o.invoice_number}`} className="hover:underline">
                      {o.invoice_number}
                    </Link>
                  </td>
                  <td className="px-5 py-3 text-purple-100">{o.user_name}</td>
                  <td className="px-5 py-3 text-purple-200">{o.package_name}</td>
                  <td className="px-5 py-3 font-mono font-bold text-white">
                    Rp {o.total_amount.toLocaleString('id-ID')}
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                        o.payment_status === 'paid'
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : o.payment_status === 'waiting_verification'
                            ? 'bg-fuchsia-500/20 text-fuchsia-200'
                            : 'bg-amber-500/15 text-amber-300'
                      }`}
                    >
                      {o.payment_status === 'paid'
                        ? 'PAID'
                        : o.payment_status === 'waiting_verification'
                          ? 'CEK BUKTI'
                          : 'UNPAID'}
                    </span>
                  </td>
                  <td className="px-5 py-3 font-bold text-purple-100 capitalize">{o.order_status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
