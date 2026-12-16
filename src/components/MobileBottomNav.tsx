import Link from 'next/link';
import { Home, Swords, Calculator, Search, UserCheck, ShieldCheck } from 'lucide-react';
import { getCurrentUser } from '@/lib/auth';

export default async function MobileBottomNav() {
  const user = await getCurrentUser();

  const accountHref = user ? (user.role === 'admin' ? '/admin' : '/member') : '/login';
  const accountLabel = user ? (user.role === 'admin' ? 'Admin' : 'Member') : 'Masuk';

  return (
    <nav className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-purple-500/30 bg-[#0D061A]/95 px-2 py-2 backdrop-blur-xl lg:hidden">
      <div className="mx-auto grid max-w-md grid-cols-5 gap-1 text-center text-[10px] font-bold text-purple-200/85">
        <Link href="/" className="flex flex-col items-center gap-1 rounded-xl py-1 transition hover:text-amber-300">
          <Home className="h-4 w-4 text-purple-300" />
          <span>Beranda</span>
        </Link>
        <Link
          href="/#katalog"
          className="flex flex-col items-center gap-1 rounded-xl py-1 transition hover:text-amber-300"
        >
          <Swords className="h-4 w-4 text-fuchsia-300" />
          <span>Katalog</span>
        </Link>
        <Link
          href="/calculator"
          className="flex flex-col items-center gap-1 rounded-xl bg-purple-600/25 py-1 text-amber-300 transition hover:bg-purple-600/40"
        >
          <Calculator className="h-4 w-4 text-amber-300" />
          <span>Kalkulator</span>
        </Link>
        <Link
          href="/#cek-pesanan"
          className="flex flex-col items-center gap-1 rounded-xl py-1 transition hover:text-amber-300"
        >
          <Search className="h-4 w-4 text-purple-300" />
          <span>Invoice</span>
        </Link>
        <Link
          href={accountHref}
          className="flex flex-col items-center gap-1 rounded-xl py-1 transition hover:text-amber-300"
        >
          {user?.role === 'admin' ? (
            <ShieldCheck className="h-4 w-4 text-amber-400" />
          ) : (
            <UserCheck className="h-4 w-4 text-fuchsia-300" />
          )}
          <span>{accountLabel}</span>
        </Link>
      </div>
    </nav>
  );
}
