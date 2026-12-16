import { listOrders, getAdminStats } from '@/lib/db';
import { formatRupiah } from '@/lib/auth';
import PrintButton from '@/components/PrintButton';

export const dynamic = 'force-dynamic';

export default async function AdminReportsPage() {
  const [orders, stats] = await Promise.all([listOrders(), getAdminStats()]);
  const paidOrders = orders.filter((o) => o.payment_status === 'paid');
  const printedDate = new Date().toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-fuchsia-400">
            Rekapitulasi Keuangan & Operasional
          </span>
          <h1 className="mt-1 text-2xl font-extrabold text-white">Laporan Penjualan Top-Up & Joki (A4)</h1>
          <p className="mt-1 text-xs text-purple-300/80">
            Laporan transaksi resmi DIWS STORE yang siap dicetak ke kertas A4 atau disimpan sebagai dokumen PDF.
          </p>
        </div>
        <PrintButton />
      </div>

      {/* Lembar Cetak Resmi A4 */}
      <div className="print-surface rounded-2xl border border-purple-500/30 bg-[#150B29] p-6 sm:p-8 shadow-xl">
        {/* Kop Laporan */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-purple-500/35 pb-5">
          <div>
            <h2 className="text-xl font-extrabold tracking-tight">DIWS STORE â€” MOBILE LEGENDS SERVICE CENTER</h2>
            <p className="mt-0.5 text-xs opacity-80">
              Layanan Top-Up Diamond Resmi & Jasa Push Rank Profesional Berbasis Web
            </p>
            <p className="mt-0.5 text-[11px] opacity-70">
              Dokumen: Rekapitulasi Pendapatan Transaksi Lunas â€¢ Tanggal Cetak: {printedDate}
            </p>
          </div>
          <div className="text-right text-xs">
            <span className="inline-block rounded-lg border border-fuchsia-500/40 bg-fuchsia-500/10 px-3 py-1 font-extrabold text-fuchsia-400">
              LAPORAN KEUANGAN RESMI
            </span>
          </div>
        </div>

        {/* Ringkasan Angka */}
        <div className="mt-6 grid gap-4 sm:grid-cols-4">
          <div className="print-surface rounded-xl border border-purple-500/30 bg-[#0D061A] p-4">
            <p className="text-[11px] font-bold uppercase opacity-70">Total Pendapatan Bersih</p>
            <p className="mt-1 text-lg font-extrabold text-emerald-400">{formatRupiah(stats.totalRevenue)}</p>
          </div>
          <div className="print-surface rounded-xl border border-purple-500/30 bg-[#0D061A] p-4">
            <p className="text-[11px] font-bold uppercase opacity-70">Omzet Top-Up Diamond</p>
            <p className="mt-1 text-lg font-extrabold text-fuchsia-400">{formatRupiah(stats.topupRevenue)}</p>
          </div>
          <div className="print-surface rounded-xl border border-purple-500/30 bg-[#0D061A] p-4">
            <p className="text-[11px] font-bold uppercase opacity-70">Omzet Jasa Joki Rank</p>
            <p className="mt-1 text-lg font-extrabold text-amber-300">{formatRupiah(stats.jokiRevenue)}</p>
          </div>
          <div className="print-surface rounded-xl border border-purple-500/30 bg-[#0D061A] p-4">
            <p className="text-[11px] font-bold uppercase opacity-70">Transaksi Lunas</p>
            <p className="mt-1 text-lg font-extrabold">
              {stats.paidOrdersCount} / {stats.totalOrders} Invoice
            </p>
          </div>
        </div>

        {/* Tabel Detail Transaksi Lunas */}
        <div className="mt-6 overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-y border-purple-500/35 text-[11px] uppercase opacity-80">
                <th className="py-3 pr-3">No</th>
                <th className="px-3 py-3">No. Invoice</th>
                <th className="px-3 py-3">Pelanggan</th>
                <th className="px-3 py-3">Layanan & Paket</th>
                <th className="px-3 py-3">Metode</th>
                <th className="px-3 py-3">Status Order</th>
                <th className="py-3 pl-3 text-right">Total Dibayar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-purple-500/20">
              {paidOrders.map((ord, idx) => (
                <tr key={ord.id}>
                  <td className="py-3 pr-3 font-semibold">{idx + 1}</td>
                  <td className="px-3 py-3 font-mono font-bold">{ord.invoice_number}</td>
                  <td className="px-3 py-3">{ord.user_name || `User #${ord.user_id}`}</td>
                  <td className="px-3 py-3">
                    <span className="font-bold">{ord.package_name}</span>
                    <span className="ml-1.5 text-[10px] uppercase opacity-75">
                      ({ord.service_type === 'topup' ? 'Top-Up' : 'Joki Rank'} x{ord.quantity})
                    </span>
                  </td>
                  <td className="px-3 py-3">{ord.payment_method}</td>
                  <td className="px-3 py-3 uppercase font-semibold">{ord.order_status}</td>
                  <td className="py-3 pl-3 text-right font-extrabold">{formatRupiah(ord.total_amount)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-purple-500/35 font-extrabold">
                <td colSpan={6} className="py-3.5 pr-3 text-right uppercase">
                  Grand Total Pendapatan Lunas
                </td>
                <td className="py-3.5 pl-3 text-right text-sm text-emerald-400">
                  {formatRupiah(stats.totalRevenue)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Kolom Pengesahan Cetak */}
        <div className="mt-10 flex justify-end">
          <div className="w-56 text-center text-xs">
            <p>Tangerang Selatan, {printedDate}</p>
            <p className="mt-1 font-bold">Administrator DIWS STORE</p>
            <div className="h-16" />
            <p className="border-t border-purple-500/35 pt-1 font-extrabold">Fadiwa Muzaki Al Baihaqi</p>
          </div>
        </div>
      </div>
    </div>
  );
}
