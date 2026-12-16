import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import Navbar from '@/components/Navbar';
import OrderFormClient from '@/components/OrderFormClient';
import { getCurrentUser } from '@/lib/auth';
import { getPackageByCode } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function OrderPackagePage({
  params,
  searchParams,
}: {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { code } = await params;
  const sp = await searchParams;
  const [pkg, user] = await Promise.all([getPackageByCode(code), getCurrentUser()]);

  if (!pkg) {
    notFound();
  }

  const initialCustomCalc =
    pkg.code === 'JOKI-CUSTOM' && typeof sp.from === 'string' && typeof sp.to === 'string'
      ? {
          fromKey: sp.from,
          fromStar: Number(sp.fromStar || 1),
          toKey: sp.to,
          toStar: Number(sp.toStar || 1),
        }
      : undefined;

  return (
    <div className="min-h-screen bg-[#0C0617]">
      <Navbar />
      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <Link
          href={pkg.code === 'JOKI-CUSTOM' ? '/calculator' : '/#katalog'}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-300 transition hover:text-fuchsia-300"
        >
          <ArrowLeft className="h-4 w-4" />
          {pkg.code === 'JOKI-CUSTOM' ? 'Kembali ke Kalkulator Joki' : 'Kembali ke Katalog All Tier'}
        </Link>
        <OrderFormClient pkg={pkg} user={user} initialCustomCalc={initialCustomCalc} />
      </main>
    </div>
  );
}
