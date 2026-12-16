'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Calculator, Flame, Swords, Trophy, ArrowRight, Sparkles } from 'lucide-react';
import {
  RANK_CHECKPOINTS,
  calculateMultiTierJoki,
  calculateTargetWinrate,
} from '@/lib/joki-calculator';
import { STORE_CONTACTS } from '@/lib/mlbb-assets';

export default function CalculatorClient() {
  const [activeTab, setActiveTab] = useState<'joki' | 'wr'>('joki');

  // State Kalkulator Joki Lintas Rank
  const [fromKey, setFromKey] = useState('epic-2');
  const [fromStar, setFromStar] = useState(3);
  const [toKey, setToKey] = useState('mythic');
  const [toStar, setToStar] = useState(15);

  const fromCp = RANK_CHECKPOINTS.find((c) => c.key === fromKey) || RANK_CHECKPOINTS[7];
  const toCp = RANK_CHECKPOINTS.find((c) => c.key === toKey) || RANK_CHECKPOINTS[15];

  const jokiCalc = calculateMultiTierJoki(fromKey, fromStar, toKey, toStar);

  // State Kalkulator Winrate MLBB
  const [totalMatches, setTotalMatches] = useState('240');
  const [currentWr, setCurrentWr] = useState('54.5');
  const [targetWr, setTargetWr] = useState('65');

  const wrResult = calculateTargetWinrate(
    Number(totalMatches || 0),
    Number(currentWr || 0),
    Number(targetWr || 0)
  );

  function handleFromKeyChange(nextKey: string) {
    setFromKey(nextKey);
    const cp = RANK_CHECKPOINTS.find((c) => c.key === nextKey);
    if (cp) setFromStar(cp.minSubStar);
  }

  function handleToKeyChange(nextKey: string) {
    setToKey(nextKey);
    const cp = RANK_CHECKPOINTS.find((c) => c.key === nextKey);
    if (cp) setToStar(cp.isMythicPoint ? Math.max(cp.minSubStar, 15) : cp.maxSubStar);
  }

  return (
    <div className="space-y-8">
      {/* Header & Mode Switcher */}
      <div className="relative overflow-hidden rounded-3xl border border-purple-400/35 bg-gradient-to-r from-[#451F7A] via-[#2A1150] to-[#150A28] p-6 shadow-2xl sm:p-8">
        <img
          src="/images/heroes/kagura-splash.jpg"
          alt=""
          className="pointer-events-none absolute inset-y-0 right-0 h-full w-1/2 object-cover opacity-25"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#341660] via-[#260F47]/90 to-transparent" />

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/40 bg-amber-400/15 px-3 py-0.5 text-[11px] font-extrabold text-amber-200">
              <Calculator className="h-3.5 w-3.5 text-amber-300" />
              FITUR OTOMATIS DIWS STORE
            </span>
            <h1 className="text-2xl font-extrabold text-white sm:text-3xl">
              Kalkulator Joki Lintas Rank &amp; Winrate MLBB
            </h1>
            <p className="text-xs text-purple-200/85 sm:text-sm">
              Hitung tarif joki custom dari rank &amp; bintang mana pun secara akurat, atau cek berapa Winstreak yang
              dibutuhkan untuk memperbaiki WR akunmu!
            </p>
          </div>

          <div className="inline-flex rounded-2xl border border-purple-400/35 bg-[#120723] p-1.5">
            <button
              type="button"
              onClick={() => setActiveTab('joki')}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold transition ${
                activeTab === 'joki'
                  ? 'bg-gradient-to-r from-amber-400 to-orange-400 text-slate-950 shadow-md'
                  : 'text-purple-200 hover:text-white'
              }`}
            >
              <Swords className="h-4 w-4" />
              <span>Kalkulator Tarif Joki</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('wr')}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold transition ${
                activeTab === 'wr'
                  ? 'bg-gradient-to-r from-[#7C3AED] to-[#C026D3] text-white shadow-md'
                  : 'text-purple-200 hover:text-white'
              }`}
            >
              <Trophy className="h-4 w-4" />
              <span>Kalkulator Winrate</span>
            </button>
          </div>
        </div>
      </div>

      {activeTab === 'joki' ? (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Input Rank Awal & Tujuan */}
          <div className="space-y-5 lg:col-span-7">
            {/* Posisi Saat Ini */}
            <div className="rounded-2xl border border-purple-500/30 bg-[#150B29] p-6">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-purple-400/30 bg-[#0D061A] p-2">
                  <img src={fromCp.icon} alt={fromCp.label} className="h-full w-full object-contain" />
                </div>
                <div>
                  <span className="text-[11px] font-extrabold tracking-wider text-purple-300 uppercase">
                    Langkah 1 · Posisi Rank Awal
                  </span>
                  <h2 className="text-base font-extrabold text-white">Rank &amp; Bintang Kamu Saat Ini</h2>
                </div>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-purple-200">Pilih Tier &amp; Divisi Awal</label>
                  <select
                    value={fromKey}
                    onChange={(e) => handleFromKeyChange(e.target.value)}
                    className="w-full rounded-xl border border-purple-500/35 bg-[#0C0618] px-3.5 py-2.5 text-sm font-bold text-white focus:border-fuchsia-400 focus:outline-none"
                  >
                    {RANK_CHECKPOINTS.map((cp) => (
                      <option key={cp.key} value={cp.key}>
                        {cp.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-purple-200">
                    Jumlah Bintang Saat Ini ({fromCp.minSubStar}★ - {fromCp.maxSubStar}★)
                  </label>
                  <input
                    type="number"
                    min={fromCp.minSubStar}
                    max={fromCp.maxSubStar}
                    value={fromStar}
                    onChange={(e) => setFromStar(Number(e.target.value) || fromCp.minSubStar)}
                    className="w-full rounded-xl border border-purple-500/35 bg-[#0C0618] px-3.5 py-2.5 font-mono text-sm font-extrabold text-amber-300 focus:border-fuchsia-400 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Target Tujuan */}
            <div className="rounded-2xl border border-amber-400/35 bg-[#150B29] p-6">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-amber-400/40 bg-[#0D061A] p-2">
                  <img src={toCp.icon} alt={toCp.label} className="h-full w-full object-contain" />
                </div>
                <div>
                  <span className="text-[11px] font-extrabold tracking-wider text-amber-300 uppercase">
                    Langkah 2 · Target Rank Impian
                  </span>
                  <h2 className="text-base font-extrabold text-white">Mau Push Sampai Rank &amp; Bintang Berapa?</h2>
                </div>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-purple-200">Pilih Tier &amp; Divisi Tujuan</label>
                  <select
                    value={toKey}
                    onChange={(e) => handleToKeyChange(e.target.value)}
                    className="w-full rounded-xl border border-purple-500/35 bg-[#0C0618] px-3.5 py-2.5 text-sm font-bold text-white focus:border-amber-400 focus:outline-none"
                  >
                    {RANK_CHECKPOINTS.map((cp) => (
                      <option key={cp.key} value={cp.key}>
                        {cp.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-purple-200">
                    Target Bintang Tujuan ({toCp.minSubStar}★ - {toCp.maxSubStar}★)
                  </label>
                  <input
                    type="number"
                    min={toCp.minSubStar}
                    max={toCp.maxSubStar}
                    value={toStar}
                    onChange={(e) => setToStar(Number(e.target.value) || toCp.minSubStar)}
                    className="w-full rounded-xl border border-purple-500/35 bg-[#0C0618] px-3.5 py-2.5 font-mono text-sm font-extrabold text-amber-300 focus:border-amber-400 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Hasil Perhitungan Otomatis */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-purple-400/40 bg-gradient-to-b from-[#1E0F3A] to-[#130925] p-6 shadow-2xl">
              <div className="flex items-center justify-between border-b border-purple-500/25 pb-4">
                <span className="text-xs font-extrabold tracking-wider text-fuchsia-300 uppercase">
                  Rincian Kalkulasi Otomatis
                </span>
                {jokiCalc.valid && (
                  <span className="rounded-full bg-amber-400/20 px-3 py-0.5 text-xs font-extrabold text-amber-300">
                    Total +{jokiCalc.totalStars} ★
                  </span>
                )}
              </div>

              {!jokiCalc.valid ? (
                <div className="my-6 rounded-2xl border border-rose-500/35 bg-rose-500/10 p-4 text-xs font-bold text-rose-200">
                  {jokiCalc.errorMessage}
                </div>
              ) : (
                <div className="mt-5 space-y-5">
                  {/* Visual Progression Banner */}
                  <div className="flex items-center justify-between rounded-2xl border border-purple-500/30 bg-[#0D061A] p-4">
                    <div className="flex flex-col items-center text-center">
                      <img src={jokiCalc.fromIcon} alt="" className="h-12 w-12 object-contain" />
                      <span className="mt-1 text-[11px] font-extrabold text-purple-200">{jokiCalc.fromLabel}</span>
                    </div>
                    <div className="flex flex-col items-center px-2">
                      <span className="text-[10px] font-extrabold text-amber-300">AUTO WS</span>
                      <span className="text-lg font-extrabold text-fuchsia-300">━━━▶</span>
                      <span className="text-[10px] text-purple-300">Est. {jokiCalc.estimatedText}</span>
                    </div>
                    <div className="flex flex-col items-center text-center">
                      <img src={jokiCalc.toIcon} alt="" className="h-12 w-12 object-contain" />
                      <span className="mt-1 text-[11px] font-extrabold text-amber-300">{jokiCalc.toLabel}</span>
                    </div>
                  </div>

                  {/* Breakdown per Tier */}
                  <div className="space-y-2 text-xs">
                    <p className="font-bold text-purple-300">Rincian Tarif Per Tier:</p>
                    {jokiCalc.breakdown.map((b) => (
                      <div
                        key={b.tierName}
                        className="flex items-center justify-between rounded-xl border border-purple-500/20 bg-[#0D061A]/75 px-3 py-2"
                      >
                        <div className="flex items-center gap-2">
                          <img src={b.icon} alt={b.tierName} className="h-6 w-6 object-contain" />
                          <span>
                            <strong className="text-white">{b.tierName}</strong>{' '}
                            <span className="text-purple-300">
                              ({b.stars}★ x Rp {b.pricePerStar.toLocaleString('id-ID')})
                            </span>
                          </span>
                        </div>
                        <span className="font-mono font-bold text-white">
                          Rp {b.subtotal.toLocaleString('id-ID')}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2 border-t border-purple-500/25 pt-4 text-xs">
                    <div className="flex justify-between text-purple-300">
                      <span>Harga Normal Eceran</span>
                      <span className="font-mono">Rp {jokiCalc.rawTotal.toLocaleString('id-ID')}</span>
                    </div>
                    {jokiCalc.bundleDiscount > 0 && (
                      <div className="flex justify-between text-emerald-400">
                        <span className="inline-flex items-center gap-1">
                          <Sparkles className="h-3.5 w-3.5" />
                          Diskon Borongan Lintas Rank (6%)
                        </span>
                        <span className="font-mono font-bold">
                          -Rp {jokiCalc.bundleDiscount.toLocaleString('id-ID')}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between border-t border-purple-500/25 pt-3 text-base font-extrabold text-white">
                      <span>Estimasi Total Bayar</span>
                      <span className="text-xl text-amber-300">
                        Rp {jokiCalc.finalTotal.toLocaleString('id-ID')}
                      </span>
                    </div>
                  </div>

                  <Link
                    href={`/order/JOKI-CUSTOM?from=${encodeURIComponent(fromKey)}&fromStar=${fromStar}&to=${encodeURIComponent(toKey)}&toStar=${toStar}`}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 via-amber-300 to-orange-400 py-3.5 text-sm font-extrabold text-slate-950 shadow-lg shadow-amber-500/25 transition hover:brightness-105"
                  >
                    <Flame className="h-4 w-4 fill-slate-950" />
                    <span>Order Langsung Hasil Hitungan Ini</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* TAB 2: KALKULATOR WINRATE MLBB */
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-purple-500/30 bg-[#150B29] p-6 lg:col-span-7">
            <h2 className="text-lg font-extrabold text-white">Hitung Target Winrate (WR) Hero / Akun MLBB</h2>
            <p className="mt-1 text-xs text-purple-300/80">
              Cek berapa kemenangan beruntun tanpa kalah (<em>Winstreak</em>) yang kamu perlukan agar WR akun atau hero
              andalanmu naik sesuai target!
            </p>

            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-purple-200">Total Match Saat Ini</label>
                <input
                  type="number"
                  min={1}
                  value={totalMatches}
                  onChange={(e) => setTotalMatches(e.target.value)}
                  placeholder="Contoh: 240"
                  className="w-full rounded-xl border border-purple-500/35 bg-[#0C0618] px-3.5 py-2.5 font-mono text-sm font-bold text-white focus:border-fuchsia-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-purple-200">Winrate Saat Ini (%)</label>
                <input
                  type="number"
                  step="0.1"
                  min={0}
                  max={100}
                  value={currentWr}
                  onChange={(e) => setCurrentWr(e.target.value)}
                  placeholder="Contoh: 54.5"
                  className="w-full rounded-xl border border-purple-500/35 bg-[#0C0618] px-3.5 py-2.5 font-mono text-sm font-bold text-white focus:border-fuchsia-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-purple-200">Target Winrate (%)</label>
                <input
                  type="number"
                  step="0.1"
                  min={1}
                  max={99.9}
                  value={targetWr}
                  onChange={(e) => setTargetWr(e.target.value)}
                  placeholder="Contoh: 65"
                  className="w-full rounded-xl border border-purple-500/35 bg-[#0C0618] px-3.5 py-2.5 font-mono text-sm font-extrabold text-amber-300 focus:border-amber-400 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-purple-400/40 bg-gradient-to-br from-[#2A1250] via-[#1B0C35] to-[#120724] p-6 shadow-2xl lg:col-span-5">
            <span className="text-xs font-extrabold tracking-wider text-amber-300 uppercase">
              Hasil Analisis Winstreak
            </span>

            {wrResult.valid ? (
              <div className="mt-4 space-y-4">
                <div className="rounded-2xl border border-amber-400/35 bg-[#0D061A]/85 p-5 text-center">
                  <p className="text-xs text-purple-200">Kamu Membutuhkan Minimal:</p>
                  <p className="mt-1 text-4xl font-extrabold text-amber-300">{wrResult.winsNeeded}x WS</p>
                  <p className="mt-1 text-xs font-bold text-fuchsia-200">Win Beruntun Tanpa Kalah!</p>
                </div>
                <p className="text-xs leading-relaxed text-purple-100/90">{wrResult.message}</p>
                <div className="rounded-xl border border-purple-400/25 bg-purple-950/60 p-3 text-xs text-purple-200">
                  Capek ketemu <em>dark system</em> pas lagi ngejar WR?{' '}
                  <strong className="text-amber-300">{STORE_CONTACTS.fullTagline}</strong>
                </div>
                <Link
                  href="/#katalog"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-400 py-3 text-xs font-extrabold text-slate-950 shadow-lg"
                >
                  <Flame className="h-4 w-4 fill-slate-950" />
                  <span>Serahkan ke Penjoki Immortal DIWS Store</span>
                </Link>
              </div>
            ) : (
              <p className="mt-4 rounded-xl border border-purple-500/25 bg-[#0D061A] p-4 text-xs text-amber-200">
                {wrResult.message}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
