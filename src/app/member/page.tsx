import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ShoppingBag, Trophy, Ticket, ExternalLink } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { getCurrentUser } from '@/lib/auth';
import { listOrders, listVouchers } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function MemberDashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login');

  const [orders, vouchers] = await Promise.all([listOrders(user.id), listVouchers(true)]);
  const totalSpent = orders
    .filter((o) => o.payment_status === 'paid')
    .reduce((acc, o) => acc + o.total_amount, 0);
  const activeJoki = orders.filter((o) => o.service_type === 'joki' && o.order_status === 'processing').length;

  return (
    <div className="min-h-screen bg-[#0C0617]">
      <Navbar />

      <main className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-purple-400/30 bg-gradient-to-r from-[#381868] via-[#220E42] to-[#150A28] p-6">
          <div className="flex items-center gap-4">
            <img
              src="/images/ranks/mythic.png"
              alt="Member Rank"
              className="h-14 w-14 object-contain drop-shadow-[0_4px_12px_rgba(168,85,247,0.6)]"
            />
            <div>
              <span className="rounded-full border border-fuchsia-400/40 bg-fuchsia-500/15 px-3 py-0.5 text-[10px] font-extrabold text-fuchsia-200">
                ROLE: USER / MEMBER · PASTI WS
              </span>
              <h1 className="mt-1.5 text-2xl font-extrabold text-white">Halo, {user.name}</h1>
              <p className="text-xs text-purple-200/80">
                {user.email} · {user.phone}
              </p>
            </div>
          </div>
          <Link
            href="/#katalog"
            className="rounded-xl bg-gradient-to-r from-amber-400 to-orange-400 px-5 py-3 text-xs font-extrabold text-slate-950 shadow-lg shadow-amber-500/25 hover:brightness-105"
          >
            + Order Joki / Top-Up Baru
          </Link>
        </div>

        {/* 3 Member KPI Cards */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-purple-500/30 bg-[#150B29] p-5">
            <div className="flex items-center justify-between text-purple-300">
              <span className="text-xs font-bold">Total Pesanan Saya</span>
              <ShoppingBag className="h-4 w-4 text-fuchsia-400" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-white">{orders.length} Transaksi</p>
            <p className="mt-1 text-[11px] text-purple-300/80">
              Akumulasi belanja: Rp {totalSpent.toLocaleString('id-ID')}
            </p>
          </div>

          <div className="rounded-2xl border border-purple-500/30 bg-[#150B29] p-5">
            <div className="flex items-center justify-between text-purple-300">
              <span className="text-xs font-bold">Joki Sedang Dikerjakan</span>
              <Trophy className="h-4 w-4 text-amber-400" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-amber-300">{activeJoki} Akun Aktif</p>
            <p className="mt-1 text-[11px] text-purple-300/80">Klik detail invoice untuk pantau progres bintang</p>
          </div>

          <div className="rounded-2xl border border-purple-500/30 bg-[#150B29] p-5">
            <div className="flex items-center justify-between text-purple-300">
              <span className="text-xs font-bold">Voucher Promo Tersedia</span>
              <Ticket className="h-4 w-4 text-emerald-400" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-emerald-400">{vouchers.length} Kupon</p>
            <p className="mt-1 text-[11px] text-purple-300/80">
              Kode aktif: {vouchers.map((v) => v.code).join(', ') || '-'}
            </p>
          </div>
        </div>

        {/* Riwayat Transaksi Pelanggan */}
        <section className="overflow-hidden rounded-2xl border border-purple-500/30 bg-[#150B29]">
          <div className="border-b border-purple-500/20 px-6 py-4">
            <h2 className="text-sm font-extrabold text-white">Riwayat Transaksi Top-Up &amp; Joki Rank</h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#0D061A] text-[11px] text-purple-300 uppercase">
                <tr>
                  <th className="px-5 py-3.5">No. Invoice</th>
                  <th className="px-5 py-3.5">Layanan</th>
                  <th className="px-5 py-3.5">Target Akun MLBB</th>
                  <th className="px-5 py-3.5">Total Bayar</th>
                  <th className="px-5 py-3.5">Pembayaran</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-500/20">
                {orders.map((o) => (
                  <tr key={o.id} className="hover:bg-purple-900/20">
                    <td className="px-5 py-3.5 font-mono font-bold text-fuchsia-300">{o.invoice_number}</td>
                    <td className="px-5 py-3.5">
                      <span className="font-bold text-white">{o.package_name}</span>
                      <span className="block text-[10px] text-purple-300/75 uppercase">{o.service_type}</span>
                    </td>
                    <td className="px-5 py-3.5 text-purple-100">
                      {o.mlbb_nickname} <span className="text-purple-400">({o.mlbb_user_id})</span>
                    </td>
                    <td className="px-5 py-3.5 font-mono font-bold text-white">
                      Rp {o.total_amount.toLocaleString('id-ID')}
                    </td>
                    <td className="px-5 py-3.5">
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
                          ? 'LUNAS'
                          : o.payment_status === 'waiting_verification'
                            ? 'MENUNGGU ACC'
                            : 'BELUM BAYAR'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-bold text-purple-100 capitalize">{o.order_status}</td>
                    <td className="px-5 py-3.5 text-right">
                      <Link
                        href={`/invoice/${o.invoice_number}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-purple-500/30 bg-purple-900/40 px-3 py-1.5 text-[11px] font-bold text-fuchsia-200 hover:bg-purple-800/60"
                      >
                        <span>Detail</span>
                        <ExternalLink className="h-3 w-3" />
                      </Link>
                    </td>
                  </tr>
                ))}
                {orders.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-purple-300">
                      Belum ada transaksi. Pilih paket Top-Up atau Joki di halaman katalog!
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
