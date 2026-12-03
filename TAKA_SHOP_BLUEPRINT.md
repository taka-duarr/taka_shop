# Blueprint Pengembangan Taka Shop (Toko Produk & Akun Digital — Laravel Rust)

Dokumen ini berisi rekomendasi **Frontend**, pemanfaatan arsitektur **Laravel Rust**, daftar **fitur lengkap**, standar **keamanan**, serta **roadmap pengembangan** untuk membangun toko produk digital (langganan aplikasi, voucher, akun premium, dll) menggunakan **Laravel Rust** (framework full-stack Rust berbasis Axum & Tokio yang dirilis Laravel).

---

## 1. Rekomendasi Frontend untuk Laravel Rust

**Laravel Rust** memiliki dukungan **Inertia.js bawaan (native)**, sehingga controller Rust dapat langsung merender komponen frontend modern dengan mengirim *typed structs* sebagai props — tanpa harus membangun REST/GraphQL API terpisah.

Berikut 4 pilihan frontend terbaik untuk dipasangkan dengan Laravel Rust:

### Opsi 1: Inertia.js + React (TypeScript) + Tailwind CSS + shadcn/ui *(Paling Direkomendasikan)*
* **Kenapa cocok:**
  * Didukung langsung oleh adapter Inertia bawaan Laravel Rust (`@inertiajs/react`).
  * Ekosistem komponen UI (seperti **shadcn/ui** dan **TanStack Table**) paling matang — sangat membantu karena di Laravel Rust belum ada admin panel siap pakai seperti Filament (PHP), sehingga Storefront dan Admin Panel bisa dibangun cepat dengan library komponen yang sama.
  * Mendukung SSR (Server-Side Rendering) untuk SEO halaman katalog produk.
* **Cocok jika:** Ingin tampilan toko modern, *trustworthy*, dan membangun Storefront + Admin Dashboard dalam satu codebase monolit yang rapi.



> **Rekomendasi Utama:**
> Pilih **Inertia.js + React (TypeScript) + Tailwind CSS + shadcn/ui**. Anda cukup membuat satu proyek monolit modern berbasis **Laravel Rust**, memakai satu design system untuk Storefront maupun Admin Panel, dengan performa backend secepat Rust.

---

## 2. Memaksimalkan Fitur Bawaan Laravel Rust untuk Toko Digital

Karena **Laravel Rust** dibangun *batteries-included* di atas **Axum & Tokio**, banyak kebutuhan kritis toko produk digital yang langsung bisa diselesaikan secara native tanpa perlu memecahnya menjadi banyak microservice:

```text
[Frontend: Inertia.js + React / Vue / Svelte + Tailwind]
                          │
                          ▼
[Laravel Rust — Full-Stack Monolith (Axum + Tokio)]
  ├── Routing & Typed Validation  ──► Checkout, kupon, & validasi payload webhook yang ketat
  ├── Database Models             ──► Produk, varian, order, & stok digital (atomic row locking)
  ├── Rust Crypto (aes-gcm)       ──► Enkripsi/dekripsi stok akun langsung di backend (Digital Vault)
  ├── Durable Workflows & Queues  ──► Alur reserve stok -> timeout -> delivery -> reminder H-3/H-1
  ├── Broadcasting (Real-Time)    ──► Update status QRIS "PAID" di halaman checkout tanpa refresh!
  └── Mail + HTTP Client          ──► Kirim invoice & akun via Email + WhatsApp API & Payment Gateway
```

### Keunggulan Utama untuk Kasus Taka Shop:
1. **Real-Time Payment Update (Broadcasting):** Saat pembeli scan QRIS dan webhook pembayaran masuk, Laravel Rust langsung mem-broadcast event ke halaman invoice sehingga status langsung berubah menjadi **Lunas** dan detail akun langsung muncul tanpa perlu reload halaman.
2. **Alur Order Tahan Banting (Durable Workflows & Queues):** Sangat cocok untuk orkestrasi transaksi digital:
   - Lock stok saat invoice dibuat -> jika 15 menit belum dibayar, otomatis rilis stok kembali ke `available`.
   - Jika pembayaran masuk -> dekripsi stok -> kirim ke WhatsApp & Email -> jadwalkan pengingat otomatis H-3 dan H-1 sebelum masa aktif habis.
