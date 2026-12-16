import AdminPackagesClient from '@/components/AdminPackagesClient';
import { listPackages } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function AdminPackagesPage() {
  const packages = await listPackages(false);

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-extrabold tracking-wider text-fuchsia-300 uppercase">
          Manajemen Layanan All Tier &amp; Diamond
        </span>
        <h1 className="mt-1 text-2xl font-extrabold text-white">Katalog Paket Diamond &amp; Tarif Joki</h1>
        <p className="text-xs text-purple-300/80">
          Kelola daftar layanan Top-Up Diamond dan paket Joki Push Rank lengkap dengan preview logo rank otomatis
        </p>
      </div>
      <AdminPackagesClient packages={packages} />
    </div>
  );
}
