import Link from 'next/link';
import { ShieldCheck, User, LogOut, Search, Flame, Calculator, Users } from 'lucide-react';
import { getCurrentUser } from '@/lib/auth';

export default async function Navbar() {
  const user = await getCurrentUser();

  return (
    <header className="no-print sticky top-0 z-40 border-b border-purple-500/25 bg-[#0E071B]/90 backdrop-blur-xl">
      {/* Top Promo Tagline Strip */}
      <div className="border-b border-purple-500/20 bg-gradient-to-r from-[#3B186B] via-[#542891] to-[#3B186B] px-4 py-1.5 text-center text-[11px] font-bold text-purple-100">
        <span className="inline-flex items-center gap-1.5">
          <Flame className="h-3.5 w-3.5 text-amber-300" />
          <span>
            Joki dimana? <strong className="text-amber-300">Di WS Store aja, pasti WS (Winstreak)!</strong> · Open Joki
            ML All Tier 24/7
          </span>
        </span>
      </div>

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="group flex items-center gap-3">
          <div className="relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl border border-purple-400/40 bg-gradient-to-br from-[#6D28D9] via-[#7E22CE] to-[#C026D3] p-1.5 shadow-lg shadow-purple-600/30 transition group-hover:scale-105">
            <img
              src="/images/ranks/mythical-immortal.png"
              alt="DIWS Store Logo"
              className="h-full w-full object-contain drop-shadow"
            />
          </div>
          <div>
            <span className="block text-lg font-extrabold tracking-tight text-white drop-shadow-[0_0_12px_rgba(192,132,252,0.5)]">
              DIWS{' '}
              <span className="bg-gradient-to-r from-purple-300 to-fuchsia-300 bg-clip-text text-transparent">
                STORE
              </span>
            </span>
            <span className="block text-[10px] font-semibold italic text-purple-300/90">
              Open Joki ML All Tier · Pasti WS!
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-5 text-xs font-bold text-purple-200/85 lg:flex">
          <Link href="/#populer" className="transition hover:text-fuchsia-300">
            Populer
          </Link>
          <Link href="/#katalog" className="transition hover:text-fuchsia-300">
            Katalog All Tier
          </Link>
          <Link
            href="/calculator"
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/30 bg-amber-400/10 px-2.5 py-1 text-amber-200 transition hover:border-amber-300 hover:bg-amber-400/20"
          >
            <Calculator className="h-3.5 w-3.5 text-amber-300" />
            Kalkulator Joki &amp; WR
          </Link>
          <Link href="/#cek-pesanan" className="flex items-center gap-1.5 transition hover:text-fuchsia-300">
            <Search className="h-3.5 w-3.5 text-purple-400" />
            Cek Invoice
          </Link>
          <Link href="/#bukti-ws" className="transition hover:text-fuchsia-300">
            Bukti WS
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          {user ? (
            <>
              {user.role === 'admin' ? (
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-3.5 py-2 text-xs font-extrabold text-slate-950 shadow-md shadow-amber-500/25 transition hover:brightness-110"
                >
                  <ShieldCheck className="h-4 w-4" />
                  <span>ROLE: ADMIN (Panel)</span>
                </Link>
              ) : (
                <Link
                  href="/member"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-fuchsia-400/45 bg-purple-600/25 px-3.5 py-2 text-xs font-extrabold text-fuchsia-100 transition hover:bg-purple-600/40"
                >
                  <User className="h-4 w-4 text-amber-300" />
                  <span>ROLE: USER ({user.name.split(' ')[0]})</span>
                </Link>
              )}
              <form action="/api/auth/logout" method="POST">
                <button
                  type="submit"
                  title="Keluar / Ganti Role"
                  className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-purple-800/70 bg-[#1B0F33] px-3 py-2 text-xs font-semibold text-purple-200 transition hover:border-rose-500/50 hover:text-rose-300"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Keluar</span>
                </button>
              </form>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 rounded-xl border border-purple-500/45 bg-[#1A0E30] px-3.5 py-2 text-xs font-bold text-purple-100 transition hover:border-amber-300 hover:text-amber-200"
              >
                <Users className="h-3.5 w-3.5 text-amber-300" />
                <span>Masuk (User / Admin)</span>
              </Link>
              <Link
                href="/register"
                className="hidden rounded-xl bg-gradient-to-r from-[#7C3AED] via-[#9333EA] to-[#C026D3] px-4 py-2 text-xs font-extrabold text-white shadow-md shadow-purple-600/30 transition hover:brightness-110 sm:inline-flex"
              >
                Daftar Member
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