3. **Anti Double-Sell & Aman di Traffic Tinggi:** Berkat performa tinggi Axum/Tokio dan *type safety* Rust, sistem tetap stabil saat *flash sale* dan aman dari *race condition* stok akun.
4. **Catatan Status Beta:** Karena Laravel Rust masih tergolong baru (beta), SDK resmi payment gateway Indonesia (Midtrans, Xendit, Tripay, Duitku) untuk Rust mungkin belum tersedia. Solusinya sangat mudah: panggil REST API payment gateway tersebut langsung menggunakan HTTP client Rust (seperti `reqwest`) dengan struct request/response yang *strongly typed*.

---

## 3. Daftar Fitur Lengkap

### A. Storefront (Sisi Pembeli)
- [ ] **Katalog & Pencarian Cepat:** Filter berdasarkan kategori (*Streaming, AI & Produktivitas, Cloud, Desain, Gaming*) dan tipe produk (*Private, Sharing, Family Invite, Voucher*).
- [ ] **Halaman Detail Produk:**
  - Pilihan varian durasi (1 Bulan, 3 Bulan, 6 Bulan, 1 Tahun).
  - Indikator stok real-time (*Tersedia / Habis / Pre-Order*).
  - Badge keterangan (*Auto-Delivery 24/7*, *Bergaransi*, *Proses Cepat*).
  - Deskripsi, syarat & ketentuan, serta panduan aktivasi.
- [ ] **Keranjang Belanja & Kode Promo:** Mendukung diskon persentase, potongan nominal, minimum belanja, dan batas kuota kupon.
- [ ] **Pembayaran Otomatis + Live Status:** Integrasi QRIS, E-Wallet (GoPay, OVO, DANA, ShopeePay), dan Virtual Account dengan update status pembayaran secara real-time via **Broadcasting**.
- [ ] **Pengiriman Instan (Auto-Delivery):** Begitu lunas, detail akun/voucher langsung tampil di halaman invoice dan terkirim otomatis ke WhatsApp & Email.
- [ ] **Lacak Pesanan (Cek Invoice):** Cek status pesanan dan buka ulang detail akun dengan Nomor Invoice + Email/WA.
- [ ] **Dashboard Member:**
  - Riwayat transaksi & unduh invoice.
  - Brankas pesanan (tombol *Show/Hide Password* dan *1-Click Copy*).
  - Countdown masa aktif langganan & tombol **Perpanjang**.
  - Tombol **Klaim Garansi** langsung dari riwayat order.

### B. Fitur Khusus Toko Produk Digital
- [ ] **Digital Stock Vault (Manajemen Stok Akun):**
  - Mendukung input satuan maupun **Bulk Import** (misal format `email|password|pin|catatan`).
  - Status stok per item: `available`, `reserved`, `sold`, `replaced`, `expired`.
  - Mendukung produk **Auto-Delivery** (stok otomatis dikirim) dan **Manual Process** (misal produk *Family Invite* yang butuh alamat email pembeli).
- [ ] **Atomic Stock Reservation:** Saat invoice dibuat, stok di-lock sementara (misal 15 menit) menggunakan transaksi database (`SELECT ... FOR UPDATE`) agar tidak dibeli dua orang bersamaan. Jika kadaluarsa, **Durable Workflow / Queue** otomatis mengembalikan status ke `available`.
- [ ] **Sistem Klaim Garansi (Warranty Ticket):**
  - Pembeli memilih order terkait, jenis kendala (misal: *password salah*, *limit layar*, *kembali ke free*), dan upload bukti screenshot.
  - Admin klik **Approve & Replace** -> sistem otomatis mengambil stok pengganti dan mengirimkannya ke pembeli (atau refund ke saldo akun).
- [ ] **Auto-Reminder Masa Aktif:** Pengingat otomatis H-3 dan H-1 sebelum langganan berakhir via WhatsApp/Email untuk mendorong *repeat order*.
- [ ] **Sistem Saldo & Tier Reseller *(Fase 2)*:**
  - Top-up saldo untuk checkout 1 klik tanpa biaya admin payment gateway berulang.
  - Level harga berbeda (Member, Reseller, VIP/Agen) + API akses khusus reseller.

