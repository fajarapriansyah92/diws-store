'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { STORE_CONTACTS } from '@/lib/mlbb-assets';

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Gagal mendaftar.');
      } else {
        router.push('/member');
        router.refresh();
      }
    } catch {
      setError('Gagal menghubungi server.');
    } finally {
      setLoading(false);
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

      <div className="relative z-10 w-full max-w-md rounded-3xl border border-purple-400/35 bg-[#150B29]/95 p-7 shadow-2xl shadow-purple-950/80 backdrop-blur-xl">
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

        <h1 className="mt-6 text-2xl font-extrabold text-white">Daftar Member Baru</h1>
        <p className="mt-1 text-xs text-purple-200/80">
          Buat akun untuk order Joki Push Rank All Tier, Top-Up Diamond, dan klaim voucher{' '}
          <code className="text-amber-300">DIWS15</code>
        </p>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs font-semibold text-rose-300">
            {error}
          </div>
        )}

        <form onSubmit={handleRegister} className="mt-5 space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-bold text-purple-200">Nama Lengkap</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Budi Pratama"
              className="w-full rounded-xl border border-purple-500/35 bg-[#0C0618] px-3.5 py-2.5 text-sm text-white placeholder-purple-400/45 focus:border-fuchsia-400 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-purple-200">Alamat Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="budi@gmail.com"
              className="w-full rounded-xl border border-purple-500/35 bg-[#0C0618] px-3.5 py-2.5 text-sm text-white placeholder-purple-400/45 focus:border-fuchsia-400 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-purple-200">Nomor WhatsApp Aktif</label>
            <input
              type="text"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="081234567890"
              className="w-full rounded-xl border border-purple-500/35 bg-[#0C0618] px-3.5 py-2.5 text-sm text-white placeholder-purple-400/45 focus:border-fuchsia-400 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-purple-200">Kata Sandi (Min. 6 Karakter)</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-purple-500/35 bg-[#0C0618] px-3.5 py-2.5 text-sm text-white placeholder-purple-400/45 focus:border-fuchsia-400 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 w-full cursor-pointer rounded-xl bg-gradient-to-r from-[#7C3AED] via-[#9333EA] to-[#C026D3] py-3 text-sm font-extrabold text-white shadow-lg shadow-purple-700/30 transition hover:brightness-110 disabled:opacity-60"
          >
            {loading ? 'Membuat Akun...' : 'Daftar & Masuk'}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-purple-300">
          Sudah punya akun?{' '}
          <Link href="/login" className="font-bold text-amber-300 hover:underline">
            Masuk di sini
          </Link>
        </p>
      </div>
    </div>
  );
}
