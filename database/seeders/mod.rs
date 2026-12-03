use laravel::db::seeder;
use laravel::model::create;

use crate::models::{
    AccountType, Coupon, DeliveryType, DigitalCredentials, DigitalStock, DiscountType, Product,
    ProductCategory, ProductVariant, StockStatus, User, UserRole,
};

#[seeder(default, without_events)]
pub async fn database() -> laravel::Result<()> {
    let admin = User::first_or_create(
        User::email.eq("admin@takashop.id"),
        create!(User {
            name: "Admin Taka",
            whatsapp: Some("081122334455".to_string()),
            role: UserRole::Admin,
            balance: 500_000_i64,
            email_verified_at: laravel::now(),
            password: "password",
            ..
        }),
    )
    .await?;
    let _ = admin;

    let customer = User::first_or_create(
        User::email.eq("budi@takashop.id"),
        create!(User {
            name: "Budi Santoso",
            whatsapp: Some("081298765432".to_string()),
            role: UserRole::Customer,
            balance: 250_000_i64,
            email_verified_at: laravel::now(),
            password: "password",
            ..
        }),
    )
    .await?;
    let _ = customer;

    seed_coupons().await?;
    seed_catalog().await?;

    Ok(())
}

async fn seed_coupons() -> laravel::Result<()> {
    Coupon::first_or_create(
        Coupon::code.eq("TAKABARU"),
        create!(Coupon {
            discount_type: DiscountType::Percent,
            discount_value: 15_i64,
            min_order_idr: 20_000_i64,
            max_uses: Some(500),
            used_count: 12,
            is_active: true,
            ..
        }),
    )
    .await?;

    Coupon::first_or_create(
        Coupon::code.eq("KUMO10K"),
        create!(Coupon {
            discount_type: DiscountType::Fixed,
            discount_value: 10_000_i64,
            min_order_idr: 30_000_i64,
            max_uses: Some(200),
            used_count: 4,
            is_active: true,
            ..
        }),
    )
    .await?;

    Ok(())
}