### C. Admin Panel (Dibangun di Inertia + UI Kit)
- [ ] **Dashboard Analitik:** Omzet harian/bulanan, profit bersih, produk terlaris, peringatan stok menipis, dan rasio klaim garansi per batch/supplier.
- [ ] **Manajemen Produk, Kategori, dan Varian.**
- [ ] **Manajemen Stok Terenkripsi:** Tambah/edit/import stok dengan audit log (mencatat siapa yang mengakses atau melihat kredensial stok).
- [ ] **Manajemen Order:** Pantau transaksi, tombol *Kirim Ulang Akun*, *Manual Confirm*, dan *Refund*.
- [ ] **Manajemen Tiket Garansi & Support.**
- [ ] **Manajemen Promo & Flash Sale:** Jadwal diskon otomatis, banner promo, dan kupon.
- [ ] **Pengaturan Sistem:** Konfigurasi payment gateway, WhatsApp gateway, template pesan, dan mode maintenance.

---

## 4. Keamanan & Best Practices (Wajib Diperhatikan)

1. **Enkripsi Kredensial (*Encryption at Rest*):** Jangan simpan password akun/kode voucher dalam *plaintext* di database. Gunakan enkripsi terautentikasi (**AES-256-GCM** atau **XChaCha20-Poly1305**) di backend Rust, dengan *encryption key* disimpan di environment/secret manager yang aman.
2. **Verifikasi Signature & Idempotency Webhook:** Wajib validasi *signature* webhook dari payment gateway dan proses secara idempoten (pakai `UNIQUE` constraint / transaksi atomik) agar webhook yang terkirim 2 kali tidak mengirimkan 2 akun untuk 1 pesanan.
3. **Rate Limiting & Anti-Bruteforce:** Batasi request pada halaman cek invoice, login, dan klaim kupon.
4. **Audit Log:** Catat setiap akses baca/tulis pada stok akun sensitif (admin ID, timestamp, IP address) untuk mencegah kebocoran internal.
5. **Kepatuhan Payment Gateway:** Pastikan katalog produk, deskripsi, dan syarat layanan sesuai dengan aturan penyedia payment gateway agar akun merchant tidak terkena suspend.

---

## 5. Gambaran Skema Database Inti

| Tabel | Fungsi Utama |
| :--- | :--- |
| `users` | Data customer, reseller, admin, role, dan saldo (`balance`). |
| `products` & `product_variants` | Informasi produk, tipe delivery (`auto`/`manual`), harga, durasi, dan masa garansi. |
| `digital_stocks` | Stok akun/voucher terenkripsi (`encrypted_payload`, `nonce`), `status`, `reserved_until`, `batch_code`. |
| `orders` & `order_items` | Data invoice, status pembayaran, metode bayar, info kontak guest, dan relasi ke `digital_stocks`. |
| `warranty_claims` | Data tiket komplain, bukti screenshot, status penanganan, dan ID stok pengganti. |
| `coupons` | Kode promo, tipe diskon, kuota, dan masa berlaku. |
| `audit_logs` | Log aktivitas sensitif (akses stok, perubahan order manual, penggantian akun). |

---

## 6. Roadmap Pengembangan Bertahap

### Fase 1: MVP (Target Rilis Pertama)
* Setup proyek **Laravel Rust** + **Inertia.js (React + TypeScript + Tailwind + shadcn/ui)** + PostgreSQL.
* Fitur katalog produk, autentikasi member, keranjang & checkout, dan integrasi payment gateway (QRIS).
* **Digital Vault** (enkripsi AES-256-GCM + atomic lock stok) & auto-delivery ke halaman invoice (real-time via **Broadcasting**) + **Mail**.
* Admin panel dasar di Inertia (CRUD produk, bulk import stok, kelola order).

### Fase 2: Otomasi & Retensi
* Integrasi WhatsApp Gateway via **Queue / Durable Workflow** (kirim akun & reminder H-3/H-1 expired).
* Dashboard Member & Sistem Klaim Garansi terstruktur.
* Kode promo / kupon & flash sale.

### Fase 3: Skala Bisnis
* Sistem Deposit Saldo & Tier Harga Reseller.
* REST API untuk reseller (dengan API key & rate limiting).
* Analitik mendalam (rasio komplain per batch/supplier & laporan profit otomatis).
