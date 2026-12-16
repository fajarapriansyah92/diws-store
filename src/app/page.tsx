import Link from 'next/link';
import {
  Zap,
  Shield,
  Trophy,
  Ticket,
  Star,
  Flame,
  ArrowUpRight,
  Phone,
  Sparkles,
  CheckCircle2,
  Calculator,
  ShieldCheck,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import CatalogTabs from '@/components/CatalogTabs';
import { getCurrentUser } from '@/lib/auth';
import { listPackages, listReviews, listVouchers } from '@/lib/db';
import { POPULAR_JOKI_HEROES, STORE_CONTACTS } from '@/lib/mlbb-assets';

export const dynamic = 'force-dynamic';

const FEATURED_HIGHLIGHTS = [
  {
    code: 'JOKI-PKT-MYTHIC',
    title: 'Paket Auto WS Legend → Mythic',
    subtitle: 'Full Push 25★ · Bebas Request Hero',
    tag: 'BEST SELLER JOKI',
    heroBg: '/images/heroes/ling-splash.jpg',
    emblem: '/images/ranks/mythic.png',
    priceText: 'Rp 195.000',
  },
  {
    code: 'JOKI-PKT-HONOR',
    title: 'Push Mythic → Honor (25★)',
    subtitle: 'Skuad Ex-Pro · Garansi Winrate Tinggi',
    tag: 'PRO SQUAD',
    heroBg: '/images/heroes/gusion-splash.jpg',
    emblem: '/images/ranks/mythical-honor.png',
    priceText: 'Rp 285.000',
  },
  {
    code: 'JOKI-PKT-IMMORTAL',
    title: 'Glory → Mythical Immortal 100★',
    subtitle: 'Joki VIP Party Top Global MLBB',
    tag: 'SULTAN TIER',
    heroBg: '/images/heroes/hayabusa-splash.jpg',
    emblem: '/images/ranks/mythical-immortal.png',
    priceText: 'Rp 975.000',
  },
  {
    code: 'WDP-MLBB',
    title: 'Weekly Diamond Pass (220 DM)',
    subtitle: 'Proses Kilat 1-3 Menit via ID & Zone',
    tag: 'TOP-UP TERLARIS',
    heroBg: '/images/heroes/kagura-splash.jpg',
    emblem: '/images/items/promo-diamond.png',
    priceText: 'Rp 27.500',
  },
];

const WINSTREAK_MATCH_PROOFS = [
  {
    heroName: 'Ling · Night Shade',
    heroSplash: '/images/heroes/ling-splash.jpg',
    heroPortrait: '/images/heroes/ling.png',
    rankFrom: '/images/ranks/legend.png',
    rankTo: '/images/ranks/mythic.png',
    tierJump: 'Legend V → Mythic Placement',
    streakBadge: '14x WINSTREAK · MVP GOLD',
    kda: '19 / 1 / 8',
    duration: 'Selesai 19 Jam',
    medalScore: '12.4 MVP',
  },
  {
    heroName: 'Kagura · Water Lily',
    heroSplash: '/images/heroes/kagura-splash.jpg',
    heroPortrait: '/images/heroes/kagura.png',
    rankFrom: '/images/ranks/mythic.png',
    rankTo: '/images/ranks/mythical-honor.png',
    tierJump: 'Mythic ★3 → Honor ★25',
    streakBadge: '11x WINSTREAK · SAVAGE',
    kda: '16 / 0 / 12',
    duration: 'Selesai 1.5 Hari',
    medalScore: '13.1 MVP',
  },
  {
    heroName: 'Hayabusa · Shura',
    heroSplash: '/images/heroes/hayabusa-splash.jpg',
    heroPortrait: '/images/heroes/hayabusa.png',
    rankFrom: '/images/ranks/mythical-glory.png',
    rankTo: '/images/ranks/mythical-immortal.png',
    tierJump: 'Glory ★62 → Immortal ★101',
    streakBadge: '93% WINRATE · PARTY EX-PRO',
    kda: '15 / 2 / 9',
    duration: 'VIP Fast Track',
    medalScore: '11.9 MVP',
  },
];

export default async function HomePage() {
  const [packages, vouchers, reviews, user] = await Promise.all([
    listPackages(true),
    listVouchers(true),
    listReviews(),
    getCurrentUser(),
  ]);

  return (
    <div className="min-h-screen bg-[#0C0617]">
      <Navbar />

      <main className="mx-auto max-w-7xl space-y-14 px-4 py-7 sm:px-6">
        {/* HERO BANNER — Inspired by DIWS Store Kagura Water Lily Purple Banner */}
        <section className="relative overflow-hidden rounded-3xl border border-purple-400/35 bg-gradient-to-br from-[#522B88] via-[#361764] to-[#140828] shadow-2xl shadow-purple-950/70">
          {/* Kagura Water Lily Artwork Backdrop on Right */}
          <div className="pointer-events-none absolute inset-y-0 right-0 w-full lg:w-[60%]">
            <img
              src="/images/heroes/kagura-splash.jpg"
              alt="Kagura Water Lily DIWS Store"
              className="h-full w-full object-cover object-[72%_20%] opacity-40 sm:opacity-65 lg:opacity-85"
            />
            {/* Smooth Purple Blending Masks */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#3D1C71] via-[#361764]/85 to-transparent lg:from-[#3B1B6E] lg:via-[#361764]/55 lg:to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#140828] via-transparent to-[#2D1257]/40" />
          </div>

          {/* Decorative Mystic Glow Orbs */}
          <div className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-fuchsia-500/20 blur-3xl" />
          <div className="pointer-events-none absolute right-1/4 -bottom-24 h-72 w-72 rounded-full bg-purple-500/25 blur-3xl" />

          <div className="relative z-10 grid gap-8 p-6 sm:p-10 lg:grid-cols-12 lg:items-center lg:p-12">
            <div className="space-y-5 lg:col-span-7">
              <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-fuchsia-300/40 bg-purple-950/70 px-4 py-1.5 text-xs font-extrabold text-fuchsia-200 backdrop-blur-md">
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                <span>DIWS STORE · OPEN JOKI ML ALL TIER 24 JAM</span>
              </div>

              <div className="space-y-2">
                <p className="text-base font-extrabold tracking-wide text-purple-200 sm:text-lg">
                  {STORE_CONTACTS.taglineQuestion}
                </p>
                <h1 className="text-3xl leading-tight font-extrabold tracking-tight text-white drop-shadow-[0_4px_24px_rgba(168,85,247,0.45)] sm:text-4xl lg:text-5xl">
                  Di <span className="bg-gradient-to-r from-amber-300 via-fuchsia-200 to-purple-200 bg-clip-text text-transparent">WS Store</span> Aja,{' '}
                  <span className="block sm:inline">
                    Pasti <span className="underline decoration-amber-400/80 decoration-wavy underline-offset-8">WS (Winstreak)!</span>
                  </span>
                </h1>
              </div>

              <p className="max-w-xl text-sm leading-relaxed text-purple-100/90 sm:text-base">
                Push Rank tanpa pusing <em>dark system</em>! Dikerjakan langsung oleh penjoki{' '}
                <strong className="text-amber-300">Mythical Immortal 100★+</strong> dengan bonus MVP, bebas request hero
                favorit, pantau bintang <em>real-time</em>, serta Top-Up Diamond MLBB instan dalam hitungan detik.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href="#katalog"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 via-amber-300 to-orange-400 px-5 py-3.5 text-xs font-extrabold text-slate-950 shadow-lg shadow-amber-500/30 transition hover:scale-[1.02] hover:brightness-105 sm:text-sm"
                >
                  <Flame className="h-4 w-4 fill-slate-950" />
                  <span>Order Joki Pasti WS</span>
                </a>
                <Link
                  href="/calculator"
                  className="inline-flex items-center gap-2 rounded-xl border border-amber-300/45 bg-purple-950/80 px-4 py-3.5 text-xs font-extrabold text-amber-200 backdrop-blur-md transition hover:border-amber-300 hover:bg-purple-900/80 sm:text-sm"
                >
                  <Calculator className="h-4 w-4 text-amber-300" />
                  <span>Kalkulator Joki &amp; WR</span>
                </Link>
                <Link
                  href={user ? (user.role === 'admin' ? '/admin' : '/member') : '/login'}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-purple-300/40 bg-purple-950/75 px-4 py-3.5 text-xs font-bold text-purple-100 backdrop-blur-md transition hover:border-fuchsia-300 hover:bg-purple-900/80 sm:text-sm"
                >
                  <ShieldCheck className="h-4 w-4 text-fuchsia-300" />
                  <span>
                    {user
                      ? user.role === 'admin'
                        ? 'Panel Admin'
                        : 'Dashboard Member'
                      : 'Portal Role (User / Admin)'}
                  </span>
                </Link>
              </div>

              {/* Contact Person Bar (Matching User's DIWS Store Banner) */}
              <div className="flex flex-wrap items-center gap-3 pt-2 text-xs text-purple-200/90">
                <span className="font-bold text-fuchsia-200">Contact Admin WA:</span>
                <a
                  href={STORE_CONTACTS.whatsappPrimaryLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-purple-400/30 bg-purple-950/70 px-3 py-1 font-mono font-bold text-white transition hover:border-emerald-400 hover:text-emerald-300"
                >
                  <Phone className="h-3 w-3 text-emerald-400" />
                  {STORE_CONTACTS.whatsappPrimary}
                </a>
                <a
                  href={STORE_CONTACTS.whatsappSecondaryLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-purple-400/30 bg-purple-950/70 px-3 py-1 font-mono font-bold text-white transition hover:border-emerald-400 hover:text-emerald-300"
                >
                  <Phone className="h-3 w-3 text-emerald-400" />
                  {STORE_CONTACTS.whatsappSecondary}
                </a>
              </div>
            </div>

            {/* Right Floating Rank Progression & Stats Showcase */}
            <div className="space-y-4 lg:col-span-5">
              <div className="rounded-2xl border border-purple-300/30 bg-[#150928]/80 p-5 shadow-xl backdrop-blur-md">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-extrabold tracking-wider text-fuchsia-300 uppercase">
                    Open Joki All Tier Progression
                  </span>
                  <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-300">
                    ● READY 24 JAM
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-4 gap-2 text-center">
                  {[
                    { label: 'Epic', img: '/images/ranks/epic.png', sub: 'Rp 6.5rb/★' },
                    { label: 'Legend', img: '/images/ranks/legend.png', sub: 'Rp 8.5rb/★' },
                    { label: 'Mythic', img: '/images/ranks/mythic.png', sub: 'Rp 13rb/★' },
                    { label: 'Immortal', img: '/images/ranks/mythical-immortal.png', sub: 'VIP Squad' },
                  ].map((tier) => (
                    <a
                      key={tier.label}
                      href="#katalog"
                      className="group flex flex-col items-center rounded-xl border border-purple-500/25 bg-purple-950/60 p-2.5 transition hover:-translate-y-1 hover:border-amber-300/60 hover:bg-purple-900/70"
                    >
                      <img
                        src={tier.img}
                        alt={tier.label}
                        className="animate-float-slow h-12 w-12 object-contain drop-shadow-[0_4px_10px_rgba(168,85,247,0.5)]"
                      />
                      <span className="mt-1.5 text-xs font-extrabold text-white group-hover:text-amber-300">
                        {tier.label}
                      </span>
                      <span className="text-[10px] font-semibold text-purple-300">{tier.sub}</span>
                    </a>
                  ))}
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2.5 border-t border-purple-500/25 pt-4 text-center">
                  <div>
                    <div className="flex items-center justify-center gap-1 text-amber-300">
                      <Trophy className="h-4 w-4" />
                      <span className="text-sm font-extrabold text-white">92%+ WR</span>
                    </div>
                    <p className="text-[10px] text-purple-300">Auto Winstreak</p>
                  </div>
                  <div>
                    <div className="flex items-center justify-center gap-1 text-fuchsia-300">
                      <Zap className="h-4 w-4" />
                      <span className="text-sm font-extrabold text-white">1-3 Menit</span>
                    </div>
                    <p className="text-[10px] text-purple-300">Top-Up Instan</p>
                  </div>
                  <div>
                    <div className="flex items-center justify-center gap-1 text-emerald-400">
                      <Shield className="h-4 w-4" />
                      <span className="text-sm font-extrabold text-white">100% Aman</span>
                    </div>
                    <p className="text-[10px] text-purple-300">Privasi Terjaga</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* POPULER SEKARANG — Inspired by Takapedia, OuraStore & Athena Joki Trending Cards */}
        <section id="populer" className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-extrabold tracking-wider text-amber-300 uppercase">
                <Flame className="h-4 w-4 fill-amber-400 text-amber-400" />
                <span>Populer Sekarang!</span>
              </div>
              <h2 className="mt-0.5 text-xl font-extrabold text-white sm:text-2xl">
                Paket Langganan Para Pencari Winstreak
              </h2>
            </div>
            <p className="text-xs text-purple-300/80">
              Klik layanan favorit untuk langsung isi form akun &amp; request hero
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURED_HIGHLIGHTS.map((item) => (
              <Link
                key={item.code}
                href={`/order/${item.code}`}
                className="group relative flex min-h-[175px] flex-col justify-between overflow-hidden rounded-2xl border border-purple-500/35 bg-[#170C2B] p-5 shadow-lg transition duration-300 hover:-translate-y-1 hover:border-fuchsia-400/75 hover:shadow-purple-600/25"
              >
                {/* Hero Splash Background */}
                <img
                  src={item.heroBg}
                  alt={item.title}
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-35 transition duration-500 group-hover:scale-110 group-hover:opacity-50"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#110722] via-[#1B0D36]/80 to-[#2A1252]/40" />

                <div className="relative z-10 flex items-start justify-between gap-2">
                  <span className="rounded-full border border-amber-300/40 bg-amber-400/15 px-2.5 py-0.5 text-[10px] font-extrabold text-amber-200 backdrop-blur-sm">
                    {item.tag}
                  </span>
                  <img
                    src={item.emblem}
                    alt={item.title}
                    className="h-12 w-12 object-contain drop-shadow-[0_4px_12px_rgba(168,85,247,0.6)] transition duration-300 group-hover:scale-110"
                  />
                </div>

                <div className="relative z-10 mt-4">
                  <h3 className="text-sm font-extrabold text-white group-hover:text-amber-200">{item.title}</h3>
                  <p className="mt-0.5 text-[11px] text-purple-200/85">{item.subtitle}</p>
                  <div className="mt-3 flex items-center justify-between border-t border-purple-400/20 pt-2.5">
                    <span className="text-sm font-extrabold text-fuchsia-300">{item.priceText}</span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-white group-hover:text-amber-300">
                      Order <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* CATALOG ALL TIER & INVOICE TRACKER */}
        <CatalogTabs packages={packages} />

        {/* SKUAD HERO SPESIALIS WINSTREAK — Inspired by Athena Joki Hero Specialist Showcase */}
        <section
          id="skuad-hero"
          className="relative overflow-hidden rounded-3xl border border-purple-500/30 bg-gradient-to-br from-[#1C0E36] via-[#140A28] to-[#241046] p-6 sm:p-8"
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-400/35 bg-purple-500/15 px-3 py-1 text-[11px] font-extrabold text-fuchsia-200">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                FREE REQUEST HERO META · BONUS MVP &amp; SAVAGE
              </span>
              <h2 className="mt-2 text-xl font-extrabold text-white sm:text-2xl">
                Hero Pegangan Penjoki DIWS Store
              </h2>
              <p className="mt-1 max-w-2xl text-xs text-purple-200/80 sm:text-sm">
                Mau naikin MMR &amp; Winrate hero kesayanganmu sekalian push rank? Bebas request minimal 3 hero saat
                checkout tanpa biaya tambahan!
              </p>
            </div>
            <a
              href="#katalog"
              className="rounded-xl border border-fuchsia-400/40 bg-fuchsia-500/15 px-4 py-2.5 text-xs font-extrabold text-fuchsia-200 transition hover:bg-fuchsia-500/25"
            >
              Pilih Paket Joki →
            </a>
          </div>

          <div className="mt-6 grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-9">
            {POPULAR_JOKI_HEROES.map((hero) => (
              <div
                key={hero.name}
                className="group relative overflow-hidden rounded-2xl border border-purple-500/30 bg-[#110720] transition duration-300 hover:-translate-y-1 hover:border-fuchsia-400"
              >
                <div className="aspect-[3/4] w-full overflow-hidden">
                  <img
                    src={hero.portrait}
                    alt={hero.name}
                    className="h-full w-full object-cover object-top transition duration-300 group-hover:scale-110"
                  />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-[#0D0619] via-[#0D0619]/35 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-2.5">
                  <p className="truncate text-xs font-extrabold text-white group-hover:text-amber-300">{hero.name}</p>
                  <p className="truncate text-[9px] font-semibold text-purple-300">{hero.role}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ACTIVE VOUCHERS BANNER */}
        <section id="promo" className="space-y-4">
          <div>
            <h2 className="text-xl font-extrabold text-white">Kode Voucher Promo Winstreak</h2>
            <p className="text-xs text-purple-300/80">
              Masukkan kode kupon di bawah ini saat melakukan checkout Joki Rank maupun Top-Up Diamond
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {vouchers.map((v) => (
              <div
                key={v.id}
                className="flex items-center justify-between gap-4 rounded-2xl border border-purple-500/35 bg-gradient-to-r from-[#241046] via-[#1A0C33] to-[#140927] p-5 shadow-lg"
              >
                <div className="flex items-start gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-purple-400/30 bg-purple-500/20 text-fuchsia-300">
                    <Ticket className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-gradient-to-r from-amber-300 to-amber-400 px-2.5 py-0.5 font-mono text-xs font-extrabold text-slate-950">
                        {v.code}
                      </span>
                      <span className="text-xs font-extrabold text-emerald-400">Hemat {v.discount_percent}%</span>
                    </div>
                    <p className="mt-1.5 text-sm font-bold text-white">{v.name}</p>
                    <p className="text-[11px] text-purple-300/80">
                      Min. order Rp {v.min_order.toLocaleString('id-ID')} · Kuota tersisa {v.quota - v.used_count}/
                      {v.quota}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* GALERI BUKTI WINSTREAK / MATCH RESULT VICTORY MLBB */}
        <section id="bukti-ws" className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <span className="text-xs font-extrabold tracking-wider text-amber-300 uppercase">
                ★ Hall of Fame Penjoki DIWS Store
              </span>
              <h2 className="mt-0.5 text-xl font-extrabold text-white sm:text-2xl">
                Bukti History Winstreak &amp; Bonus MVP
              </h2>
            </div>
            <p className="text-xs text-purple-300/80">
              Joki dimana? Di WS Store aja, history coklat berubah jadi emas!
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {WINSTREAK_MATCH_PROOFS.map((proof) => (
              <div
                key={proof.tierJump}
                className="group relative overflow-hidden rounded-2xl border border-amber-400/35 bg-[#160B2B] shadow-xl"
              >
                {/* Top Match Banner */}
                <div className="relative h-32 overflow-hidden">
                  <img
                    src={proof.heroSplash}
                    alt={proof.heroName}
                    className="h-full w-full object-cover object-top opacity-55 transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#160B2B] via-[#160B2B]/55 to-transparent" />
                  <div className="absolute top-3 left-3 rounded-full border border-amber-300/60 bg-gradient-to-r from-amber-400 to-orange-400 px-3 py-0.5 text-[10px] font-extrabold text-slate-950 shadow">
                    VICTORY · {proof.streakBadge}
                  </div>
                </div>

                {/* Match Stats Card Body */}
                <div className="relative -mt-7 px-5 pb-5">
                  <div className="flex items-end justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={proof.heroPortrait}
                        alt={proof.heroName}
                        className="h-14 w-14 rounded-xl border-2 border-amber-300 object-cover object-top shadow-lg"
                      />
                      <div>
                        <p className="text-xs font-extrabold text-amber-300">{proof.medalScore}</p>
                        <h3 className="text-sm font-extrabold text-white">{proof.heroName}</h3>
                        <p className="font-mono text-[11px] font-bold text-emerald-300">KDA {proof.kda}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 rounded-xl border border-purple-400/30 bg-[#0D061A]/90 px-2.5 py-1.5">
                      <img src={proof.rankFrom} alt="" className="h-7 w-7 object-contain" />
                      <span className="text-[10px] font-extrabold text-amber-300">→</span>
                      <img src={proof.rankTo} alt="" className="h-8 w-8 object-contain" />
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-purple-500/20 pt-2.5 text-[11px]">
                    <span className="font-bold text-purple-100">{proof.tierJump}</span>
                    <span className="rounded-md bg-purple-500/20 px-2 py-0.5 font-semibold text-fuchsia-200">
                      {proof.duration}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* VERIFIED REVIEWS */}
        <section id="testimoni" className="space-y-4">
          <div>
            <h2 className="text-xl font-extrabold text-white">Bukti Winstreak &amp; Testimoni Pelanggan</h2>
            <p className="text-xs text-purple-300/80">
              Review asli member yang sudah merasakan joki di WS Store pasti WS!
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {reviews.slice(0, 4).map((rev) => (
              <div
                key={rev.id}
                className="rounded-2xl border border-purple-500/25 bg-[#160B2B]/90 p-5 shadow-md"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-extrabold text-white">{rev.user_name}</p>
                    <p className="text-[11px] font-semibold text-fuchsia-300">{rev.package_name}</p>
                  </div>
                  <div className="flex items-center gap-0.5 text-amber-400">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star key={idx} className="h-3.5 w-3.5 fill-amber-400" />
                    ))}
                  </div>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-purple-100/90">“{rev.comment}”</p>
                {rev.admin_reply && (
                  <div className="mt-3 rounded-xl border border-purple-500/25 bg-[#0F071E] p-3 text-[11px] text-purple-200/80">
                    <strong className="text-fuchsia-300">Balasan Admin DIWS:</strong> {rev.admin_reply}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="mt-16 border-t border-purple-500/25 bg-[#090412] py-10 text-xs text-purple-300/75">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-center sm:flex-row sm:px-6 sm:text-left">
          <div>
            <p className="text-sm font-extrabold text-white">
              DIWS <span className="text-fuchsia-400">STORE</span> — Open Joki ML All Tier &amp; Top-Up Diamond
            </p>
            <p className="mt-1 font-semibold text-amber-300/90">
              “{STORE_CONTACTS.fullTagline}”
            </p>
            <p className="mt-1 text-[11px] text-purple-400/80">
              © 2026 Disusun oleh Fadiwa Muzaki Al Baihaqi (241011700182) · Universitas Pamulang
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <a
              href={STORE_CONTACTS.whatsappPrimaryLink}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl border border-purple-500/30 bg-[#170C2E] px-3.5 py-2 font-mono text-xs font-bold text-purple-100 transition hover:border-fuchsia-400"
            >
              WA 1: {STORE_CONTACTS.whatsappPrimary}
            </a>
            <a
              href={STORE_CONTACTS.whatsappSecondaryLink}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl border border-purple-500/30 bg-[#170C2E] px-3.5 py-2 font-mono text-xs font-bold text-purple-100 transition hover:border-fuchsia-400"
            >
              WA 2: {STORE_CONTACTS.whatsappSecondary}
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
