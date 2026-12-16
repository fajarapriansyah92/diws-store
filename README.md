# DIWS STORE — Sistem Informasi Top-Up Diamond & Jasa Push Rank Mobile Legends Multi-Role

Aplikasi web multi-role (**Administrator** & **Member/User**) untuk layanan Top-Up Diamond Mobile Legends: Bang Bang (MLBB) dan Jasa Push Rank (Game Boosting) dengan pelacakan progres bintang secara langsung.

## Arsitektur & Teknologi
- **Framework:** Next.js 15.5 (App Router, Server Components & Route Handlers)
- **Styling:** Tailwind CSS v4
- **Autentikasi & Keamanan:** JWT (`jose` HMAC-SHA256 HttpOnly Cookie) + Password Hashing `bcryptjs` + Edge Middleware RBAC (`/admin` & `/member`)
- **Database:** Dual-Mode Persistence:
  1. **Production Cloud (Vercel 24/7 Gratis):** **Neon Serverless PostgreSQL** (`@neondatabase/serverless`) — tabel & data awal otomatis dibuat saat pertama kali berjalan.
  2. **Local Development:** Penyimpanan JSON otomatis (`data/local-db.json`) apabila variabel `DATABASE_URL` belum diisi.

## Akun Bawaan
| Role | Email | Password |
| :--- | :--- | :--- |
| **Administrator** | `admin@diwsstore.id` | `admin123` |
| **Member / Pelanggan** | `fadiwa@diwsstore.id` | `member123` |

## Menjalankan di Komputer Lokal
```bash
cd C:\laragon\www\diws-store
npm install
npm run dev
```
Buka `http://localhost:3000`.

## Cara Deploy Gratis 24/7 ke Vercel + Neon PostgreSQL
1. Buat repository baru di GitHub (misalnya `diws-store`) lalu push folder `C:\laragon\www\diws-store`:
   ```bash
   git init
   git add .
   git commit -m "Initial release DIWS STORE Multi-Role Web"
   git branch -M main
   git remote add origin https://github.com/<username-github>/diws-store.git
   git push -u origin main
   ```
2. Login ke [Vercel](https://vercel.com), klik **Add New... -> Project**, lalu import repository `diws-store`.
3. Untuk database permanen gratis: buka tab **Storage** di project Vercel -> pilih **Neon (Serverless Postgres)** -> klik **Connect** (Vercel otomatis mengisi `DATABASE_URL` dan `POSTGRES_URL`).
4. Tambahkan Environment Variable `JWT_SECRET` (isi string acak minimal 32 karakter), lalu klik **Deploy**.
