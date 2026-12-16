import { listVouchers } from '@/lib/db';
import AdminVouchersClient from '@/components/AdminVouchersClient';

export const dynamic = 'force-dynamic';

export default async function AdminVouchersPage() {
  const vouchers = await listVouchers(false);

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-extrabold uppercase tracking-wider text-fuchsia-400">
          Manajemen Kampanye Diskon
        </span>
        <h1 className="mt-1 text-2xl font-extrabold text-white">Voucher Promo Top-Up & Joki</h1>
        <p className="mt-1 text-xs text-purple-300/80">
          Atur kode potongan harga, batas minimal transaksi, serta kuota klaim bagi Member DIWS STORE.
        </p>
      </div>

      <AdminVouchersClient initialVouchers={vouchers} />
    </div>
  );
}
