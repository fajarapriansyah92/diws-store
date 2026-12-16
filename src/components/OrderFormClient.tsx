'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Ticket,
  CreditCard,
  CheckCircle2,
  ShieldAlert,
  Flame,
  Minus,
  Plus,
  Eye,
  EyeOff,
  Users,
  KeyRound,
  Phone,
} from 'lucide-react';
import type { JokiMode, PackageItem, SessionUser } from '@/lib/types';
import { getPackageVisual, POPULAR_JOKI_HEROES, STORE_CONTACTS } from '@/lib/mlbb-assets';
import { calculateMultiTierJoki } from '@/lib/joki-calculator';

const PAYMENT_CHANNELS = [
  { name: 'QRIS Instan', desc: 'Semua E-Wallet & Mobile Banking · Scan QR' },
  { name: 'BCA Virtual Account', desc: 'Verifikasi Cepat 24 Jam' },
  { name: 'Mandiri Virtual Account', desc: 'Livin by Mandiri & ATM' },
  { name: 'DANA / GoPay E-Wallet', desc: 'Bebas Biaya Admin' },
];

export default function OrderFormClient({
  pkg,
  user,
  initialCustomCalc,
}: {
  pkg: PackageItem;
  user: SessionUser | null;
  initialCustomCalc?: {
    fromKey: string;
    fromStar: number;
    toKey: string;
    toStar: number;
  };
}) {
  const router = useRouter();
  const isTopup = pkg.service_type === 'topup';
  const isCustomCalc = pkg.code === 'JOKI-CUSTOM' && Boolean(initialCustomCalc);
  const customCalcResult =
    isCustomCalc && initialCustomCalc
      ? calculateMultiTierJoki(
          initialCustomCalc.fromKey,
          initialCustomCalc.fromStar,
          initialCustomCalc.toKey,
          initialCustomCalc.toStar
        )
      : null;

  const visual = getPackageVisual(pkg);
  const isPerStar = !isCustomCalc && visual.jokiSubType === 'eceran';

  const [quantity, setQuantity] = useState(isPerStar ? 5 : 1);
  const [customerName, setCustomerName] = useState(user?.name || '');
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '');
  const [mlbbUserId, setMlbbUserId] = useState('');
  const [mlbbZoneId, setMlbbZoneId] = useState('');
  const [mlbbNickname, setMlbbNickname] = useState('');

  const [jokiMode, setJokiMode] = useState<JokiMode>('login');
  const [jokiLoginVia, setJokiLoginVia] = useState('Moonton Account');
  const [jokiAccountId, setJokiAccountId] = useState('');
  const [jokiPassword, setJokiPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [jokiNote, setJokiNote] = useState('');
  const [jokiRequestHero, setJokiRequestHero] = useState('');
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_CHANNELS[0].name);

  const [voucherCode, setVoucherCode] = useState('');
  const [appliedCode, setAppliedCode] = useState('');
  const [discountAmount, setDiscountAmount] = useState(0);
  const [voucherMsg, setVoucherMsg] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const subtotal =
    customCalcResult && customCalcResult.valid ? customCalcResult.finalTotal : pkg.price * quantity;
  const total = Math.max(1000, subtotal - discountAmount);

  const heroList = jokiRequestHero
    .split(/[,/]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const selectedHeroesLower = heroList.map((s) => s.toLowerCase());

  function toggleHeroPick(heroName: string) {
    const exists = heroList.some((h) => h.toLowerCase() === heroName.toLowerCase());
    const next = exists
      ? heroList.filter((h) => h.toLowerCase() !== heroName.toLowerCase())
      : [...heroList, heroName];
    setJokiRequestHero(next.join(', '));
  }

  function updateQty(nextQty: number) {
    setQuantity(Math.min(100, Math.max(1, nextQty)));
    setDiscountAmount(0);
    setAppliedCode('');
  }

  async function handleCheckVoucher(customCode?: string) {
    setVoucherMsg('');
    const targetCode = (customCode ?? voucherCode).trim();
    if (!targetCode) return;
    if (customCode) setVoucherCode(customCode);
    const res = await fetch('/api/vouchers/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: targetCode, subtotal }),
    });
    const data = await res.json();
    if (res.ok && data.valid) {
      setDiscountAmount(data.discountAmount);
      setAppliedCode(targetCode.toUpperCase());
      setVoucherMsg(data.message);
    } else {
      setDiscountAmount(0);
      setAppliedCode('');
      setVoucherMsg(data.message || 'Kode voucher tidak valid.');
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isTopup && jokiMode === 'login' && heroList.length < 3) {
      setError('Pilih atau ketik minimal 3 Request Hero (pisahkan dengan koma) agar aman saat Draft Pick Ban.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const combinedPasswordNote =
        jokiMode === 'gendong'
          ? `Jadwal/Role Mabar: ${jokiNote || 'Fleksibel (Hubungi WA)'}`
          : `${jokiPassword}${jokiNote ? ` | Catatan: ${jokiNote}` : ''}`;

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          package_code: pkg.code,
          service_type: pkg.service_type,
          quantity: customCalcResult?.valid ? customCalcResult.totalStars : quantity,
          customer_name: customerName || user?.name || 'Guest Pelanggan',
          customer_phone: customerPhone,
          mlbb_user_id: mlbbUserId,
          mlbb_zone_id: mlbbZoneId,
          mlbb_nickname: mlbbNickname || `Player-${mlbbUserId.slice(-4) || 'MLBB'}`,
          joki_mode: isTopup ? undefined : jokiMode,
          joki_login_via: isTopup ? null : jokiLoginVia,
          joki_account_id: isTopup || jokiMode === 'gendong' ? null : jokiAccountId,
          joki_password_note: isTopup ? null : combinedPasswordNote,
          joki_request_hero: isTopup
            ? null
            : jokiMode === 'gendong'
              ? jokiRequestHero || 'Mabar Gendong Flex Role'
              : jokiRequestHero,
          custom_calc: isCustomCalc ? initialCustomCalc : undefined,
          voucher_code: appliedCode || undefined,
          payment_method: paymentMethod,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Gagal membuat pesanan.');
      } else {
        router.push(`/invoice/${data.invoice_number}`);
      }
    } catch {
      setError('Gagal terhubung ke server transaksi.');
    } finally {
      setSubmitting(false);
    }
  }

  const displayTitle =
    customCalcResult && customCalcResult.valid
      ? `Joki Lintas Rank: ${customCalcResult.fromLabel} → ${customCalcResult.toLabel}`
      : pkg.name;
  const displayIcon = customCalcResult && customCalcResult.valid ? customCalcResult.toIcon : visual.icon;

  return (
    <div className="space-y-6">
      {/* Top Product Hero Header Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-purple-400/35 bg-gradient-to-r from-[#3F1D72] via-[#27104B] to-[#150A28] p-6 shadow-2xl sm:p-8">
        <img
          src={visual.heroSplash}
          alt={displayTitle}
          className="pointer-events-none absolute inset-y-0 right-0 h-full w-full object-cover object-center opacity-25 sm:w-2/3 sm:opacity-40"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#2E1357] via-[#230E44]/90 to-transparent" />

        <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-purple-300/35 bg-[#120724]/85 p-2.5 shadow-lg backdrop-blur-md">
              <img
                src={displayIcon}
                alt={displayTitle}
                className="h-full w-full object-contain drop-shadow-[0_4px_14px_rgba(168,85,247,0.65)]"
              />
            </div>
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/40 bg-amber-400/15 px-3 py-0.5 text-[10px] font-extrabold text-amber-200">
                <Flame className="h-3 w-3 fill-amber-300 text-amber-300" />
                {STORE_CONTACTS.fullTagline}
              </span>
              <h1 className="mt-1.5 text-xl font-extrabold text-white sm:text-2xl">{displayTitle}</h1>
              <p className="mt-0.5 text-xs text-purple-200/85">
                {customCalcResult && customCalcResult.valid
                  ? `Total +${customCalcResult.totalStars} Bintang Lintas Tier · Estimasi ${customCalcResult.estimatedText}`
                  : isTopup
                    ? `Pengisian ${pkg.diamond_amount} Diamond resmi · Estimasi ${pkg.estimated_time}`
                    : `Target Tier: ${pkg.rank_target} · Estimasi ${pkg.estimated_time}`}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-purple-400/30 bg-[#120724]/85 px-5 py-3 text-left backdrop-blur-md sm:text-right">
            <span className="block text-[10px] font-bold tracking-wider text-purple-300 uppercase">
              {customCalcResult?.valid
                ? 'Total Tarif Kalkulator'
                : isPerStar
                  ? 'Tarif Per 1 Bintang'
                  : 'Harga Paket'}
            </span>
            <span className="text-xl font-extrabold text-amber-300">
              Rp {(customCalcResult?.valid ? customCalcResult.finalTotal : pkg.price).toLocaleString('id-ID')}
            </span>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-12">
        {/* Form Steps Kiri */}
        <div className="space-y-5 lg:col-span-7">
          {error && (
            <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs font-bold text-rose-300">
              {error}
            </div>
          )}

          {!user && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-purple-400/35 bg-purple-900/25 px-4 py-3 text-xs text-purple-100">
              <span>
                ⚡ <strong>Guest Checkout Aktif:</strong> Bisa langsung pesan cukup isi Nomor WA, atau{' '}
                <Link href={`/login?next=/order/${pkg.code}`} className="font-extrabold text-amber-300 underline">
                  Masuk Member
                </Link>{' '}
                agar tersimpan di Dashboard.
              </span>
            </div>
          )}

          {/* STEP 1: DATA KONTAK WA & AKUN MLBB */}
          <div className="rounded-2xl border border-purple-500/30 bg-[#150B29] p-6">
            <div className="flex items-center gap-3 border-b border-purple-500/20 pb-3.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#7C3AED] to-[#C026D3] text-xs font-extrabold text-white">
                1
              </span>
              <div>
                <h2 className="text-sm font-extrabold text-white">Kontak WhatsApp &amp; Data Akun MLBB</h2>
                <p className="text-[11px] text-purple-300/80">
                  Admin akan menghubungi via WA jika butuh OTP login atau mengabarkan joki selesai
                </p>
              </div>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-purple-200">Nama Pemesan</label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Contoh: Rizky Pratama"
                  className="w-full rounded-xl border border-purple-500/35 bg-[#0C0618] px-3.5 py-2.5 text-sm text-white placeholder-purple-400/40 focus:border-fuchsia-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-purple-200">Nomor WhatsApp Aktif</label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-emerald-400" />
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="0896xxxxxxxx"
                    className="w-full rounded-xl border border-purple-500/35 bg-[#0C0618] py-2.5 pr-3.5 pl-10 font-mono text-sm text-white placeholder-purple-400/40 focus:border-fuchsia-400 focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-purple-200">User ID MLBB</label>
                <input
                  type="text"
                  required
                  value={mlbbUserId}
                  onChange={(e) => setMlbbUserId(e.target.value)}
                  placeholder="Contoh: 418293011"
                  className="w-full rounded-xl border border-purple-500/35 bg-[#0C0618] px-3.5 py-2.5 font-mono text-sm text-white placeholder-purple-400/40 focus:border-fuchsia-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-purple-200">Zone / Server ID</label>
                <input
                  type="text"
                  required
                  value={mlbbZoneId}
                  onChange={(e) => setMlbbZoneId(e.target.value)}
                  placeholder="Contoh: 9912"
                  className="w-full rounded-xl border border-purple-500/35 bg-[#0C0618] px-3.5 py-2.5 font-mono text-sm text-white placeholder-purple-400/40 focus:border-fuchsia-400 focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold text-purple-200">Nickname In-Game (IGN)</label>
                <input
                  type="text"
                  required
                  value={mlbbNickname}
                  onChange={(e) => setMlbbNickname(e.target.value)}
                  placeholder="Contoh: DiwsKairi."
                  className="w-full rounded-xl border border-purple-500/35 bg-[#0C0618] px-3.5 py-2.5 text-sm text-white placeholder-purple-400/40 focus:border-fuchsia-400 focus:outline-none"
                />
              </div>
            </div>

            {!isTopup && (
              <div className="mt-5 space-y-4 border-t border-purple-500/20 pt-5">
                {/* PILIH MODE JOKI: LOGIN VS GENDONG MABAR */}
                <div>
                  <label className="mb-2 block text-xs font-extrabold tracking-wide text-amber-300 uppercase">
                    Pilih Metode Pengerjaan Joki
                  </label>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => setJokiMode('login')}
                      className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-left transition ${
                        jokiMode === 'login'
                          ? 'border-amber-300 bg-purple-700/40 text-white'
                          : 'border-purple-500/25 bg-[#0C0618] text-purple-300'
                      }`}
                    >
                      <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                      <div>
                        <span className="block text-xs font-extrabold">Joki Login Akun (Standar)</span>
                        <span className="text-[10px] text-purple-200/80">
                          Akun dimainkan tim Immortal kami · Proses paling kilat
                        </span>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setJokiMode('gendong')}
                      className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-left transition ${
                        jokiMode === 'gendong'
                          ? 'border-fuchsia-300 bg-purple-700/40 text-white'
                          : 'border-purple-500/25 bg-[#0C0618] text-purple-300'
                      }`}
                    >
                      <Users className="mt-0.5 h-4 w-4 shrink-0 text-fuchsia-300" />
                      <div>
                        <span className="block text-xs font-extrabold">Joki Gendong / Mabar</span>
                        <span className="text-[10px] text-purple-200/80">
                          Main bareng penjoki · Tanpa kasih Email &amp; Password!
                        </span>
                      </div>
                    </button>
                  </div>
                </div>

                {jokiMode === 'login' ? (
                  <>
                    <div className="flex items-start gap-2.5 rounded-xl border border-amber-400/30 bg-amber-500/10 p-3 text-[11px] text-amber-200">
                      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                      <span>
                        <strong>Keamanan Akun:</strong> Matikan <em>Secondary Verification</em> sementara &amp; jangan
                        tabrak login saat proses. Password otomatis <strong>dihapus sistem</strong> begitu joki selesai!
                      </span>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-bold text-purple-200">Login Via</label>
                        <select
                          value={jokiLoginVia}
                          onChange={(e) => setJokiLoginVia(e.target.value)}
                          className="w-full rounded-xl border border-purple-500/35 bg-[#0C0618] px-3.5 py-2.5 text-sm text-white focus:border-fuchsia-400 focus:outline-none"
                        >
                          <option>Moonton Account</option>
                          <option>TikTok Bind</option>
                          <option>VK Account</option>
                          <option>Facebook Bind</option>
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-bold text-purple-200">Email / Username Login</label>
                        <input
                          type="text"
                          required
                          value={jokiAccountId}
                          onChange={(e) => setJokiAccountId(e.target.value)}
                          placeholder="akunmlbb@gmail.com"
                          className="w-full rounded-xl border border-purple-500/35 bg-[#0C0618] px-3.5 py-2.5 text-sm text-white placeholder-purple-400/40 focus:border-fuchsia-400 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-bold text-purple-200">Password Akun MLBB</label>
                        <div className="relative">
                          <input
                            type={showPassword ? 'text' : 'password'}
                            required
                            value={jokiPassword}
                            onChange={(e) => setJokiPassword(e.target.value)}
                            placeholder="Masukkan sandi game"
                            className="w-full rounded-xl border border-purple-500/35 bg-[#0C0618] py-2.5 pr-10 pl-3.5 text-sm text-white placeholder-purple-400/40 focus:border-fuchsia-400 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((s) => !s)}
                            className="absolute top-2.5 right-3 cursor-pointer text-purple-300 hover:text-white"
                          >
                            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                        </div>
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-bold text-purple-200">Catatan Tambahan (Opsional)</label>
                        <input
                          type="text"
                          value={jokiNote}
                          onChange={(e) => setJokiNote(e.target.value)}
                          placeholder="Misal: 2FA sudah OFF, main malam"
                          className="w-full rounded-xl border border-purple-500/35 bg-[#0C0618] px-3.5 py-2.5 text-sm text-white placeholder-purple-400/40 focus:border-fuchsia-400 focus:outline-none"
                        />
                      </div>
                    </div>
                  </>
                ) : (
                  <div>
                    <label className="mb-1 block text-xs font-bold text-purple-200">
                      Jadwal Jam Mabar &amp; Role Kamu Saat Main Bareng
                    </label>
                    <input
                      type="text"
                      required
                      value={jokiNote}
                      onChange={(e) => setJokiNote(e.target.value)}
                      placeholder="Contoh: Malam jam 19.30 - 23.00 WIB, saya pakai Angela / Roam"
                      className="w-full rounded-xl border border-purple-500/35 bg-[#0C0618] px-3.5 py-2.5 text-sm text-white placeholder-purple-400/40 focus:border-fuchsia-400 focus:outline-none"
                    />
                  </div>
                )}
              </div>
            )}
          </div>

          {/* STEP 2 (JOKI LOGIN): REQUEST MINIMAL 3 HERO */}
          {!isTopup && jokiMode === 'login' && (
            <div className="rounded-2xl border border-purple-500/30 bg-[#150B29] p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-purple-500/20 pb-3.5">
                <div className="flex items-center gap-3">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-amber-400 to-orange-500 text-xs font-extrabold text-slate-950">
                    2
                  </span>
                  <div>
                    <h2 className="text-sm font-extrabold text-white">Request Hero Favorit (Wajib Minimal 3 Hero)</h2>
                    <p className="text-[11px] text-purple-300/80">
                      Klik potret hero di bawah atau ketik manual dipisahkan koma
                    </p>
                  </div>
                </div>
                <span
                  className={`rounded-full px-3 py-0.5 text-[11px] font-extrabold ${
                    heroList.length >= 3
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-amber-500/20 text-amber-300'
                  }`}
                >
                  {heroList.length} / 3 Hero Terpilih
                </span>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-5">
                {POPULAR_JOKI_HEROES.map((hero) => {
                  const active = selectedHeroesLower.includes(hero.name.toLowerCase());
                  return (
                    <button
                      key={hero.name}
                      type="button"
                      onClick={() => toggleHeroPick(hero.name)}
                      className={`flex cursor-pointer items-center gap-2 rounded-xl border p-1.5 text-left transition ${
                        active
                          ? 'border-amber-300 bg-purple-700/50 text-amber-200 shadow-md shadow-purple-700/30'
                          : 'border-purple-500/25 bg-[#0D061A] text-purple-200 hover:border-purple-400/60'
                      }`}
                    >
                      <img
                        src={hero.portrait}
                        alt={hero.name}
                        className="h-9 w-9 shrink-0 rounded-lg object-cover object-top"
                      />
                      <span className="truncate text-[11px] font-extrabold">{hero.name}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-4">
                <input
                  type="text"
                  required
                  value={jokiRequestHero}
                  onChange={(e) => setJokiRequestHero(e.target.value)}
                  placeholder="Contoh: Kagura, Ling, Gusion"
                  className="w-full rounded-xl border border-purple-500/35 bg-[#0C0618] px-3.5 py-2.5 text-sm text-white placeholder-purple-400/40 focus:border-fuchsia-400 focus:outline-none"
                />
              </div>
            </div>
          )}

          {/* STEP KUANTITAS (DISEMBUNYIKAN JIKA DARI KALKULATOR LINTAS RANK KARENA BINTANG SUDAH PASTI) */}
          {!isCustomCalc && (
            <div className="rounded-2xl border border-purple-500/30 bg-[#150B29] p-6">
              <div className="flex items-center gap-3 border-b border-purple-500/20 pb-3.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#7C3AED] to-[#C026D3] text-xs font-extrabold text-white">
                  {isTopup || jokiMode === 'gendong' ? '2' : '3'}
                </span>
                <div>
                  <h2 className="text-sm font-extrabold text-white">
                    {isPerStar ? 'Tentukan Jumlah Target Bintang (★)' : 'Jumlah Paket Layanan'}
                  </h2>
                  <p className="text-[11px] text-purple-300/80">
                    {isPerStar
                      ? 'Pilih berapa bintang yang ingin di-push oleh tim penjoki DIWS Store'
                      : 'Atur kuantitas paket yang ingin dipesan'}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center rounded-xl border border-purple-500/35 bg-[#0C0618] p-1">
                  <button
                    type="button"
                    onClick={() => updateQty(quantity - 1)}
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-purple-200 transition hover:bg-purple-800/40"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={quantity}
                    onChange={(e) => updateQty(Number(e.target.value) || 1)}
                    className="w-16 bg-transparent text-center font-mono text-sm font-extrabold text-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => updateQty(quantity + 1)}
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-purple-200 transition hover:bg-purple-800/40"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                {isPerStar && (
                  <div className="flex flex-wrap gap-1.5">
                    {[3, 5, 10, 15, 25].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => updateQty(preset)}
                        className={`cursor-pointer rounded-xl border px-3 py-2 text-xs font-extrabold transition ${
                          quantity === preset
                            ? 'border-amber-300 bg-amber-400/20 text-amber-200'
                            : 'border-purple-500/25 bg-[#0C0618] text-purple-200 hover:border-purple-400'
                        }`}
                      >
                        {preset} ★
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP METODE PEMBAYARAN */}
          <div className="rounded-2xl border border-purple-500/30 bg-[#150B29] p-6">
            <div className="flex items-center gap-3 border-b border-purple-500/20 pb-3.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#7C3AED] to-[#C026D3] text-xs font-extrabold text-white">
                {isCustomCalc ? (jokiMode === 'login' ? '3' : '2') : isTopup || jokiMode === 'gendong' ? '3' : '4'}
              </span>
              <div className="flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-fuchsia-300" />
                <h2 className="text-sm font-extrabold text-white">Pilih Metode Pembayaran</h2>
              </div>
            </div>

            <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {PAYMENT_CHANNELS.map((ch) => {
                const selected = paymentMethod === ch.name;
                return (
                  <button
                    key={ch.name}
                    type="button"
                    onClick={() => setPaymentMethod(ch.name)}
                    className={`flex cursor-pointer items-center justify-between rounded-xl border p-3.5 text-left transition ${
                      selected
                        ? 'border-fuchsia-400 bg-purple-600/25 text-white shadow-md shadow-purple-900/40'
                        : 'border-purple-500/20 bg-[#0C0618] text-purple-200 hover:border-purple-400/50'
                    }`}
                  >
                    <div>
                      <span className="block text-xs font-extrabold">{ch.name}</span>
                      <span className="mt-0.5 block text-[10px] text-purple-300/75">{ch.desc}</span>
                    </div>
                    {selected && <CheckCircle2 className="h-4 w-4 shrink-0 text-amber-300" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Ringkasan & Voucher Kanan */}
        <div className="space-y-5 lg:col-span-5">
          <div className="sticky top-24 rounded-2xl border border-purple-400/35 bg-[#150B29] p-6 shadow-xl shadow-purple-950/50">
            <div className="flex items-center gap-2">
              <Ticket className="h-4 w-4 text-amber-300" />
              <h2 className="text-sm font-extrabold text-white">Kode Promo / Voucher Diskon</h2>
            </div>
            <div className="mt-3 flex gap-2">
              <input
                type="text"
                value={voucherCode}
                onChange={(e) => setVoucherCode(e.target.value.toUpperCase())}
                placeholder="Ketik PASTIWS / DIWS15"
                className="flex-1 rounded-xl border border-purple-500/35 bg-[#0C0618] px-3.5 py-2 font-mono text-xs uppercase text-white placeholder-purple-400/40 focus:border-fuchsia-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => handleCheckVoucher()}
                className="cursor-pointer rounded-xl border border-purple-400/40 bg-purple-600/30 px-4 py-2 text-xs font-extrabold text-fuchsia-200 transition hover:bg-purple-600/50"
              >
                Pakai
              </button>
            </div>

            <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[10px] text-purple-300">
              <span>Klik cepat:</span>
              {['DIWS15', 'PASTIWS', 'MYTHIC20'].map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => handleCheckVoucher(code)}
                  className="cursor-pointer rounded-md border border-purple-400/30 bg-purple-900/50 px-2 py-0.5 font-mono font-bold text-amber-300 transition hover:border-amber-300"
                >
                  {code}
                </button>
              ))}
            </div>

            {voucherMsg && (
              <p
                className={`mt-2.5 text-xs font-semibold ${
                  discountAmount > 0 ? 'text-emerald-400' : 'text-amber-300'
                }`}
              >
                {voucherMsg}
              </p>
            )}

            <div className="mt-6 space-y-2.5 border-t border-purple-500/25 pt-4 text-xs">
              <div className="flex items-center justify-between gap-2 text-purple-300">
                <span>Layanan</span>
                <span className="text-right font-bold text-white">{displayTitle}</span>
              </div>
              {customCalcResult?.valid ? (
                <div className="space-y-1 rounded-xl border border-purple-500/20 bg-[#0D061A] p-2.5 text-[11px]">
                  {customCalcResult.breakdown.map((b) => (
                    <div key={b.tierName} className="flex justify-between text-purple-200">
                      <span>
                        {b.tierName} ({b.stars}★)
                      </span>
                      <span className="font-mono">Rp {b.subtotal.toLocaleString('id-ID')}</span>
                    </div>
                  ))}
                  {customCalcResult.bundleDiscount > 0 && (
                    <div className="flex justify-between text-emerald-400">
                      <span>Diskon Borongan 6%</span>
                      <span className="font-mono">-Rp {customCalcResult.bundleDiscount.toLocaleString('id-ID')}</span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex justify-between text-purple-300">
                  <span>{isPerStar ? 'Harga x Bintang' : 'Harga x Kuantitas'}</span>
                  <span className="font-mono text-purple-100">
                    Rp {pkg.price.toLocaleString('id-ID')} x {quantity}
                    {isPerStar ? ' ★' : ''}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-purple-300">
                <span>Subtotal</span>
                <span className="font-mono font-bold text-white">Rp {subtotal.toLocaleString('id-ID')}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-400">
                  <span>Diskon Voucher ({appliedCode})</span>
                  <span className="font-mono font-bold">-Rp {discountAmount.toLocaleString('id-ID')}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-purple-500/25 pt-3 text-base font-extrabold text-white">
                <span>Total Bayar</span>
                <span className="text-amber-300">Rp {total.toLocaleString('id-ID')}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-6 w-full cursor-pointer rounded-xl bg-gradient-to-r from-amber-400 via-amber-300 to-orange-400 py-3.5 text-sm font-extrabold text-slate-950 shadow-lg shadow-amber-500/25 transition hover:brightness-105 disabled:opacity-60"
            >
              {submitting ? 'Memproses Pesanan...' : 'Order Sekarang & Lanjut Bayar'}
            </button>

            <p className="mt-3 text-center text-[11px] font-semibold text-purple-300/80">
              ✨ {STORE_CONTACTS.fullTagline}
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
