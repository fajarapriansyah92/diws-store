import Link from 'next/link';
import { redirect } from 'next/navigation';
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Ticket,
  MessageSquareMore,
  FileSpreadsheet,
  Store,
  LogOut,
} from 'lucide-react';
import { getCurrentUser } from '@/lib/auth';
import { isNeonPostgresActive } from '@/lib/db';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  if (user.role !== 'admin') redirect('/member');

  const navItems = [
    { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/admin/orders', label: 'Pesanan & Progres Joki', icon: ShoppingCart },
    { href: '/admin/packages', label: 'Paket Diamond & Joki', icon: Package },
    { href: '/admin/vouchers', label: 'Voucher Promo', icon: Ticket },
    { href: '/admin/reviews', label: 'Testimoni Member', icon: MessageSquareMore },
    { href: '/admin/reports', label: 'Laporan Penjualan A4', icon: FileSpreadsheet },
  ];

  const neonActive = isNeonPostgresActive();

  return (
    <div className="flex min-h-screen bg-[#0C0617]">
      {/* Sidebar Admin */}
      <aside className="no-print hidden w-64 shrink-0 flex-col justify-between border-r border-purple-500/25 bg-[#090412] p-5 lg:flex">
        <div className="space-y-6">
          <Link href="/admin" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-purple-400/40 bg-gradient-to-br from-[#6D28D9] to-[#C026D3] p-1.5">
              <img src="/images/ranks/mythical-immortal.png" alt="DIWS Admin" className="h-full w-full object-contain" />
            </div>
            <div>
              <span className="block text-sm font-extrabold text-white">DIWS CONTROL</span>
              <span className="block text-[10px] font-bold text-fuchsia-400">ROLE: ADMINISTRATOR</span>
            </div>
          </Link>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-bold text-purple-200 transition hover:bg-purple-900/35 hover:text-fuchsia-300"
                >
                  <Icon className="h-4 w-4 text-fuchsia-400" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3 border-t border-purple-500/25 pt-4">
          <div className="rounded-xl border border-purple-500/25 bg-[#150B29] p-3 text-[11px]">
            <p className="font-extrabold text-emerald-400">
              ● {neonActive ? 'Neon PostgreSQL Cloud' : 'Database Lokal Aktif'}
            </p>
            <p className="mt-0.5 truncate text-purple-300">{user.email}</p>
          </div>
          <div className="flex gap-2">
            <Link
              href="/"
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-purple-500/35 bg-[#150B29] py-2 text-xs font-bold text-purple-100 hover:border-fuchsia-400"
            >
              <Store className="h-3.5 w-3.5" />
              <span>Lihat Toko</span>
            </Link>
            <form action="/api/auth/logout" method="POST">
              <button
                type="submit"
                className="flex cursor-pointer items-center justify-center rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-bold text-rose-300 hover:bg-rose-500/20"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1">
        {/* Mobile Top Nav */}
        <div className="no-print flex flex-wrap items-center justify-between gap-2 border-b border-purple-500/25 bg-[#090412] px-4 py-3 lg:hidden">
          <span className="text-sm font-extrabold text-white">DIWS CONTROL (Admin)</span>
          <div className="flex flex-wrap gap-2 text-xs">
            <Link href="/admin" className="text-fuchsia-400">Dashboard</Link>
            <Link href="/admin/orders" className="text-purple-200">Pesanan</Link>
            <Link href="/admin/packages" className="text-purple-200">Paket</Link>
            <Link href="/admin/vouchers" className="text-purple-200">Voucher</Link>
            <Link href="/admin/reports" className="text-purple-200">Laporan</Link>
            <Link href="/" className="text-amber-300">Toko</Link>
          </div>
        </div>
        <main className="mx-auto max-w-6xl p-4 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
