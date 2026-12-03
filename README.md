# Taka Shop

**Taka Shop** adalah platform toko software, akun digital, dan langganan premium (AI & produktivitas, streaming, desain, cloud) dengan sistem pengiriman otomatis 24/7 dan **Brankas Kredensial terenkripsi AES-256-GCM**.

Dibangun menggunakan **Laravel for Rust**, **PostgreSQL**, dan **Inertia.js v3 + React 19 + TypeScript + Tailwind CSS v4** dengan desain editorial monokrom.

---

## Tech Stack

| Lapisan | Teknologi |
| --- | --- |
| **Backend** | [Laravel for Rust](https://laravel.com/rust) (`laravel-rust` v0.1 — Axum, Tokio, SQLx) |
| **Database** | PostgreSQL (`database-postgres`, session/cache/queue berbasis DB) |
| **Enkripsi Brankas** | `laravel::crypt::Encrypted<T>` (`AES-256-GCM`) |
| **Frontend** | Inertia.js v3, React 19, TypeScript, Tailwind CSS v4, Vite Plus (`vp`), Lucide Icons |
| **Tipografi & Motion** | Playfair Display, Satoshi, Lenis Smooth Scroll |

---

## Fitur Utama

### Storefront & Member
- **Katalog Produk Interaktif:** Tampilan Grid / List dengan filter kategori, pencarian, pilih varian langsung dari kartu produk, dan tombol **Beli** / **Detail**.
- **Member-Only Checkout & Keranjang:** Member wajib login/register untuk berbelanja, mendukung kode kupon diskon (persen & nominal) serta pembayaran via Saldo Akun atau simulasi QRIS/Transfer.
- **Reservasi Stok Atomik:** Saat checkout, stok digital dikunci secara atomik (`FOR UPDATE SKIP LOCKED`) selama 15 menit agar tidak terjadi double-sell.
- **Brankas Kredensial Terenkripsi:** Setelah pembayaran lunas, email/password/PIN akun di-decrypt hanya untuk pemilik pesanan di halaman `/orders/{invoice}` dan `/dashboard`.
- **Lacak Pesanan & Klaim Garansi:** Pelanggan dapat melacak status invoice di `/track` dan mengajukan klaim garansi selama masa garansi aktif.

### Panel Admin (`/admin`)
- **Login Admin Langsung ke Panel:** Akun dengan role `admin` otomatis diarahkan ke `/admin` saat login.
- **Sidebar Navigasi Klasik:** Dashboard ringkasan omzet/stok, Produk, Stok Digital, Pesanan, Garansi, dan Kupon.
- **CRUD Produk & Varian Lengkap:**
  - Daftar produk (`/admin/products`) dengan pencarian, filter kategori, dan safe delete (otomatis archive jika produk sudah pernah masuk riwayat transaksi).
  - Halaman khusus tambah produk (`/admin/products/create`) dengan auto-generate slug.
  - Halaman khusus edit produk & kelola varian inline (`/admin/products/{id}/edit`).
- **Bulk Import Stok Digital (`/admin/stocks`):** Input banyak kredensial sekaligus per varian yang langsung dienkripsi AES-256-GCM di database.
- **Konfirmasi Order & Auto-Replace Garansi:** Admin dapat mengonfirmasi order manual/pending serta menyetujui klaim garansi dengan penggantian stok otomatis.

---

## Prasyarat

- **Rust** `>= 1.99` (pada Windows dengan target `x86_64-pc-windows-gnu`, gunakan toolchain MinGW-w64 64-bit / WinLibs)
- **Node.js** `>= 22.18` (atau `>= 24.11`)
- **PostgreSQL** (mis. bawaan Laragon di `127.0.0.1:5432`)

---

## Instalasi & Menjalankan Lokal

### 1. Siapkan Database PostgreSQL
Pastikan layanan PostgreSQL aktif, lalu buat database `taka_shop`:
```sql
CREATE DATABASE taka_shop;
```

### 2. Konfigurasi `.env`
Salin `.env.example` menjadi `.env` (jika belum ada) dan sesuaikan koneksi PostgreSQL:
```env
APP_NAME="Taka Shop"
APP_CIPHER=AES-256-GCM
DB_CONNECTION=postgres
DATABASE_URL=postgres://postgres@127.0.0.1/taka_shop
```
Jika `APP_KEY` masih kosong, generate key aplikasi dengan:
```powershell
.\dev.ps1 key:generate
```

### 3. Install Dependency Frontend & Migrasi + Seeder
```powershell
npm install
.\dev.ps1 migrate:fresh --seed
```

### 4. Jalankan Server Development
Di Windows (PowerShell), gunakan launcher [dev.ps1](dev.ps1) yang otomatis menyiapkan PATH Cargo & WinLibs 64-bit lalu menjalankan **Rust Server + Queue Worker + Vite**:
```powershell
.\dev.ps1
```
Aplikasi dapat diakses di: **http://127.0.0.1:8000**

> Anda juga dapat meneruskan perintah CLI Laravel Rust langsung lewat `dev.ps1`, misalnya:
> ```powershell
> .\dev.ps1 route:list
> .\dev.ps1 migrate
> .\dev.ps1 db:seed
> ```

---

## Akun Demo & Kode Promo (Hasil Seeder)

| Role | Email | Password | Keterangan |
| --- | --- | --- | --- |
| **Admin** | `admin@takashop.id` | `password` | Otomatis masuk ke `/admin` |
| **Member** | `budi@takashop.id` | `password` | Saldo awal `Rp 250.000`, masuk ke `/dashboard` |

**Kode Kupon Demo:**
- `TAKABARU` — Diskon **15%** (minimal order `Rp 20.000`)
- `KUMO10K` — Potongan **Rp 10.000** (minimal order `Rp 30.000`)

---

## Mengakses Database Lokal (Laragon)

- **HeidiSQL:** Buka Laragon → klik **Database** → buat session baru (`PostgreSQL (TCP/IP)`, Host `127.0.0.1`, Port `5432`, User `postgres`, Password kosong, Database `taka_shop`).
- **Adminer:** Buka `http://localhost/adminer` → System `PostgreSQL`, Server `127.0.0.1`, User `postgres`, Database `taka_shop`.
- **CLI (`psql`):**
  ```powershell
  psql -U postgres -h 127.0.0.1 -d taka_shop
  ```

---

## Struktur Proyek

```text
taka_shop/
├── database/
│   ├── migrations/              # Skema PostgreSQL (users, products, variants, stocks, orders, dll.)
│   └── seeders/mod.rs           # Seeder akun demo, kupon, produk & stok terenkripsi
├── public/images/plates/        # Ilustrasi SVG editorial monokrom untuk katalog
├── resources/
│   ├── css/app.css              # Tailwind v4 theme & utility styling
│   ├── views/app.html           # Shell HTML + CDN font (Playfair Display & Satoshi)
│   └── js/
│       ├── components/          # Komponen UI & animasi scroll (EditorialMotion)
│       ├── layouts/             # StoreLayout (navbar + modal menu) & AdminLayout (sidebar)
│       ├── lib/                 # Helper format mata uang, tanggal & mapping ilustrasi
│       └── pages/               # Halaman Inertia (Storefront, Auth, Cart, Orders, Dashboard, Admin)
├── src/
│   ├── actions/                 # Logika transaksi atomik (orders.rs, stocks.rs)
│   ├── http/handlers/           # Resource handlers (storefront, auth, cart, checkout, admin, dll.)
│   ├── http/middleware/         # Shared Inertia props
│   ├── models/                  # Model, relasi, policy & factory
│   └── routes/web.rs            # Definisi route web & admin
├── tests/shop.rs                # HTTP feature tests (storefront, checkout, vault, admin CRUD)
└── dev.ps1                      # Launcher development Windows (Cargo + WinLibs + Vite)
```

---

## Perintah Penting (Testing, Lint & Build)

```powershell
# Jalankan seluruh feature test Rust
cargo test

# Lint & format Rust
cargo clippy --all-targets
cargo fmt

# Typecheck & lint frontend
npm run types:check
npm run check
npm run check:fix

# Build aset frontend production
npm run build
```

> **Catatan Testing:** Saat `cargo test` dijalankan, `#[laravel::test]` otomatis membuat database sementara (`taka_shop_1`, `taka_shop_2`, dst.) untuk menjalankan setiap test secara paralel tanpa menyentuh data asli di database `taka_shop`.

---

## Referensi Tambahan

- Arsitektur & rancangan fitur lengkap tersedia di [TAKA_SHOP_BLUEPRINT.md](TAKA_SHOP_BLUEPRINT.md).
