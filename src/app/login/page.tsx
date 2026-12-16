'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Lock, Mail, Flame, ShieldCheck, UserCheck, ArrowLeft } from 'lucide-react';
import { STORE_CONTACTS } from '@/lib/mlbb-assets';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function doLogin(targetEmail: string, targetPassword: string) {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: targetEmail, password: targetPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Gagal masuk ke akun.');
      } else {
        const params = new URLSearchParams(window.location.search);
        const nextUrl = params.get('next');
        const safeNext = nextUrl?.startsWith('/') && !nextUrl.startsWith('//') ? nextUrl : null;
        router.push(safeNext || data.redirectTo || '/member');
        router.refresh();
      }
    } catch {
      setError('Gagal menghubungi server autentikasi.');
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await doLogin(email, password);
  }

  function handleQuickRoleLogin(role: 'admin' | 'member') {
    if (role === 'admin') {
      setEmail('admin@diwsstore.id');
      setPassword('admin123');
      void doLogin('admin@diwsstore.id', 'admin123');
    } else {
      setEmail('fadiwa@diwsstore.id');
      setPassword('member123');
      void doLogin('fadiwa@diwsstore.id', 'member123');
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0C0617] px-4 py-12">
      <img
        src="/images/heroes/kagura-splash.jpg"
        alt=""
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-15 blur-[2px]"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0C0617]/80 via-[#1A0B33]/85 to-[#0C0617]" />

      <div className="relative z-10 w-full max-w-lg rounded-3xl border border-purple-400/35 bg-[#150B29]/95 p-7 shadow-2xl shadow-purple-950/80 backdrop-blur-xl">
        <div className="flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-purple-400/40 bg-gradient-to-br from-[#6D28D9] to-[#C026D3] p-1.5">
              <img src="/images/ranks/mythical-immortal.png" alt="DIWS Store" className="h-full w-full object-contain" />
            </div>
            <div>
              <span className="block text-lg font-extrabold text-white">
                DIWS <span className="text-fuchsia-400">STORE</span>
              </span>
              <span className="block text-[10px] font-semibold italic text-amber-300">
                {STORE_CONTACTS.fullTagline}
              </span>
            </div>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1 rounded-xl border border-purple-500/30 bg-[#0D061A] px-3 py-1.5 text-xs font-bold text-purple-200 hover:border-fuchsia-400"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Toko
          </Link>
        </div>

        <h1 className="mt-6 text-2xl font-extrabold text-white">Portal Login Multi-Role</h1>
        <p className="mt-1 text-xs text-purple-200/80">
          Sistem otentikasi JWT mendukung 2 hak akses berbeda: <strong>Role Administrator</strong> &amp;{' '}
          <strong>Role User / Member</strong> (atau order langsung tanpa login via <em>Guest Checkout</em>).
        </p>

        {/* Demo shortcuts are available only on a local development server. */}
        {process.env.NODE_ENV !== 'production' && <>
        <div className="mt-5 space-y-2">
          <p className="text-[11px] font-extrabold tracking-wider text-fuchsia-300 uppercase">
            Akses Cepat 1-Klik (Pilih Role Demo / Operasional):
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              disabled={loading}
              onClick={() => handleQuickRoleLogin('admin')}
              className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-amber-400/45 bg-gradient-to-br from-amber-500/20 via-[#1E0F38] to-[#120724] p-3.5 text-left transition hover:-translate-y-0.5 hover:border-amber-300 hover:shadow-lg hover:shadow-amber-500/15 disabled:opacity-60"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-2.5 py-0.5 text-[10px] font-extrabold text-slate-950">
                  <ShieldCheck className="h-3 w-3" />
                  ROLE: ADMIN
                </span>
                <span className="text-[10px] font-bold text-amber-300 group-hover:underline">Masuk →</span>
              </div>
              <p className="mt-2 text-xs font-extrabold text-white">Panel Kontrol Admin</p>
              <p className="mt-0.5 text-[10px] text-purple-200/80">
                ACC Pembayaran, Update Bintang Joki, CRUD Paket &amp; Cetak Laporan A4
              </p>
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() => handleQuickRoleLogin('member')}
              className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-fuchsia-400/45 bg-gradient-to-br from-fuchsia-500/20 via-[#1E0F38] to-[#120724] p-3.5 text-left transition hover:-translate-y-0.5 hover:border-fuchsia-300 hover:shadow-lg hover:shadow-fuchsia-500/15 disabled:opacity-60"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-fuchsia-400 px-2.5 py-0.5 text-[10px] font-extrabold text-slate-950">
                  <UserCheck className="h-3 w-3" />
                  ROLE: USER / MEMBER
                </span>
                <span className="text-[10px] font-bold text-fuchsia-300 group-hover:underline">Masuk →</span>
              </div>
              <p className="mt-2 text-xs font-extrabold text-white">Dashboard Pelanggan</p>
              <p className="mt-0.5 text-[10px] text-purple-200/80">
                Order Joki/Diamond, Riwayat Invoice, Live Tracker Bintang &amp; Rating
              </p>
            </button>
          </div>
        </div>
        </>}

        {error && (
          <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs font-semibold text-rose-300">
            {error}
          </div>
        )}

        <div className="my-5 flex items-center gap-3 text-[10px] font-bold text-purple-400 uppercase">
          <div className="h-px flex-1 bg-purple-500/25" />
          <span>Atau Masuk Manual</span>
          <div className="h-px flex-1 bg-purple-500/25" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-bold text-purple-200">Alamat Email</label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-purple-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className="w-full rounded-xl border border-purple-500/35 bg-[#0C0618] py-2.5 pr-3.5 pl-10 text-sm text-white placeholder-purple-400/45 focus:border-fuchsia-400 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-purple-200">Kata Sandi</label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-purple-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-purple-500/35 bg-[#0C0618] py-2.5 pr-3.5 pl-10 text-sm text-white placeholder-purple-400/45 focus:border-fuchsia-400 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#7C3AED] via-[#9333EA] to-[#C026D3] py-3 text-sm font-extrabold text-white shadow-lg shadow-purple-700/30 transition hover:brightness-110 disabled:opacity-60"
          >
            <Flame className="h-4 w-4 text-amber-300" />
            <span>{loading ? 'Memverifikasi Sesi JWT...' : 'Masuk ke Akun'}</span>
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-purple-300">
          Belum punya akun member?{' '}
          <Link href="/register" className="font-bold text-amber-300 hover:underline">
            Daftar gratis di sini
          </Link>
        </p>
      </div>
    </div>
  );
}
