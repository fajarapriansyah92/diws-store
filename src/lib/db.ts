import fs from 'node:fs';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import { randomBytes } from 'node:crypto';
import { neon } from '@neondatabase/serverless';
import type {
  UserRecord,
  ServiceCategory,
  PackageItem,
  VoucherItem,
  OrderRecord,
  JokiProgressLog,
  ReviewItem,
  OrderStatus,
  ServiceType,
  JokiMode,
} from './types';
import { calculateMultiTierJoki } from './joki-calculator';

interface LocalStore {
  users: UserRecord[];
  service_categories: ServiceCategory[];
  packages: PackageItem[];
  vouchers: VoucherItem[];
  orders: OrderRecord[];
  joki_progress_logs: JokiProgressLog[];
  reviews: ReviewItem[];
}

function getPgUrl(): string | null {
  const url = (process.env.DATABASE_URL || process.env.POSTGRES_URL || '').trim();
  return url.length > 0 ? url : null;
}

export function isNeonPostgresActive(): boolean {
  return getPgUrl() !== null;
}

// Data awal operasional DIWS STORE saat database pertama kali diinisialisasi
function buildInitialSeed(): LocalStore {
  const now = new Date().toISOString();
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase() || 'admin@diwsstore.id';
  const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
  if (process.env.NODE_ENV === 'production' && (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD || adminPassword.length < 16)) {
    throw new Error('ADMIN_EMAIL dan ADMIN_PASSWORD (minimal 16 karakter) wajib diatur saat production.');
  }
  const adminHash = bcrypt.hashSync(adminPassword, 10);
  const memberHash = bcrypt.hashSync('member123', 10);

  const users: UserRecord[] = [
    {
      id: 1,
      name: 'Administrator DIWS',
      email: adminEmail,
      phone: '081288990011',
      password_hash: adminHash,
      role: 'admin',
      created_at: now,
    },
    {
      id: 2,
      name: 'Fadiwa Muzaki',
      email: 'fadiwa@diwsstore.id',
      phone: '081399887766',
      password_hash: memberHash,
      role: 'member',
      created_at: now,
    },
    {
      id: 3,
      name: 'Rizky Pratama',
      email: 'rizky.mlbb@gmail.com',
      phone: '085711223344',
      password_hash: memberHash,
      role: 'member',
      created_at: now,
    },
  ];

  const service_categories: ServiceCategory[] = [
    {
      id: 1,
      name: 'Top-Up Diamond & Pass MLBB',
      slug: 'topup-diamond-mlbb',
      service_type: 'topup',
      description: 'Pengisian Diamond resmi Mobile Legends: Bang Bang & Weekly Diamond Pass instan cukup dengan User ID dan Zone ID.',
      is_active: true,
    },
    {
      id: 2,
      name: 'Jasa Push Rank (Joki MLBB)',
      slug: 'joki-rank-mlbb',
      service_type: 'joki',
      description: 'Layanan joki push rank profesional oleh tim Mythical Immortal berpengalaman dengan laporan progres bintang transparan.',
      is_active: true,
    },
  ];

  const packages: PackageItem[] = [
    {
      id: 1,
      category_id: 1,
      code: 'WDP-MLBB',
      name: 'Weekly Diamond Pass (220 Total DM)',
      service_type: 'topup',
      diamond_amount: 220,
      rank_target: null,
      price: 27500,
      estimated_time: '1 - 3 Menit',
      badge_label: 'Terlaris',
      is_active: true,
      created_at: now,
    },
    {
      id: 2,
      category_id: 1,
      code: 'DM-86',
      name: '86 Diamonds (78 + 8 Bonus)',
      service_type: 'topup',
      diamond_amount: 86,
      rank_target: null,
      price: 21000,
      estimated_time: '1 - 2 Menit',
      badge_label: null,
      is_active: true,
      created_at: now,
    },
    {
      id: 3,
      category_id: 1,
      code: 'DM-257',
      name: '257 Diamonds (234 + 23 Bonus)',
      service_type: 'topup',
      diamond_amount: 257,
      rank_target: null,
      price: 62000,
      estimated_time: '1 - 3 Menit',
      badge_label: 'Populer',
      is_active: true,
      created_at: now,
    },
    {
      id: 4,
      category_id: 1,
      code: 'DM-514',
      name: '514 Diamonds (468 + 46 Bonus)',
      service_type: 'topup',
      diamond_amount: 514,
      rank_target: null,
      price: 123000,
      estimated_time: '1 - 3 Menit',
      badge_label: 'Skin Special',
      is_active: true,
      created_at: now,
    },
    {
      id: 5,
      category_id: 1,
      code: 'DM-1050',
      name: '1050 Diamonds (933 + 117 Bonus)',
      service_type: 'topup',
      diamond_amount: 1050,
      rank_target: null,
      price: 245000,
      estimated_time: '1 - 5 Menit',
      badge_label: 'Collector',
      is_active: true,
      created_at: now,
    },
    {
      id: 6,
      category_id: 2,
      code: 'JOKI-EPIC-STAR',
      name: 'Joki Rank Epic (Harga per 1 Bintang)',
      service_type: 'joki',
      diamond_amount: null,
      rank_target: 'Epic V - Epic I (Per Bintang)',
      price: 6500,
      estimated_time: '1 - 3 Jam',
      badge_label: 'Hemat',
      is_active: true,
      created_at: now,
    },
    {
      id: 7,
      category_id: 2,
      code: 'JOKI-LEGEND-STAR',
      name: 'Joki Rank Legend (Harga per 1 Bintang)',
      service_type: 'joki',
      diamond_amount: null,
      rank_target: 'Legend V - Legend I (Per Bintang)',
      price: 8500,
      estimated_time: '2 - 4 Jam',
      badge_label: 'Populer',
      is_active: true,
      created_at: now,
    },
    {
      id: 8,
      category_id: 2,
      code: 'JOKI-PKT-MYTHIC',
      name: 'Paket Full Push Legend V → Mythic',
      service_type: 'joki',
      diamond_amount: null,
      rank_target: 'Legend V ★1 → Mythic Grading',
      price: 195000,
      estimated_time: '1 - 2 Hari',
      badge_label: 'Best Deal',
      is_active: true,
      created_at: now,
    },
    {
      id: 9,
      category_id: 2,
      code: 'JOKI-PKT-HONOR',
      name: 'Paket Push Mythic → Mythical Honor (25★)',
      service_type: 'joki',
      diamond_amount: null,
      rank_target: 'Mythic ★1 → Mythical Honor ★25',
      price: 285000,
      estimated_time: '2 - 3 Hari',
      badge_label: 'Pro Squad',
      is_active: true,
      created_at: now,
    },
    {
      id: 10,
      category_id: 2,
      code: 'JOKI-GM-STAR',
      name: 'Joki Rank Grandmaster (Harga per 1 Bintang)',
      service_type: 'joki',
      diamond_amount: null,
      rank_target: 'Grandmaster V - I (Per Bintang)',
      price: 4500,
      estimated_time: '1 - 2 Jam',
      badge_label: 'Termurah',
      is_active: true,
      created_at: now,
    },
    {
      id: 11,
      category_id: 2,
      code: 'JOKI-MYTHIC-STAR',
      name: 'Joki Rank Mythic (Harga per 1 Bintang)',
      service_type: 'joki',
      diamond_amount: null,
      rank_target: 'Mythic ★1 - ★24 (Per Bintang)',
      price: 13000,
      estimated_time: '2 - 5 Jam',
      badge_label: 'Auto WS',
      is_active: true,
      created_at: now,
    },
    {
      id: 12,
      category_id: 2,
      code: 'JOKI-HONOR-STAR',
      name: 'Joki Mythical Honor (Harga per 1 Bintang)',
      service_type: 'joki',
      diamond_amount: null,
      rank_target: 'Mythical Honor ★25 - ★49 (Per Bintang)',
      price: 16500,
      estimated_time: '2 - 6 Jam',
      badge_label: 'Fast Push',
      is_active: true,
      created_at: now,
    },
    {
      id: 13,
      category_id: 2,
      code: 'JOKI-GLORY-STAR',
      name: 'Joki Mythical Glory (Harga per 1 Bintang)',
      service_type: 'joki',
      diamond_amount: null,
      rank_target: 'Mythical Glory ★50 - ★99 (Per Bintang)',
      price: 22000,
      estimated_time: '3 - 8 Jam',
      badge_label: 'Ex-Pro',
      is_active: true,
      created_at: now,
    },
    {
      id: 14,
      category_id: 2,
      code: 'JOKI-PKT-EPIC-LEGEND',
      name: 'Paket Auto WS Epic V → Legend V',
      service_type: 'joki',
      diamond_amount: null,
      rank_target: 'Epic V ★1 → Legend V ★1 (25 Bintang)',
      price: 145000,
      estimated_time: '1 Hari',
      badge_label: 'Pasti WS',
      is_active: true,
      created_at: now,
    },
    {
      id: 15,
      category_id: 2,
      code: 'JOKI-PKT-GLORY',
      name: 'Paket Push Honor (25★) → Mythical Glory (50★)',
      service_type: 'joki',
      diamond_amount: null,
      rank_target: 'Mythical Honor ★25 → Mythical Glory ★50',
      price: 435000,
      estimated_time: '2 - 4 Hari',
      badge_label: 'VIP Push',
      is_active: true,
      created_at: now,
    },
    {
      id: 16,
      category_id: 2,
      code: 'JOKI-PKT-IMMORTAL',
      name: 'Paket Sultan Glory (50★) → Mythical Immortal (100★)',
      service_type: 'joki',
      diamond_amount: null,
      rank_target: 'Mythical Glory ★50 → Mythical Immortal ★100+',
      price: 975000,
      estimated_time: '4 - 7 Hari',
      badge_label: 'Top Global',
      is_active: true,
      created_at: now,
    },
    {
      id: 17,
      category_id: 2,
      code: 'JOKI-CUSTOM',
      name: 'Joki Custom Lintas Rank (Kalkulator Otomatis)',
      service_type: 'joki',
      diamond_amount: null,
      rank_target: 'Custom Multi-Tier sesuai Kalkulator Joki',
      price: 6500,
      estimated_time: 'Sesuai Selisih Bintang',
      badge_label: 'Custom Rank',
      is_active: true,
      created_at: now,
    },
  ];

  const vouchers: VoucherItem[] = [
    {
      id: 1,
      code: 'DIWS15',
      name: 'Diskon Member Baru 15%',
      discount_percent: 15,
      min_order: 25000,
      max_discount: 50000,
      quota: 50,
      used_count: 2,
      is_active: true,
      expires_at: '2027-03-31T23:59:59.000Z',
    },
    {
      id: 2,
      code: 'MYTHIC20',
      name: 'Promo Push Mythic 20%',
      discount_percent: 20,
      min_order: 150000,
      max_discount: 75000,
      quota: 25,
      used_count: 1,
      is_active: true,
      expires_at: '2027-03-31T23:59:59.000Z',
    },
    {
      id: 3,
      code: 'PASTIWS',
      name: 'Promo Joki Pasti Winstreak 12%',
      discount_percent: 12,
      min_order: 50000,
      max_discount: 60000,
      quota: 100,
      used_count: 4,
      is_active: true,
      expires_at: '2027-06-30T23:59:59.000Z',
    },
  ];

  const orders: OrderRecord[] = [
    {
      id: 1,
      invoice_number: 'DIWS-20261215-8821',
      user_id: 2,
      package_id: 4,
      package_name: '514 Diamonds (468 + 46 Bonus)',
      service_type: 'topup',
      mlbb_user_id: '418293011',
      mlbb_zone_id: '9912',
      mlbb_nickname: 'DiwsKairi.',
      joki_login_via: null,
      joki_account_id: null,
      joki_password_note: null,
      joki_request_hero: null,
      quantity: 1,
      unit_price: 123000,
      subtotal: 123000,
      voucher_code: 'DIWS15',
      discount_amount: 18450,
      total_amount: 104550,
      payment_method: 'QRIS Instan',
      payment_code: 'QRIS-DIWS-8821904',
      payment_status: 'paid',
      order_status: 'completed',
      paid_at: now,
      completed_at: now,
      created_at: now,
    },
    {
      id: 2,
      invoice_number: 'DIWS-20261216-9045',
      user_id: 3,
      package_id: 8,
      package_name: 'Paket Full Push Legend V → Mythic',
      service_type: 'joki',
      mlbb_user_id: '729104512',
      mlbb_zone_id: '8234',
      mlbb_nickname: 'RzkyJungler',
      joki_login_via: 'Moonton Account',
      joki_account_id: 'rizky.mlbb@gmail.com',
      joki_password_note: 'Terverifikasi (2FA Off)',
      joki_request_hero: 'Ling, Joy, Hayabusa',
      quantity: 1,
      unit_price: 195000,
      subtotal: 195000,
      voucher_code: 'MYTHIC20',
      discount_amount: 39000,
      total_amount: 156000,
      payment_method: 'BCA Virtual Account',
      payment_code: '88012085711223344',
      payment_status: 'paid',
      order_status: 'completed',
      paid_at: now,
      completed_at: now,
      created_at: now,
    },
    {
      id: 3,
      invoice_number: 'DIWS-20261216-9410',
      user_id: 2,
      package_id: 9,
      package_name: 'Paket Push Mythic → Mythical Honor (25★)',
      service_type: 'joki',
      mlbb_user_id: '418293011',
      mlbb_zone_id: '9912',
      mlbb_nickname: 'DiwsKairi.',
      joki_login_via: 'Moonton Account',
      joki_account_id: 'fadiwa@diwsstore.id',
      joki_password_note: 'Terverifikasi (Siap Push)',
      joki_request_hero: 'Fanny, Nolan, Julian',
      quantity: 1,
      unit_price: 285000,
      subtotal: 285000,
      voucher_code: 'DIWS15',
      discount_amount: 42750,
      total_amount: 242250,
      payment_method: 'BCA Virtual Account',
      payment_code: '88012081399887766',
      payment_status: 'paid',
      order_status: 'processing',
      paid_at: now,
      completed_at: null,
      created_at: now,
    },
  ];

  const joki_progress_logs: JokiProgressLog[] = [
    {
      id: 1,
      order_id: 2,
      updated_by: 1,
      current_rank: 'Legend II ★4',
      stars_gained: 14,
      win_rate_note: 'Win Streak 9x (MVP Ling & Joy)',
      note: 'Push sesi malam berjalan lancar tanpa kalah, lanjut penentuan ke Mythic.',
      created_at: now,
    },
    {
      id: 2,
      order_id: 2,
      updated_by: 1,
      current_rank: 'Mythic Placement Selesai (★12)',
      stars_gained: 25,
      win_rate_note: 'Winrate 92% · Bonus MVP 8 Match',
      note: 'Target Mythic tercapai! Silakan login kembali dan amankan password akun.',
      created_at: now,
    },
    {
      id: 3,
      order_id: 3,
      updated_by: 1,
      current_rank: 'Mythic ★16',
      stars_gained: 15,
      win_rate_note: 'Win Streak 8x (Fanny Gold Medal/MVP)',
      note: 'Sedang dikerjakan penjoki utama, kurang 9 bintang menuju Mythical Honor ★25.',
      created_at: now,
    },
  ];

  const reviews: ReviewItem[] = [
    {
      id: 1,
      order_id: 1,
      user_id: 2,
      package_id: 4,
      rating: 5,
      comment: 'Top-up 514 Diamond beneran kilat gak nyampe 1 menit langsung masuk ke mail MLBB!',
      admin_reply: 'Terima kasih banyak kak Fadiwa! Ditunggu order Weekly Pass berikutnya di DIWS STORE.',
      created_at: now,
    },
    {
      id: 2,
      order_id: 2,
      user_id: 3,
      package_id: 8,
      rating: 5,
      comment: 'Joki dari Legend V ke Mythic cuma sehari kelar, winrate naik drastis pake hero request Ling!',
      admin_reply: 'Mantap kak Rizky, selamat menikmati tier Mythic-nya! Terima kasih sudah percaya DIWS STORE.',
      created_at: now,
    },
  ];

  return {
    users,
    service_categories,
    packages,
    vouchers,
    orders,
    joki_progress_logs,
    reviews,
  };
}

