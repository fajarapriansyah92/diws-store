import AdminOrdersClient from '@/components/AdminOrdersClient';
import { listOrders } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function AdminOrdersPage() {
  const orders = await listOrders();

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-extrabold tracking-wider text-amber-300 uppercase">
          Verifikasi Pembayaran &amp; Kontrol Penjoki
        </span>
        <h1 className="mt-1 text-2xl font-extrabold text-white">Manajemen Pesanan &amp; Progres Bintang Joki</h1>
        <p className="text-xs text-purple-300/80">
          ACC bukti bayar pelanggan, hubungi nomor WA pembeli (untuk minta OTP Moonton), dan kirim update kenaikan
          bintang secara real-time!
        </p>
      </div>
      <AdminOrdersClient orders={orders} />
    </div>
  );
}