async fn seed_catalog() -> laravel::Result<()> {
    if Product::query().exists().await? {
        return Ok(());
    }

    let google_pro = create!(Product {
        slug: "google-one-ai-pro",
        name: "Google One AI Pro",
        category: ProductCategory::AiProductivity,
        delivery_type: DeliveryType::Auto,
        account_type: AccountType::Private,
        tagline: "2 TB Cloud Storage + Gemini Advanced untuk riset & kerja harian",
        description: "Akses penuh Google One AI Pro dengan Gemini Advanced, integrasi AI di Gmail & Docs, serta ruang penyimpanan cloud 2 TB privat.",
        terms: "Garansi penuh selama masa aktif. Hindari mengganti recovery email atau berbagi akses di luar ketentuan.",
        activation_guide: "1. Buka Brankas Pesanan setelah lunas.\n2. Login ke accounts.google.com menggunakan email & sandi terenkripsi.\n3. Aktifkan Gemini Advanced di gemini.google.com.",
        badge: Some("Terlaris".to_string()),
        accent_color: "#C85A32",
        is_featured: true,
        is_active: true,
    })
    .await?;

    let g1 = create!(ProductVariant {
        product: &google_pro,
        name: "1 Bulan — Private",
        duration_days: 30,
        warranty_days: 30,
        price_idr: 45_000_i64,
        original_price_idr: Some(65_000_i64),
        is_active: true,
    })
    .await?;
    let g3 = create!(ProductVariant {
        product: &google_pro,
        name: "3 Bulan — Private",
        duration_days: 90,
        warranty_days: 90,
        price_idr: 125_000_i64,
        original_price_idr: Some(180_000_i64),
        is_active: true,
    })
    .await?;
    let g12 = create!(ProductVariant {
        product: &google_pro,
        name: "1 Tahun — Private",
        duration_days: 365,
        warranty_days: 365,
        price_idr: 440_000_i64,
        original_price_idr: Some(620_000_i64),
        is_active: true,
    })
    .await?;

    seed_stocks(g1.id, "GPRO-DEC-A", "gpro1m", 6).await?;
    seed_stocks(g3.id, "GPRO-DEC-B", "gpro3m", 4).await?;
    seed_stocks(g12.id, "GPRO-DEC-C", "gpro1y", 3).await?;

    let yt_music = create!(Product {
        slug: "youtube-premium-music",
        name: "YouTube Premium + Music",
        category: ProductCategory::Streaming,
        delivery_type: DeliveryType::Auto,
        account_type: AccountType::FamilyInvite,
        tagline: "Streaming bebas iklan, putar latar belakang, dan YouTube Music lossless",
        description: "Nikmati YouTube tanpa iklan di semua perangkat plus akses penuh YouTube Music Premium untuk playlist harianmu.",
        terms: "Akun siap pakai atau link undangan Family. Garansi ganti akun baru jika terjadi downgrade sebelum masa aktif berakhir.",
        activation_guide: "1. Salin detail akun atau link undangan dari Brankas Pesanan.\n2. Masuk ke aplikasi YouTube & YouTube Music.\n3. Nikmati streaming bebas iklan seketika.",
        badge: Some("Auto 24/7".to_string()),
        accent_color: "#B84233",
        is_featured: true,
        is_active: true,
    })
    .await?;

    let yt1 = create!(ProductVariant {
        product: &yt_music,
        name: "1 Bulan — Instant",
        duration_days: 30,
        warranty_days: 30,
        price_idr: 18_000_i64,
        original_price_idr: Some(29_000_i64),
        is_active: true,
    })
    .await?;
    let yt3 = create!(ProductVariant {
        product: &yt_music,
        name: "3 Bulan — Instant",
        duration_days: 90,
        warranty_days: 90,
        price_idr: 49_000_i64,
        original_price_idr: Some(79_000_i64),
        is_active: true,
    })
    .await?;

    seed_stocks(yt1.id, "YTM-DEC-A", "ytmusic1m", 8).await?;
    seed_stocks(yt3.id, "YTM-DEC-B", "ytmusic3m", 5).await?;

    let chatgpt = create!(Product {
        slug: "chatgpt-plus-pro",
        name: "ChatGPT Plus",
        category: ProductCategory::AiProductivity,
        delivery_type: DeliveryType::Auto,
        account_type: AccountType::Sharing,
        tagline: "Akses model flagship, deep research, analisis file & generasi gambar",
        description: "Tingkatkan produktivitas coding, penulisan, dan riset dengan akses ChatGPT Plus stabil dengan kuota lega.",
        terms: "Dilarang mengubah password pada paket sharing. Tersedia paket Private untuk kontrol penuh.",
        activation_guide: "1. Login ke chatgpt.com dengan email dan sandi dari Brankas Pesanan.\n2. Gunakan browser utama untuk sesi stabil.",
        badge: Some("Favorit Dev".to_string()),
        accent_color: "#2E6F5E",
        is_featured: true,
        is_active: true,
    })
    .await?;

    let cg_share = create!(ProductVariant {
        product: &chatgpt,
        name: "1 Bulan — Sharing Stabil",
        duration_days: 30,
        warranty_days: 30,
        price_idr: 55_000_i64,
        original_price_idr: Some(85_000_i64),
        is_active: true,
    })
    .await?;
    let cg_priv = create!(ProductVariant {
        product: &chatgpt,
        name: "1 Bulan — Private Full",
        duration_days: 30,
        warranty_days: 30,
        price_idr: 285_000_i64,
        original_price_idr: Some(330_000_i64),
        is_active: true,
    })
    .await?;

    seed_stocks(cg_share.id, "CGPT-DEC-S", "cgptshare", 7).await?;
    seed_stocks(cg_priv.id, "CGPT-DEC-P", "cgptpriv", 3).await?;

    let spotify = create!(Product {
        slug: "spotify-premium-individual",
        name: "Spotify Premium",
        category: ProductCategory::Streaming,
        delivery_type: DeliveryType::Auto,
        account_type: AccountType::Private,
        tagline: "Audio kualitas tinggi, download offline, tanpa iklan selingan",
        description: "Akun Spotify Premium Individual siap pakai dengan kualitas audio tertinggi dan dukungan unduh lagu offline.",
        terms: "Full garansi 30 hari. Dapat diperpanjang setiap bulan.",
        activation_guide: "1. Buka aplikasi Spotify.\n2. Login dengan email & password dari Brankas Pesanan.\n3. Unduh playlist favoritmu.",
        badge: Some("Bergaransi".to_string()),
        accent_color: "#2D7A4F",
        is_featured: true,
        is_active: true,
    })
    .await?;

    let sp1 = create!(ProductVariant {
        product: &spotify,
        name: "1 Bulan — Individual",
        duration_days: 30,
        warranty_days: 30,
        price_idr: 24_000_i64,
        original_price_idr: Some(35_000_i64),
        is_active: true,
    })
    .await?;
    seed_stocks(sp1.id, "SPOT-DEC-A", "spotify1m", 6).await?;

    let canva = create!(Product {
        slug: "canva-pro-teams",
        name: "Canva Pro Teams",
        category: ProductCategory::Design,
        delivery_type: DeliveryType::Manual,
        account_type: AccountType::FamilyInvite,
        tagline: "Buka semua aset premium, Magic Resize, & Background Remover di akunmu sendiri",
        description: "Upgrade langsung akun Canva pribadimu ke Canva Pro melalui undangan tim resmi. Semua desainmu tetap aman dan privat.",
        terms: "Cantumkan email Canva kamu pada kolom catatan saat checkout. Proses 5–15 menit di jam operasional.",
        activation_guide: "1. Tulis email Canva aktif di kolom catatan checkout.\n2. Terima email undangan tim dari Canva.\n3. Klik Gabung Tim dan fitur Pro langsung aktif.",
        badge: Some("Invite Email".to_string()),
        accent_color: "#B46A28",
        is_featured: false,
        is_active: true,
    })
    .await?;

    create!(ProductVariant {
        product: &canva,
        name: "1 Bulan — Invite Email Sendiri",
        duration_days: 30,
        warranty_days: 30,
        price_idr: 12_000_i64,
        original_price_idr: Some(25_000_i64),
        is_active: true,
    })
    .await?;
    create!(ProductVariant {
        product: &canva,
        name: "1 Tahun — Invite Email Sendiri",
        duration_days: 365,
        warranty_days: 365,
        price_idr: 55_000_i64,
        original_price_idr: Some(120_000_i64),
        is_active: true,
    })
    .await?;

    let netflix = create!(Product {
        slug: "netflix-uhd-4k",
        name: "Netflix 4K UHD",
        category: ProductCategory::Streaming,
        delivery_type: DeliveryType::Auto,
        account_type: AccountType::Private,
        tagline: "1 Profil Privat dengan PIN sendiri, resolusi 4K HDR & Dolby Atmos",
        description: "Nonton film dan serial terbaru dengan kualitas Ultra HD 4K di profil pribadi ber-PIN yang tidak tercampur pengguna lain.",
        terms: "Gunakan hanya di profil dan PIN yang diberikan. Maksimal 1 perangkat aktif secara bersamaan.",
        activation_guide: "1. Login ke Netflix dengan email & password dari Brankas Pesanan.\n2. Pilih profil sesuai catatan dan masukkan 4 digit PIN.",
        badge: Some("4K + PIN".to_string()),
        accent_color: "#9E3629",
        is_featured: false,
        is_active: true,
    })
    .await?;

    let nf1 = create!(ProductVariant {
        product: &netflix,
        name: "1 Bulan — 1P1U Privat PIN",
        duration_days: 30,
        warranty_days: 30,
        price_idr: 38_000_i64,
        original_price_idr: Some(54_000_i64),
        is_active: true,
    })
    .await?;
    seed_stocks(nf1.id, "NFLX-DEC-A", "netflix1m", 5).await?;

    Ok(())
}

async fn seed_stocks(
    variant_id: i64,
    batch_code: &str,
    prefix: &str,
    count: usize,
) -> laravel::Result<()> {
    for i in 1..=count {
        create!(DigitalStock {
            product_variant_id: variant_id,
            batch_code: batch_code.to_string(),
            credentials: (DigitalCredentials {
                login_email: format!("{prefix}.{i:02}@vault.takashop.id"),
                login_password: format!("Taka#{batch_code}!{i:02}9"),
                pin: Some(format!("{:04}", 2400 + i * 37)),
                note: Some("Siap digunakan. Simpan kredensial dengan aman.".to_string()),
            }),
            status: StockStatus::Available,
        })
        .await?;
    }

    Ok(())
}