// ======================= PENYIMPANAN LOKAL (FALLBACK TANPA KONFIGURASI) =======================
function getLocalFilePath(): string {
  const projectDataDir = path.join(process.cwd(), 'data');
  try {
    fs.mkdirSync(projectDataDir, { recursive: true });
    return path.join(projectDataDir, 'local-db.json');
  } catch {
    return path.join('/tmp', 'diws-store-local-db.json');
  }
}

function readLocalStore(): LocalStore {
  const file = getLocalFilePath();
  if (!fs.existsSync(file)) {
    const seed = buildInitialSeed();
    fs.writeFileSync(file, JSON.stringify(seed, null, 2), 'utf8');
    return seed;
  }
  return JSON.parse(fs.readFileSync(file, 'utf8')) as LocalStore;
}

function writeLocalStore(store: LocalStore): void {
  const file = getLocalFilePath();
  fs.writeFileSync(file, JSON.stringify(store, null, 2), 'utf8');
}

// ======================= INISIALISASI OTOMATIS NEON POSTGRESQL =======================
let pgBootstrapped = false;

async function getPgSql() {
  const url = getPgUrl();
  if (!url) throw new Error('DATABASE_URL belum diatur.');
  const sql = neon(url);

  if (!pgBootstrapped) {
    await sql`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(120) NOT NULL,
        email VARCHAR(150) UNIQUE NOT NULL,
        phone VARCHAR(25) NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        role VARCHAR(20) NOT NULL DEFAULT 'member',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS service_categories (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        slug VARCHAR(100) UNIQUE NOT NULL,
        service_type VARCHAR(20) NOT NULL,
        description TEXT,
        is_active BOOLEAN NOT NULL DEFAULT TRUE
      )
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS packages (
        id SERIAL PRIMARY KEY,
        category_id INTEGER NOT NULL REFERENCES service_categories(id) ON DELETE RESTRICT,
        code VARCHAR(40) UNIQUE NOT NULL,
        name VARCHAR(150) NOT NULL,
        service_type VARCHAR(20) NOT NULL,
        diamond_amount INTEGER,
        rank_target VARCHAR(100),
        price INTEGER NOT NULL,
        estimated_time VARCHAR(60) NOT NULL,
        badge_label VARCHAR(50),
        is_active BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS vouchers (
        id SERIAL PRIMARY KEY,
        code VARCHAR(40) UNIQUE NOT NULL,
        name VARCHAR(120) NOT NULL,
        discount_percent INTEGER NOT NULL,
        min_order INTEGER NOT NULL DEFAULT 0,
        max_discount INTEGER,
        quota INTEGER NOT NULL DEFAULT 25,
        used_count INTEGER NOT NULL DEFAULT 0,
        is_active BOOLEAN NOT NULL DEFAULT TRUE,
        expires_at TIMESTAMPTZ
      )
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS orders (
        id SERIAL PRIMARY KEY,
        invoice_number VARCHAR(64) UNIQUE NOT NULL,
        user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
        customer_name VARCHAR(120),
        customer_phone VARCHAR(30),
        package_id INTEGER NOT NULL REFERENCES packages(id) ON DELETE RESTRICT,
        package_name VARCHAR(150) NOT NULL,
        service_type VARCHAR(20) NOT NULL,
        mlbb_user_id VARCHAR(40),
        mlbb_zone_id VARCHAR(20),
        mlbb_nickname VARCHAR(80),
        joki_mode VARCHAR(20),
        joki_login_via VARCHAR(40),
        joki_account_id VARCHAR(120),
        joki_password_note VARCHAR(150),
        joki_request_hero VARCHAR(150),
        custom_note VARCHAR(255),
        quantity INTEGER NOT NULL DEFAULT 1,
        unit_price INTEGER NOT NULL,
        subtotal INTEGER NOT NULL,
        voucher_code VARCHAR(40),
        discount_amount INTEGER NOT NULL DEFAULT 0,
        total_amount INTEGER NOT NULL,
        payment_method VARCHAR(50) NOT NULL,
        payment_code VARCHAR(80) NOT NULL,
        payment_proof_note VARCHAR(255),
        payment_status VARCHAR(30) NOT NULL DEFAULT 'unpaid',
        order_status VARCHAR(20) NOT NULL DEFAULT 'pending',
        paid_at TIMESTAMPTZ,
        completed_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;
    await sql`ALTER TABLE orders ALTER COLUMN invoice_number TYPE VARCHAR(64)`;
    await sql`ALTER TABLE orders ALTER COLUMN user_id DROP NOT NULL`;
    await sql`ALTER TABLE orders ALTER COLUMN payment_status TYPE VARCHAR(30)`;
    await sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS customer_name VARCHAR(120)`;
    await sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS customer_phone VARCHAR(30)`;
    await sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS joki_mode VARCHAR(20)`;
    await sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS custom_note VARCHAR(255)`;
    await sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_proof_note VARCHAR(255)`;
    await sql`
      CREATE TABLE IF NOT EXISTS joki_progress_logs (
        id SERIAL PRIMARY KEY,
        order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
        updated_by INTEGER NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
        current_rank VARCHAR(80) NOT NULL,
        stars_gained INTEGER NOT NULL DEFAULT 1,
        win_rate_note VARCHAR(100),
        note TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS reviews (
        id SERIAL PRIMARY KEY,
        order_id INTEGER UNIQUE NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
        user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
        guest_name VARCHAR(120),
        package_id INTEGER NOT NULL REFERENCES packages(id) ON DELETE CASCADE,
        rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
        comment TEXT NOT NULL,
        admin_reply TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;
    await sql`ALTER TABLE reviews ALTER COLUMN user_id DROP NOT NULL`;
    await sql`ALTER TABLE reviews ADD COLUMN IF NOT EXISTS guest_name VARCHAR(120)`;

    const existingUsers = await sql`SELECT COUNT(*)::int AS total FROM users`;
    if (Number(existingUsers[0]?.total || 0) === 0) {
      const seed = buildInitialSeed();
      for (const u of seed.users) {
        await sql`
          INSERT INTO users (name, email, phone, password_hash, role)
          VALUES (${u.name}, ${u.email}, ${u.phone}, ${u.password_hash}, ${u.role})
        `;
      }
      for (const c of seed.service_categories) {
        await sql`
          INSERT INTO service_categories (name, slug, service_type, description, is_active)
          VALUES (${c.name}, ${c.slug}, ${c.service_type}, ${c.description}, ${c.is_active})
        `;
      }
      for (const p of seed.packages) {
        await sql`
          INSERT INTO packages (category_id, code, name, service_type, diamond_amount, rank_target, price, estimated_time, badge_label, is_active)
          VALUES (${p.category_id}, ${p.code}, ${p.name}, ${p.service_type}, ${p.diamond_amount}, ${p.rank_target}, ${p.price}, ${p.estimated_time}, ${p.badge_label}, ${p.is_active})
        `;
      }
      for (const v of seed.vouchers) {
        await sql`
          INSERT INTO vouchers (code, name, discount_percent, min_order, max_discount, quota, used_count, is_active, expires_at)
          VALUES (${v.code}, ${v.name}, ${v.discount_percent}, ${v.min_order}, ${v.max_discount}, ${v.quota}, ${v.used_count}, ${v.is_active}, ${v.expires_at})
        `;
      }
      for (const o of seed.orders) {
        await sql`
          INSERT INTO orders (
            invoice_number, user_id, package_id, package_name, service_type,
            mlbb_user_id, mlbb_zone_id, mlbb_nickname, joki_login_via, joki_account_id,
            joki_password_note, joki_request_hero, quantity, unit_price, subtotal,
            voucher_code, discount_amount, total_amount, payment_method, payment_code,
            payment_status, order_status, paid_at, completed_at
          ) VALUES (
            ${o.invoice_number}, ${o.user_id}, ${o.package_id}, ${o.package_name}, ${o.service_type},
            ${o.mlbb_user_id}, ${o.mlbb_zone_id}, ${o.mlbb_nickname}, ${o.joki_login_via}, ${o.joki_account_id},
            ${o.joki_password_note}, ${o.joki_request_hero}, ${o.quantity}, ${o.unit_price}, ${o.subtotal},
            ${o.voucher_code}, ${o.discount_amount}, ${o.total_amount}, ${o.payment_method}, ${o.payment_code},
            ${o.payment_status}, ${o.order_status}, ${o.paid_at}, ${o.completed_at}
          )
        `;
      }
      for (const l of seed.joki_progress_logs) {
        await sql`
          INSERT INTO joki_progress_logs (order_id, updated_by, current_rank, stars_gained, win_rate_note, note)
          VALUES (${l.order_id}, ${l.updated_by}, ${l.current_rank}, ${l.stars_gained}, ${l.win_rate_note}, ${l.note})
        `;
      }
      for (const r of seed.reviews) {
        await sql`
          INSERT INTO reviews (order_id, user_id, package_id, rating, comment, admin_reply)
          VALUES (${r.order_id}, ${r.user_id}, ${r.package_id}, ${r.rating}, ${r.comment}, ${r.admin_reply})
        `;
      }
    }
    if (process.env.NODE_ENV === 'production') {
      const adminEmail = process.env.ADMIN_EMAIL!.trim().toLowerCase();
      const adminPassword = process.env.ADMIN_PASSWORD!;
      const adminHash = bcrypt.hashSync(adminPassword, 10);

      // Invalidate the publicly documented demo admin account on databases seeded by older versions.
      await sql`
        UPDATE users
        SET email = 'disabled-demo-admin-' || id || '@invalid.local',
            role = 'member',
            password_hash = ${bcrypt.hashSync(randomBytes(32).toString('hex'), 10)}
        WHERE LOWER(email) = 'admin@diwsstore.id' AND LOWER(email) <> ${adminEmail}
      `;
      await sql`
        UPDATE users
        SET email = 'disabled-demo-member-' || id || '@invalid.local',
            password_hash = ${bcrypt.hashSync(randomBytes(32).toString('hex'), 10)}
        WHERE LOWER(email) IN ('fadiwa@diwsstore.id', 'rizky.mlbb@gmail.com')
          AND LOWER(email) <> ${adminEmail}
      `;
      await sql`
        INSERT INTO users (name, email, phone, password_hash, role)
        VALUES ('Administrator DIWS', ${adminEmail}, '', ${adminHash}, 'admin')
        ON CONFLICT (email) DO UPDATE SET
          password_hash = EXCLUDED.password_hash,
          role = 'admin'
      `;
    }
    pgBootstrapped = true;
  }

  return sql;
}

// ======================= REPOSITORY FUNGSI BISNIS UTAMA =======================
export async function findUserByEmail(email: string): Promise<UserRecord | null> {
  const clean = email.trim().toLowerCase();
  if (isNeonPostgresActive()) {
    const sql = await getPgSql();
    const rows = await sql`SELECT * FROM users WHERE LOWER(email) = ${clean} LIMIT 1`;
    return (rows[0] as UserRecord) || null;
  }
  const store = readLocalStore();
  return store.users.find((u) => u.email.toLowerCase() === clean) || null;
}

export async function createMemberUser(data: {
  name: string;
  email: string;
  phone: string;
  password: string;
}): Promise<UserRecord> {
  const password_hash = await bcrypt.hash(data.password, 10);
  const email = data.email.trim().toLowerCase();

  if (isNeonPostgresActive()) {
    const sql = await getPgSql();
    const rows = await sql`
      INSERT INTO users (name, email, phone, password_hash, role)
      VALUES (${data.name.trim()}, ${email}, ${data.phone.trim()}, ${password_hash}, 'member')
      RETURNING *
    `;
    return rows[0] as UserRecord;
  }

  const store = readLocalStore();
  const nextId = store.users.reduce((m, u) => Math.max(m, u.id), 0) + 1;
  const user: UserRecord = {
    id: nextId,
    name: data.name.trim(),
    email,
    phone: data.phone.trim(),
    password_hash,
    role: 'member',
    created_at: new Date().toISOString(),
  };
  store.users.push(user);
  writeLocalStore(store);
  return user;
}

export async function listPackages(onlyActive = false): Promise<PackageItem[]> {
  if (isNeonPostgresActive()) {
    const sql = await getPgSql();
    const rows = onlyActive
      ? await sql`SELECT * FROM packages WHERE is_active = TRUE ORDER BY service_type DESC, price ASC`
      : await sql`SELECT * FROM packages ORDER BY service_type DESC, price ASC`;
    return rows.map((r) => ({ ...r, price: Number(r.price) })) as PackageItem[];
  }
  const store = readLocalStore();
  const list = onlyActive ? store.packages.filter((p) => p.is_active) : store.packages;
  return [...list].sort((a, b) => a.price - b.price);
}

export async function getPackageByCode(code: string): Promise<PackageItem | null> {
  if (isNeonPostgresActive()) {
    const sql = await getPgSql();
    const rows = await sql`SELECT * FROM packages WHERE code = ${code} LIMIT 1`;
    if (!rows[0]) return null;
    return { ...(rows[0] as PackageItem), price: Number(rows[0].price) };
  }
  const store = readLocalStore();
  return store.packages.find((p) => p.code === code) || null;
}

export async function createPackage(input: {
  code: string;
  name: string;
  service_type: ServiceType;
  diamond_amount: number | null;
  rank_target: string | null;
  price: number;
  estimated_time: string;
  badge_label: string | null;
}): Promise<PackageItem> {
  const category_id = input.service_type === 'topup' ? 1 : 2;
  const code = input.code.trim().toUpperCase();

  if (isNeonPostgresActive()) {
    const sql = await getPgSql();
    const rows = await sql`
      INSERT INTO packages (category_id, code, name, service_type, diamond_amount, rank_target, price, estimated_time, badge_label, is_active)
      VALUES (${category_id}, ${code}, ${input.name.trim()}, ${input.service_type}, ${input.diamond_amount}, ${input.rank_target}, ${input.price}, ${input.estimated_time}, ${input.badge_label}, TRUE)
      RETURNING *
    `;
    return { ...(rows[0] as PackageItem), price: Number(rows[0].price) };
  }

  const store = readLocalStore();
  const nextId = store.packages.reduce((m, p) => Math.max(m, p.id), 0) + 1;
  const pkg: PackageItem = {
    id: nextId,
    category_id,
    code,
    name: input.name.trim(),
    service_type: input.service_type,
    diamond_amount: input.diamond_amount,
    rank_target: input.rank_target,
    price: input.price,
    estimated_time: input.estimated_time,
    badge_label: input.badge_label,
    is_active: true,
    created_at: new Date().toISOString(),
  };
  store.packages.push(pkg);
  writeLocalStore(store);
  return pkg;
}

export async function togglePackageActive(id: number): Promise<void> {
  if (isNeonPostgresActive()) {
    const sql = await getPgSql();
    await sql`UPDATE packages SET is_active = NOT is_active WHERE id = ${id}`;
    return;
  }
  const store = readLocalStore();
  const item = store.packages.find((p) => p.id === id);
  if (item) {
    item.is_active = !item.is_active;
    writeLocalStore(store);
  }
}

export async function deletePackage(id: number): Promise<void> {
  if (isNeonPostgresActive()) {
    const sql = await getPgSql();
    await sql`DELETE FROM packages WHERE id = ${id}`;
    return;
  }
  const store = readLocalStore();
  store.packages = store.packages.filter((p) => p.id !== id);
  writeLocalStore(store);
}

export async function listVouchers(onlyActive = false): Promise<VoucherItem[]> {
  if (isNeonPostgresActive()) {
    const sql = await getPgSql();
    const rows = onlyActive
      ? await sql`SELECT * FROM vouchers WHERE is_active = TRUE ORDER BY id DESC`
      : await sql`SELECT * FROM vouchers ORDER BY id DESC`;
    return rows.map((v) => ({
      ...v,
      discount_percent: Number(v.discount_percent),
      min_order: Number(v.min_order),
      max_discount: v.max_discount !== null ? Number(v.max_discount) : null,
      quota: Number(v.quota),
      used_count: Number(v.used_count),
    })) as VoucherItem[];
  }
  const store = readLocalStore();
  return onlyActive ? store.vouchers.filter((v) => v.is_active) : store.vouchers;
}

export async function validateVoucher(codeRaw: string, subtotal: number): Promise<{
  valid: boolean;
  message: string;
  discountAmount: number;
  voucher?: VoucherItem;
}> {
  const code = codeRaw.trim().toUpperCase();
  const vouchers = await listVouchers(false);
  const voucher = vouchers.find((v) => v.code.toUpperCase() === code);

  if (!voucher || !voucher.is_active) {
    return { valid: false, message: 'Kode voucher tidak ditemukan atau sudah tidak aktif.', discountAmount: 0 };
  }
  if (voucher.used_count >= voucher.quota) {
    return { valid: false, message: 'Kuota pemakaian voucher ini sudah habis.', discountAmount: 0 };
  }
  if (subtotal < voucher.min_order) {
    return {
      valid: false,
      message: `Minimal transaksi untuk voucher ${voucher.code} adalah Rp ${voucher.min_order.toLocaleString('id-ID')}.`,
      discountAmount: 0,
    };
  }
  let discount = Math.round((subtotal * voucher.discount_percent) / 100);
  if (voucher.max_discount && discount > voucher.max_discount) {
    discount = voucher.max_discount;
  }
  return {
    valid: true,
    message: `Voucher ${voucher.code} (${voucher.discount_percent}%) berhasil diterapkan!`,
    discountAmount: discount,
    voucher,
  };
}

export async function createVoucher(input: {
  code: string;
  name: string;
  discount_percent: number;
  min_order: number;
  max_discount: number | null;
  quota: number;
}): Promise<VoucherItem> {
  const code = input.code.trim().toUpperCase();
  if (isNeonPostgresActive()) {
    const sql = await getPgSql();
    const rows = await sql`
      INSERT INTO vouchers (code, name, discount_percent, min_order, max_discount, quota, used_count, is_active)
      VALUES (${code}, ${input.name.trim()}, ${input.discount_percent}, ${input.min_order}, ${input.max_discount}, ${input.quota}, 0, TRUE)
      RETURNING *
    `;
    return rows[0] as VoucherItem;
  }
  const store = readLocalStore();
  const nextId = store.vouchers.reduce((m, v) => Math.max(m, v.id), 0) + 1;
  const voucher: VoucherItem = {
    id: nextId,
    code,
    name: input.name.trim(),
    discount_percent: input.discount_percent,
    min_order: input.min_order,
    max_discount: input.max_discount,
    quota: input.quota,
    used_count: 0,
    is_active: true,
    expires_at: null,
  };
  store.vouchers.unshift(voucher);
  writeLocalStore(store);
  return voucher;
}

export async function toggleVoucherActive(id: number): Promise<void> {
  if (isNeonPostgresActive()) {
    const sql = await getPgSql();
    await sql`UPDATE vouchers SET is_active = NOT is_active WHERE id = ${id}`;
    return;
  }
  const store = readLocalStore();
  const v = store.vouchers.find((item) => item.id === id);
  if (v) {
    v.is_active = !v.is_active;
    writeLocalStore(store);
  }
}

function buildPaymentCode(method: string, phone: string): string {
  const digits = phone.replace(/\D/g, '').slice(-9) || '812345678';
  const upper = method.toUpperCase();
  if (upper.includes('QRIS')) return `QRIS-DIWS-${Math.floor(100000 + Math.random() * 899999)}`;
  if (upper.includes('BCA')) return `88012${digits}`;
  if (upper.includes('MANDIRI')) return `70014${digits}`;
  return `9920${digits}`;
}

export async function createOrder(input: {
  user_id: number | null;
  customer_name?: string;
  user_phone: string;
  package_code: string;
  quantity: number;
  mlbb_user_id?: string;
  mlbb_zone_id?: string;
  mlbb_nickname?: string;
  joki_mode?: JokiMode;
  joki_login_via?: string;
  joki_account_id?: string;
  joki_password_note?: string;
  joki_request_hero?: string;
  custom_note?: string;
  custom_calc?: {
    fromKey: string;
    fromStar: number;
    toKey: string;
    toStar: number;
  };
  voucher_code?: string;
  payment_method: string;
}): Promise<OrderRecord> {
  const pkg = await getPackageByCode(input.package_code);
  if (!pkg || !pkg.is_active) {
    throw new Error('Paket layanan tidak ditemukan atau sedang dinonaktifkan.');
  }

  let quantity = Math.max(1, Math.min(150, Number(input.quantity) || 1));
  let unit_price = pkg.price;
  let subtotal = pkg.price * quantity;
  let resolvedPackageName = pkg.name;
  let resolvedCustomNote = input.custom_note || null;

  if (pkg.code === 'JOKI-CUSTOM' && input.custom_calc) {
    const calc = calculateMultiTierJoki(
      input.custom_calc.fromKey,
      input.custom_calc.fromStar,
      input.custom_calc.toKey,
      input.custom_calc.toStar
    );
    if (!calc.valid) {
      throw new Error(calc.errorMessage || 'Perhitungan rank custom tidak valid.');
    }
    quantity = calc.totalStars;
    subtotal = calc.finalTotal;
    unit_price = Math.round(calc.finalTotal / calc.totalStars);
    resolvedPackageName = `Joki Lintas Rank: ${calc.fromLabel} → ${calc.toLabel}`;
    resolvedCustomNote = calc.breakdown.map((b) => `${b.tierName} ${b.stars}★`).join(' + ');
  }

  let discount_amount = 0;
  let appliedVoucher: string | null = null;

  if (input.voucher_code && input.voucher_code.trim() !== '') {
    const check = await validateVoucher(input.voucher_code, subtotal);
    if (!check.valid) {
      throw new Error(check.message);
    }
    discount_amount = check.discountAmount;
    appliedVoucher = check.voucher!.code;
  }

  const total_amount = Math.max(1000, subtotal - discount_amount);
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const invoice_number = `DIWS-${datePart}-${randomBytes(16).toString('hex').toUpperCase()}`;
  const payment_code = buildPaymentCode(input.payment_method, input.user_phone);

  if (isNeonPostgresActive()) {
    const sql = await getPgSql();
    if (appliedVoucher) {
      await sql`UPDATE vouchers SET used_count = used_count + 1 WHERE code = ${appliedVoucher}`;
    }
    const rows = await sql`
      INSERT INTO orders (
        invoice_number, user_id, customer_name, customer_phone, package_id, package_name, service_type,
        mlbb_user_id, mlbb_zone_id, mlbb_nickname, joki_mode, joki_login_via, joki_account_id,
        joki_password_note, joki_request_hero, custom_note, quantity, unit_price, subtotal,
        voucher_code, discount_amount, total_amount, payment_method, payment_code,
        payment_status, order_status
      ) VALUES (
        ${invoice_number}, ${input.user_id}, ${input.customer_name || null}, ${input.user_phone || null},
        ${pkg.id}, ${resolvedPackageName}, ${pkg.service_type},
        ${input.mlbb_user_id || null}, ${input.mlbb_zone_id || null}, ${input.mlbb_nickname || null},
        ${input.joki_mode || null}, ${input.joki_login_via || null}, ${input.joki_account_id || null},
        ${input.joki_password_note || null}, ${input.joki_request_hero || null}, ${resolvedCustomNote},
        ${quantity}, ${unit_price}, ${subtotal}, ${appliedVoucher}, ${discount_amount},
        ${total_amount}, ${input.payment_method}, ${payment_code}, 'unpaid', 'pending'
      )
      RETURNING *
    `;
    return rows[0] as OrderRecord;
  }

  const store = readLocalStore();
  if (appliedVoucher) {
    const v = store.vouchers.find((item) => item.code === appliedVoucher);
    if (v) v.used_count += 1;
  }
  const nextId = store.orders.reduce((m, o) => Math.max(m, o.id), 0) + 1;
  const order: OrderRecord = {
    id: nextId,
    invoice_number,
    user_id: input.user_id,
    customer_name: input.customer_name || null,
    customer_phone: input.user_phone || null,
    package_id: pkg.id,
    package_name: resolvedPackageName,
    service_type: pkg.service_type,
    mlbb_user_id: input.mlbb_user_id || null,
    mlbb_zone_id: input.mlbb_zone_id || null,
    mlbb_nickname: input.mlbb_nickname || null,
    joki_mode: input.joki_mode || null,
    joki_login_via: input.joki_login_via || null,
    joki_account_id: input.joki_account_id || null,
    joki_password_note: input.joki_password_note || null,
    joki_request_hero: input.joki_request_hero || null,
    custom_note: resolvedCustomNote,
    quantity,
    unit_price,
    subtotal,
    voucher_code: appliedVoucher,
    discount_amount,
    total_amount,
    payment_method: input.payment_method,
    payment_code,
    payment_proof_note: null,
    payment_status: 'unpaid',
    order_status: 'pending',
    paid_at: null,
    completed_at: null,
    created_at: new Date().toISOString(),
  };
  store.orders.unshift(order);
  writeLocalStore(store);
  return order;
}

export async function getOrderByInvoice(invoice: string): Promise<{
  order: OrderRecord;
  progressLogs: JokiProgressLog[];
  review: ReviewItem | null;
} | null> {
  const clean = invoice.trim().toUpperCase();
  if (isNeonPostgresActive()) {
    const sql = await getPgSql();
    const rows = await sql`
      SELECT o.*,
             COALESCE(o.customer_name, u.name, 'Guest Pelanggan') AS user_name,
             u.email AS user_email,
             COALESCE(o.customer_phone, u.phone) AS user_phone
      FROM orders o
      LEFT JOIN users u ON u.id = o.user_id
      WHERE UPPER(o.invoice_number) = ${clean}
      LIMIT 1
    `;
    if (!rows[0]) return null;
    const order = {
      ...(rows[0] as OrderRecord),
      unit_price: Number(rows[0].unit_price),
      subtotal: Number(rows[0].subtotal),
      discount_amount: Number(rows[0].discount_amount),
      total_amount: Number(rows[0].total_amount),
    };
    const logs = (await sql`
      SELECT l.*, u.name AS updater_name
      FROM joki_progress_logs l
      LEFT JOIN users u ON u.id = l.updated_by
      WHERE l.order_id = ${order.id}
      ORDER BY l.id ASC
    `) as JokiProgressLog[];
    const revRows = await sql`
      SELECT r.*, COALESCE(r.guest_name, u.name, 'Pelanggan DIWS') AS user_name
      FROM reviews r
      LEFT JOIN users u ON u.id = r.user_id
      WHERE r.order_id = ${order.id}
      LIMIT 1
    `;
    return { order, progressLogs: logs, review: (revRows[0] as ReviewItem) || null };
  }

  const store = readLocalStore();
  const found = store.orders.find((o) => o.invoice_number.toUpperCase() === clean);
  if (!found) return null;
  const owner = found.user_id ? store.users.find((u) => u.id === found.user_id) : undefined;
  const logs = store.joki_progress_logs.filter((l) => l.order_id === found.id);
  const review = store.reviews.find((r) => r.order_id === found.id) || null;
  return {
    order: {
      ...found,
      user_name: found.customer_name || owner?.name || 'Guest Pelanggan',
      user_email: owner?.email || 'Guest Checkout',
      user_phone: found.customer_phone || owner?.phone || '',
    },
    progressLogs: logs,
    review,
  };
}

export async function submitOrderPaymentProof(invoice: string, proofNote: string): Promise<OrderRecord | null> {
  const detail = await getOrderByInvoice(invoice);
  if (!detail) return null;
  const { order } = detail;
  if (order.payment_status === 'paid') return order;

  const cleanNote = proofNote.trim() || 'Konfirmasi Pembayaran Pelanggan';

  if (isNeonPostgresActive()) {
    const sql = await getPgSql();
    const rows = await sql`
      UPDATE orders
      SET payment_status = 'waiting_verification',
          payment_proof_note = ${cleanNote}
      WHERE id = ${order.id}
      RETURNING *
    `;
    return rows[0] as OrderRecord;
  }

  const store = readLocalStore();
  const target = store.orders.find((o) => o.id === order.id);
  if (!target) return null;
  target.payment_status = 'waiting_verification';
  target.payment_proof_note = cleanNote;
  writeLocalStore(store);
  return target;
}

export async function confirmOrderPayment(invoice: string, proofNote?: string): Promise<OrderRecord | null> {
  const detail = await getOrderByInvoice(invoice);
  if (!detail) return null;
  const { order } = detail;
  if (order.payment_status === 'paid') return order;

  // Untuk Top-Up Diamond instan langsung completed setelah lunas; untuk Joki masuk antrean processing
  const nextOrderStatus: OrderStatus = order.service_type === 'topup' ? 'completed' : 'processing';
  const now = new Date().toISOString();
  const resolvedProof = proofNote?.trim() || order.payment_proof_note || 'Terverifikasi Otomatis / Admin';

  if (isNeonPostgresActive()) {
    const sql = await getPgSql();
    const rows = await sql`
      UPDATE orders
      SET payment_status = 'paid',
          payment_proof_note = ${resolvedProof},
          order_status = ${nextOrderStatus},
          paid_at = ${now},
          completed_at = ${nextOrderStatus === 'completed' ? now : null}
      WHERE id = ${order.id}
      RETURNING *
    `;
    return rows[0] as OrderRecord;
  }

  const store = readLocalStore();
  const target = store.orders.find((o) => o.id === order.id);
  if (!target) return null;
  target.payment_status = 'paid';
  target.payment_proof_note = resolvedProof;
  target.order_status = nextOrderStatus;
  target.paid_at = now;
  if (nextOrderStatus === 'completed') target.completed_at = now;
  writeLocalStore(store);
  return target;
}

export async function listOrders(userId?: number): Promise<OrderRecord[]> {
  if (isNeonPostgresActive()) {
    const sql = await getPgSql();
    const rows = userId
      ? await sql`
          SELECT o.*,
                 COALESCE(o.customer_name, u.name, 'Guest Pelanggan') AS user_name,
                 u.email AS user_email,
                 COALESCE(o.customer_phone, u.phone) AS user_phone
          FROM orders o
          LEFT JOIN users u ON u.id = o.user_id
          WHERE o.user_id = ${userId}
          ORDER BY o.id DESC
        `
      : await sql`
          SELECT o.*,
                 COALESCE(o.customer_name, u.name, 'Guest Pelanggan') AS user_name,
                 u.email AS user_email,
                 COALESCE(o.customer_phone, u.phone) AS user_phone
          FROM orders o
          LEFT JOIN users u ON u.id = o.user_id
          ORDER BY o.id DESC
        `;
    return rows.map((r) => ({
      ...r,
      unit_price: Number(r.unit_price),
      subtotal: Number(r.subtotal),
      discount_amount: Number(r.discount_amount),
      total_amount: Number(r.total_amount),
    })) as OrderRecord[];
  }

  const store = readLocalStore();
  const filtered = userId ? store.orders.filter((o) => o.user_id === userId) : store.orders;
  return filtered.map((o) => {
    const u = o.user_id ? store.users.find((usr) => usr.id === o.user_id) : undefined;
    return {
      ...o,
      user_name: o.customer_name || u?.name || 'Guest Pelanggan',
      user_email: u?.email || 'Guest Checkout',
      user_phone: o.customer_phone || u?.phone || '',
    };
  });
}

export async function updateOrderStatusByAdmin(orderId: number, status: OrderStatus): Promise<void> {
  const now = new Date().toISOString();
  const redactedNote = '[DIHAPUS OTOMATIS SETELAH JOKI SELESAI]';
  if (isNeonPostgresActive()) {
    const sql = await getPgSql();
    await sql`
      UPDATE orders
      SET order_status = ${status},
          payment_status = CASE WHEN ${status} IN ('processing', 'completed') THEN 'paid' ELSE payment_status END,
          paid_at = CASE WHEN ${status} IN ('processing', 'completed') THEN COALESCE(paid_at, ${now}::timestamptz) ELSE paid_at END,
          completed_at = CASE WHEN ${status} = 'completed' THEN COALESCE(completed_at, ${now}::timestamptz) ELSE completed_at END,
          joki_password_note = CASE WHEN ${status} = 'completed' AND service_type = 'joki' AND joki_password_note IS NOT NULL THEN ${redactedNote} ELSE joki_password_note END
      WHERE id = ${orderId}
    `;
    return;
  }
  const store = readLocalStore();
  const target = store.orders.find((o) => o.id === orderId);
  if (target) {
    target.order_status = status;
    if (status === 'processing' || status === 'completed') {
      target.payment_status = 'paid';
      if (!target.paid_at) target.paid_at = now;
    }
    if (status === 'completed') {
      if (!target.completed_at) target.completed_at = now;
      if (target.service_type === 'joki' && target.joki_password_note) {
        target.joki_password_note = redactedNote;
      }
    }
    writeLocalStore(store);
  }
}

export async function addJokiProgressLog(input: {
  order_id: number;
  updated_by: number;
  current_rank: string;
  stars_gained: number;
  win_rate_note: string;
  note: string;
  mark_completed?: boolean;
}): Promise<void> {
  if (isNeonPostgresActive()) {
    const sql = await getPgSql();
    await sql`
      INSERT INTO joki_progress_logs (order_id, updated_by, current_rank, stars_gained, win_rate_note, note)
      VALUES (${input.order_id}, ${input.updated_by}, ${input.current_rank}, ${input.stars_gained}, ${input.win_rate_note || null}, ${input.note})
    `;
    if (input.mark_completed) {
      await updateOrderStatusByAdmin(input.order_id, 'completed');
    } else {
      await updateOrderStatusByAdmin(input.order_id, 'processing');
    }
    return;
  }

  const store = readLocalStore();
  const nextId = store.joki_progress_logs.reduce((m, l) => Math.max(m, l.id), 0) + 1;
  store.joki_progress_logs.push({
    id: nextId,
    order_id: input.order_id,
    updated_by: input.updated_by,
    current_rank: input.current_rank,
    stars_gained: input.stars_gained,
    win_rate_note: input.win_rate_note || null,
    note: input.note,
    created_at: new Date().toISOString(),
  });
  writeLocalStore(store);
  await updateOrderStatusByAdmin(input.order_id, input.mark_completed ? 'completed' : 'processing');
}

export async function listReviews(): Promise<ReviewItem[]> {
  if (isNeonPostgresActive()) {
    const sql = await getPgSql();
    const rows = await sql`
      SELECT r.*, COALESCE(r.guest_name, u.name, 'Pelanggan DIWS') AS user_name, p.name AS package_name
      FROM reviews r
      LEFT JOIN users u ON u.id = r.user_id
      LEFT JOIN packages p ON p.id = r.package_id
      ORDER BY r.id DESC
    `;
    return rows.map((r) => ({ ...r, rating: Number(r.rating) })) as ReviewItem[];
  }
  const store = readLocalStore();
  return [...store.reviews]
    .reverse()
    .map((r) => ({
      ...r,
      user_name: r.guest_name || (r.user_id ? store.users.find((u) => u.id === r.user_id)?.name : null) || 'Pelanggan DIWS',
      package_name: store.packages.find((p) => p.id === r.package_id)?.name || 'Layanan MLBB',
    }));
}

export async function createReview(input: {
  order_id: number;
  user_id: number | null;
  guest_name?: string | null;
  package_id: number;
  rating: number;
  comment: string;
}): Promise<void> {
  if (isNeonPostgresActive()) {
    const sql = await getPgSql();
    await sql`
      INSERT INTO reviews (order_id, user_id, guest_name, package_id, rating, comment)
      VALUES (${input.order_id}, ${input.user_id}, ${input.guest_name || null}, ${input.package_id}, ${input.rating}, ${input.comment.trim()})
      ON CONFLICT (order_id) DO NOTHING
    `;
    return;
  }
  const store = readLocalStore();
  if (store.reviews.some((r) => r.order_id === input.order_id)) return;
  const nextId = store.reviews.reduce((m, r) => Math.max(m, r.id), 0) + 1;
  store.reviews.push({
    id: nextId,
    order_id: input.order_id,
    user_id: input.user_id,
    guest_name: input.guest_name || null,
    package_id: input.package_id,
    rating: input.rating,
    comment: input.comment.trim(),
    admin_reply: null,
    created_at: new Date().toISOString(),
  });
  writeLocalStore(store);
}

export async function replyToReview(reviewId: number, replyText: string): Promise<void> {
  if (isNeonPostgresActive()) {
    const sql = await getPgSql();
    await sql`UPDATE reviews SET admin_reply = ${replyText.trim()} WHERE id = ${reviewId}`;
    return;
  }
  const store = readLocalStore();
  const rev = store.reviews.find((r) => r.id === reviewId);
  if (rev) {
    rev.admin_reply = replyText.trim();
    writeLocalStore(store);
  }
}

export async function getAdminStats() {
  const [orders, packages, vouchers, reviews] = await Promise.all([
    listOrders(),
    listPackages(false),
    listVouchers(false),
    listReviews(),
  ]);

  const paidOrders = orders.filter((o) => o.payment_status === 'paid');
  const waitingVerificationCount = orders.filter((o) => o.payment_status === 'waiting_verification').length;
  const totalRevenue = paidOrders.reduce((acc, o) => acc + o.total_amount, 0);
  const topupRevenue = paidOrders.filter((o) => o.service_type === 'topup').reduce((a, o) => a + o.total_amount, 0);
  const jokiRevenue = paidOrders.filter((o) => o.service_type === 'joki').reduce((a, o) => a + o.total_amount, 0);
  const activeJokiCount = orders.filter((o) => o.service_type === 'joki' && o.order_status === 'processing').length;

  let memberCount = 2;
  if (isNeonPostgresActive()) {
    const sql = await getPgSql();
    const res = await sql`SELECT COUNT(*)::int AS cnt FROM users WHERE role = 'member'`;
    memberCount = Number(res[0]?.cnt || 0);
  } else {
    memberCount = readLocalStore().users.filter((u) => u.role === 'member').length;
  }

  return {
    totalRevenue,
    topupRevenue,
    jokiRevenue,
    totalOrders: orders.length,
    paidOrdersCount: paidOrders.length,
    waitingVerificationCount,
    activeJokiCount,
    memberCount,
    activePackagesCount: packages.filter((p) => p.is_active).length,
    activeVouchersCount: vouchers.filter((v) => v.is_active).length,
    averageRating:
      reviews.length > 0
        ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
        : '5.0',
  };
}
