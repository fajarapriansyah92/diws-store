'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Gem, Swords, Clock, ArrowRight, Search, Crown, Sparkles, Calculator } from 'lucide-react';
import type { PackageItem } from '@/lib/types';
import { getPackageVisual, RANK_TIERS } from '@/lib/mlbb-assets';

type TabMode = 'all' | 'joki-eceran' | 'joki-paket' | 'topup';

export default function CatalogTabs({ packages }: { packages: PackageItem[] }) {
  const [tab, setTab] = useState<TabMode>('all');
  const [selectedTier, setSelectedTier] = useState<string>('all');
  const [invoiceQuery, setInvoiceQuery] = useState('');
  const router = useRouter();

  const catalogPackages = packages.filter((p) => p.code !== 'JOKI-CUSTOM');

  const filtered = catalogPackages.filter((p) => {
    const visual = getPackageVisual(p);
    if (tab === 'topup' && p.service_type !== 'topup') return false;
    if (tab === 'joki-eceran' && (p.service_type !== 'joki' || visual.jokiSubType !== 'eceran')) return false;
    if (tab === 'joki-paket' && (p.service_type !== 'joki' || visual.jokiSubType !== 'paket')) return false;

    if (selectedTier !== 'all') {
      if (p.service_type !== 'joki') return false;
      if (visual.tierId !== selectedTier) return false;
    }
    return true;
  });

  function handleTrackInvoice(e: React.FormEvent) {
    e.preventDefault();
    const code = invoiceQuery.trim().toUpperCase();
    if (!code) return;
    router.push(`/invoice/${encodeURIComponent(code)}`);
  }

  function handleSelectTier(tierId: string) {
    if (selectedTier === tierId) {
      setSelectedTier('all');
    } else {
      setSelectedTier(tierId);
      if (tab === 'topup') {
        setTab('all');
      }
    }
  }

  return (
    <div className="space-y-10">
      {/* Quick Invoice Tracker Bar */}
      <div
        id="cek-pesanan"
        className="rounded-2xl border border-purple-500/35 bg-gradient-to-r from-[#1D0F36] via-[#160B2A] to-[#1D0F36] p-5 shadow-xl shadow-purple-950/50 sm:flex sm:items-center sm:justify-between sm:gap-6"
      >
        <div className="mb-3 sm:mb-0">
          <h2 className="text-sm font-extrabold text-white">Lacak Status Top-Up &amp; Live Bintang Joki</h2>
          <p className="text-xs text-purple-300/85">
            Masukkan nomor invoice pesanan kamu (contoh:{' '}
            <code className="rounded bg-purple-500/20 px-1.5 py-0.5 text-fuchsia-300">DIWS-20261216-9410</code>)
          </p>
        </div>
        <form onSubmit={handleTrackInvoice} className="flex max-w-md flex-1 gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-purple-400" />
            <input
              type="text"
              value={invoiceQuery}
              onChange={(e) => setInvoiceQuery(e.target.value)}
              placeholder="DIWS-YYYYMMDD-XXXX"
              className="w-full rounded-xl border border-purple-500/35 bg-[#0D0618] py-2 pr-3 pl-9 font-mono text-xs text-white placeholder-purple-400/50 focus:border-fuchsia-400 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="cursor-pointer rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#C026D3] px-4 py-2 text-xs font-extrabold text-white shadow-md shadow-purple-700/30 transition hover:brightness-110"
          >
            Cek Invoice
          </button>
        </form>
      </div>

      {/* ALL-TIER RANK EMBLEM SHOWCASE & FILTER */}
      <div className="rounded-3xl border border-purple-500/30 bg-[#150A28]/90 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-[11px] font-extrabold tracking-wider text-fuchsia-300 uppercase">
              Open Joki ML All Tier · Pilih Logo Rank Targetmu
            </span>
            <h3 className="text-base font-extrabold text-white sm:text-lg">
              Dari Warrior &amp; Epic Sampai Mythical Immortal 100★+
            </h3>
          </div>
          {selectedTier !== 'all' && (
            <button
              type="button"
              onClick={() => setSelectedTier('all')}
              className="cursor-pointer rounded-lg border border-fuchsia-400/40 bg-fuchsia-500/15 px-3 py-1 text-xs font-bold text-fuchsia-200 transition hover:bg-fuchsia-500/25"
            >
              Reset Filter Rank ✕
            </button>
          )}
        </div>

        <div className="mt-4 grid grid-cols-5 gap-2 sm:grid-cols-10">
          {RANK_TIERS.map((tier) => {
            const isSelected = selectedTier === tier.id;
            const hasPackages = packages.some(
              (p) => p.service_type === 'joki' && getPackageVisual(p).tierId === tier.id
            );

            return (
              <button
                key={tier.id}
                type="button"
                onClick={() => (hasPackages ? handleSelectTier(tier.id) : setSelectedTier('all'))}
                title={hasPackages ? `Filter paket rank ${tier.name}` : `${tier.name} (Tersedia via Kalkulator Custom)`}
                className={`group flex cursor-pointer flex-col items-center rounded-2xl border p-2.5 text-center transition ${
                  isSelected
                    ? 'border-amber-300 bg-gradient-to-b from-purple-700/60 to-fuchsia-900/60 shadow-lg shadow-purple-600/30'
                    : 'border-purple-500/20 bg-[#0E061C]/80 hover:-translate-y-0.5 hover:border-purple-400/60 hover:bg-purple-900/30'
                }`}
              >
                <img
                  src={tier.icon}
                  alt={tier.name}
                  className="h-11 w-11 object-contain drop-shadow-[0_4px_10px_rgba(168,85,247,0.45)] transition duration-300 group-hover:scale-110 sm:h-12 sm:w-12"
                />
                <span
                  className={`mt-1.5 text-[11px] font-extrabold ${
                    isSelected ? 'text-amber-300' : 'text-white group-hover:text-fuchsia-200'
                  }`}
                >
                  {tier.shortName}
                </span>
                <span className="text-[9px] text-purple-300/75">{tier.subtitle}</span>
              </button>
            );
          })}
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-400/30 bg-gradient-to-r from-amber-500/10 via-purple-900/30 to-fuchsia-900/20 px-4 py-3">
          <div className="flex items-center gap-2.5 text-xs text-purple-100">
            <Calculator className="h-4 w-4 shrink-0 text-amber-300" />
            <span>
              Rank kamu tanggung (misal <strong>Epic II ★3 → Mythic ★15</strong>)? Hitung otomatis tarif lintas tier!
            </span>
          </div>
          <Link
            href="/calculator"
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-400 px-3.5 py-1.5 text-xs font-extrabold text-slate-950 shadow transition hover:brightness-105"
          >
            <span>Buka Kalkulator Joki &amp; WR</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Category Filter Tabs (Inspired by Takapedia, OuraStore & Athena Joki) */}
      <div id="katalog" className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-extrabold text-white sm:text-2xl">
              Katalog Joki Push Rank &amp; Diamond MLBB
            </h2>
            <p className="text-xs text-purple-300/80 sm:text-sm">
              Pilih <strong>Joki Eceran (Per Bintang)</strong>, <strong>Joki Paketan Auto WS</strong>, atau{' '}
              <strong>Top-Up Diamond Kilat</strong>
            </p>
          </div>
          <div className="inline-flex flex-wrap gap-1 rounded-2xl border border-purple-500/30 bg-[#140A26] p-1.5">
            <button
              type="button"
              onClick={() => setTab('all')}
              className={`cursor-pointer rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
                tab === 'all'
                  ? 'bg-gradient-to-r from-[#7C3AED] to-[#C026D3] text-white shadow-md shadow-purple-600/30'
                  : 'text-purple-300 hover:text-white'
              }`}
            >
              Semua ({catalogPackages.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('joki-eceran')}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
                tab === 'joki-eceran'
                  ? 'bg-gradient-to-r from-amber-400 to-orange-400 text-slate-950 shadow-md shadow-amber-500/25'
                  : 'text-purple-300 hover:text-white'
              }`}
            >
              <Swords className="h-3.5 w-3.5" />
              Joki Eceran / ★
            </button>
            <button
              type="button"
              onClick={() => setTab('joki-paket')}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
                tab === 'joki-paket'
                  ? 'bg-gradient-to-r from-fuchsia-500 to-purple-600 text-white shadow-md shadow-fuchsia-500/25'
                  : 'text-purple-300 hover:text-white'
              }`}
            >
              <Crown className="h-3.5 w-3.5" />
              Joki Paketan WS
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('topup');
                setSelectedTier('all');
              }}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
                tab === 'topup'
                  ? 'bg-gradient-to-r from-cyan-400 to-sky-500 text-slate-950 shadow-md shadow-cyan-500/25'
                  : 'text-purple-300 hover:text-white'
              }`}
            >
              <Gem className="h-3.5 w-3.5" />
              Top-Up Diamond
            </button>
          </div>
        </div>

        {/* Package Cards Grid */}
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-purple-500/25 bg-[#150A28] p-10 text-center">
            <p className="text-sm font-bold text-white">Belum ada paket untuk filter rank tersebut.</p>
            <button
              type="button"
              onClick={() => {
                setSelectedTier('all');
                setTab('all');
              }}
              className="mt-3 cursor-pointer rounded-xl bg-purple-600 px-4 py-2 text-xs font-extrabold text-white"
            >
              Tampilkan Semua Paket
            </button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((pkg) => {
              const isTopup = pkg.service_type === 'topup';
              const visual = getPackageVisual(pkg);

              return (
                <div
                  key={pkg.id}
                  className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-purple-500/30 bg-[#150B29] transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-purple-900/40 ${visual.accentBorder}`}
                >
                  {/* Subtle Hero Artwork Header Backdrop */}
                  <div className="pointer-events-none absolute inset-x-0 top-0 h-32 overflow-hidden">
                    <img
                      src={visual.heroSplash}
                      alt=""
                      className="h-full w-full object-cover object-top opacity-20 transition duration-500 group-hover:scale-105 group-hover:opacity-35"
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#150B29]/75 to-[#150B29]" />
                  </div>

                  <div className="relative z-10 p-5 pb-0">
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                              isTopup
                                ? 'border border-cyan-400/35 bg-cyan-500/15 text-cyan-200'
                                : visual.jokiSubType === 'eceran'
                                  ? 'border border-amber-400/40 bg-amber-500/15 text-amber-200'
                                  : 'border border-fuchsia-400/40 bg-fuchsia-500/20 text-fuchsia-200'
                            }`}
                          >
                            {isTopup ? (
                              <Gem className="h-3 w-3" />
                            ) : visual.jokiSubType === 'eceran' ? (
                              <Swords className="h-3 w-3" />
                            ) : (
                              <Sparkles className="h-3 w-3" />
                            )}
                            {isTopup
                              ? 'TOP-UP INSTAN'
                              : visual.jokiSubType === 'eceran'
                                ? 'JOKI ECERAN / ★'
                                : 'PAKET AUTO WS'}
                          </span>
                          {pkg.badge_label && (
                            <span className="rounded-md border border-purple-400/30 bg-purple-500/25 px-2 py-0.5 text-[10px] font-extrabold text-purple-100">
                              {pkg.badge_label}
                            </span>
                          )}
                        </div>

                        <h3 className="text-base leading-snug font-extrabold text-white transition group-hover:text-fuchsia-200">
                          {pkg.name}
                        </h3>
                      </div>

                      {/* Official MLBB Rank Emblem / Diamond Icon */}
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-purple-400/25 bg-[#0E061D]/85 p-2 shadow-inner backdrop-blur-sm">
                        <img
                          src={visual.icon}
                          alt={visual.tierLabel}
                          className="h-full w-full object-contain drop-shadow-[0_4px_10px_rgba(168,85,247,0.55)] transition duration-300 group-hover:scale-110"
                        />
                      </div>
                    </div>

                    <p className="mt-2 text-xs text-purple-200/80">
                      {isTopup
                        ? `Total ${pkg.diamond_amount} Diamond resmi masuk via ID & Server`
                        : `Target Tier: ${pkg.rank_target}`}
                    </p>
                  </div>

                  <div className="relative z-10 mt-5 border-t border-purple-500/20 bg-[#110822]/70 p-5 pt-4">
                    <div className="flex items-end justify-between">
                      <div>
                        <span className="block text-[10px] font-bold tracking-wide text-purple-300/70 uppercase">
                          {visual.jokiSubType === 'eceran' ? 'Harga Per Bintang' : 'Harga Paket'}
                        </span>
                        <span className="text-lg font-extrabold text-white">
                          Rp {pkg.price.toLocaleString('id-ID')}
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-lg border border-purple-500/20 bg-purple-950/60 px-2 py-1 text-[11px] font-semibold text-purple-200">
                        <Clock className="h-3 w-3 text-fuchsia-400" />
                        {pkg.estimated_time}
                      </span>
                    </div>

                    <Link
                      href={`/order/${pkg.code}`}
                      className={`mt-3.5 flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-extrabold shadow-md transition ${
                        isTopup
                          ? 'bg-gradient-to-r from-[#7C3AED] via-[#9333EA] to-[#C026D3] text-white shadow-purple-700/30 hover:brightness-110'
                          : 'bg-gradient-to-r from-amber-400 via-amber-300 to-orange-400 text-slate-950 shadow-amber-500/25 hover:brightness-105'
                      }`}
                    >
                      <span>{isTopup ? 'Top-Up Sekarang' : 'Order Joki Pasti WS'}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
