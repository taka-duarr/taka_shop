import { Link, router, usePage } from '@inertiajs/react';
import { LayoutGrid, List, Search, ShoppingBag } from 'lucide-react';
import { useState } from 'react';
import {
    Accent,
    CtaButton,
    Eyebrow,
    FaqAccordionItem,
    LineReveal,
    ParallaxPlate,
    Reveal,
    WordReveal,
} from '../../components/EditorialMotion';
import { StoreLayout } from '../../layouts/StoreLayout';
import {
    ACCOUNT_TYPE_LABELS,
    CATEGORY_LABELS,
    cn,
    EDITORIAL_PLATES,
    formatIdr,
    getProductPlate,
} from '../../lib/format';
import type { AccountType, ProductCard, ProductCategory, SharedPageProps } from '../../types';

interface IndexProps {
    products: ProductCard[];
    filters: {
        search?: string | null;
        category?: ProductCategory | null;
        account_type?: AccountType | null;
    };
    stats: {
        total_products: number;
        ready_stocks: number;
    };
}

const CATEGORIES: Array<{ value: ProductCategory | ''; label: string }> = [
    { value: '', label: 'Semua' },
    { value: 'ai_productivity', label: 'AI & Produktivitas' },
    { value: 'streaming', label: 'Streaming & Musik' },
    { value: 'design', label: 'Desain' },
    { value: 'cloud', label: 'Cloud' },
    { value: 'gaming', label: 'Gaming' },
];

const STEPS = [
    {
        index: '01',
        title: 'Pilih Paket',
        body: 'Pilih layanan dan durasi langsung dari kartu katalog.',
    },
    {
        index: '02',
        title: 'Kunci Stok 15 Menit',
        body: 'Slot akun otomatis dikunci di database agar tidak bentrok.',
    },
    {
        index: '03',
        title: 'Bayar QRIS / Saldo',
        body: 'Status lunas terdeteksi otomatis tanpa perlu chat admin.',
    },
    {
        index: '04',
        title: 'Buka Brankas Vault',
        body: 'Salin email, password, & PIN terenkripsi AES-256-GCM.',
    },
];

const TESTIMONIALS = [
    {
        quote: 'Checkout Google One AI Pro jam dua pagi, bayar QRIS, akun langsung muncul di brankas dalam hitungan detik.',
        author: 'Raka Pratama',
        role: 'Software Engineer, Bandung',
    },
    {
        quote: 'Katalognya gampang dicari, kredensial rapi di dashboard, dan perpanjang YouTube Music tinggal dua klik.',
        author: 'Nadia Kusuma',
        role: 'Product Designer, Jakarta',
    },
    {
        quote: 'Pernah kena limit layar sekali, klik Klaim Garansi dari riwayat order dan akun pengganti masuk di hari yang sama.',
        author: 'Dimas Wibowo',
        role: 'Freelance Videographer, Surabaya',
    },
];

const FAQS = [
    {
        id: 'auth',
        q: 'Bagaimana keamanan data akun yang saya beli?',
        a: 'Setiap stok akun disimpan terenkripsi AES-256-GCM di server Laravel Rust dan hanya didekripsi privat di halaman Brankas Member milik pemesan.',
    },
    {
        id: 'speed',
        q: 'Seberapa cepat akun diterima setelah bayar QRIS?',
        a: 'Untuk produk Auto-Delivery, akun langsung terbuka di halaman invoice & Brankas Member begitu pembayaran terkonfirmasi — aktif 24 jam penuh.',
    },
    {
        id: 'warranty',
        q: 'Bagaimana cara mengajukan klaim garansi?',
        a: 'Masuk ke Brankas Member, pilih item yang terkendala, lalu klik Klaim Garansi. Setelah diverifikasi admin, stok pengganti otomatis dikirim ke brankasmu.',
    },
    {
        id: 'invite',
        q: 'Bagaimana proses produk Family / Invite seperti Canva Pro?',
        a: 'Tulis alamat email pribadimu di kolom catatan saat checkout. Undangan resmi dikirim langsung ke emailmu dalam 5–15 menit tanpa perlu password pribadimu.',
    },
];

function QuickCatalogCard({
    product,
    index,
    isAuthenticated,
}: {
    product: ProductCard;
    index: number;
    isAuthenticated: boolean;
}) {
    const [selectedVariantId, setSelectedVariantId] = useState<number>(product.variants[0]?.id ?? 0);
    const [submitting, setSubmitting] = useState(false);

    const activeVariant = product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
    const plate = getProductPlate(product.slug, index);
    const isManual = product.delivery_type === 'manual';
    const isSoldOut = !isManual && (activeVariant?.available_stock ?? 0) === 0;

    const handleQuickBuy = () => {
        if (!activeVariant || isSoldOut) return;
        if (!isAuthenticated) {
            router.visit('/login');
            return;
        }
        setSubmitting(true);
        router.post(
            '/cart/items',
            { variant_id: activeVariant.id, quantity: 1 },
            { onFinish: () => setSubmitting(false) },
        );
    };

    return (
        <Reveal delay={(index % 3) * 70} className="h-full">
            <article className="hover-card-lift flex h-full flex-col justify-between border border-dashed border-[#191917]/20 bg-white transition-colors hover:border-[#191917]/55">
                <div>
                    {/* Compact 16/10 editorial software preview */}
                    <Link
                        href={`/products/${product.slug}`}
                        prefetch
                        className="hover-photo-scale relative block aspect-[16/10] w-full overflow-hidden bg-[#f3f3f3]"
                    >
                        <img src={plate.src} alt={product.name} loading="lazy" className="h-full w-full object-cover" />
                        <div className="absolute left-3 top-3 flex items-center gap-1.5">
                            <span className="bg-[#191917] px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-white">
                                {isManual ? 'Invite 5–15 mnt' : 'Auto 24/7'}
                            </span>
                            {product.badge && (
                                <span className="border border-[#191917]/20 bg-white/95 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-[#191917]">
                                    {product.badge}
                                </span>
                            )}
                        </div>
                    </Link>

                    <div className="p-5">
                        <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.16em] text-[#191917]/45">
                            <span>{CATEGORY_LABELS[product.category]}</span>
                            <span className="tabular-nums">
                                {isManual
                                    ? 'Tersedia'
                                    : (activeVariant?.available_stock ?? 0) > 0
                                      ? `Stok ${activeVariant?.available_stock}`
                                      : 'Habis'}
                            </span>
                        </div>

                        <Link href={`/products/${product.slug}`} prefetch className="group block">
                            <h3 className="mt-2 font-serif text-2xl leading-snug text-[#191917] group-hover:italic">
                                {product.name}
                            </h3>
                        </Link>
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#191917]/60">{product.tagline}</p>

                        {/* Quick inline variant selector */}
                        {product.variants.length > 0 && (
                            <div className="mt-4 flex flex-wrap gap-1.5">
                                {product.variants.map((variant) => {
                                    const active = variant.id === activeVariant?.id;
                                    const shortLabel = variant.name.split('—')[0].trim();
                                    return (
                                        <button
                                            key={variant.id}
                                            type="button"
                                            onClick={() => setSelectedVariantId(variant.id)}
                                            className={cn(
                                                'border px-2.5 py-1 text-[11px] transition-colors',
                                                active
                                                    ? 'border-[#191917] bg-[#191917] font-medium text-white'
                                                    : 'border-dashed border-[#191917]/25 bg-white text-[#191917]/70 hover:border-[#191917]',
                                            )}
                                        >
                                            {shortLabel}
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>

                {/* Price + Direct Actions */}
                <div className="rule-dashed mx-5 flex items-center justify-between gap-3 py-4">
                    <div>
                        <div className="flex items-baseline gap-2">
                            <span className="font-serif text-2xl tabular-nums text-[#191917]">
                                {formatIdr(activeVariant?.price_idr ?? product.starting_price_idr)}
                            </span>
                            {activeVariant?.original_price_idr && (
                                <span className="text-xs line-through tabular-nums text-[#191917]/35">
                                    {formatIdr(activeVariant.original_price_idr)}
                                </span>
                            )}
                        </div>
                        <span className="block text-[11px] text-[#191917]/45">
                            {ACCOUNT_TYPE_LABELS[product.account_type]} · Garansi {activeVariant?.warranty_days ?? 30}{' '}
                            hr
                        </span>
                    </div>

                    <div className="flex items-center gap-2">
                        <Link
                            href={`/products/${product.slug}`}
                            className="border border-dashed border-[#191917]/30 px-3 py-2 text-[11px] font-medium uppercase tracking-[0.14em] text-[#191917] transition-colors hover:border-[#191917]"
                        >
                            Detail
                        </Link>
                        <button
                            type="button"
                            disabled={isSoldOut || submitting}
                            onClick={handleQuickBuy}
                            className="inline-flex items-center gap-1.5 bg-[#191917] px-3.5 py-2 text-[11px] font-medium uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#191917]/85 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <ShoppingBag className="h-3.5 w-3.5" />
                            {isSoldOut ? 'Habis' : submitting ? '...' : 'Beli'}
                        </button>
                    </div>
                </div>
            </article>
        </Reveal>
    );
}

export default function Index({ products, filters, stats }: IndexProps) {
    const { auth } = usePage<SharedPageProps>().props;
    const [search, setSearch] = useState(filters.search ?? '');
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

    const applyFilters = (next: {
        search?: string;
        category?: ProductCategory | '';
        account_type?: AccountType | '';
    }) => {
        const params: Record<string, string> = {};
        const s = next.search !== undefined ? next.search : search;
        const c = next.category !== undefined ? next.category : (filters.category ?? '');
        const a = next.account_type !== undefined ? next.account_type : (filters.account_type ?? '');

        if (s.trim()) params.search = s.trim();
        if (c) params.category = c;
        if (a) params.account_type = a;

        router.get('/', params, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        applyFilters({ search });
    };

    return (
        <StoreLayout>
            {/* 1. COMPACT EDITORIAL HERO */}
            <section className="relative px-6 pb-16 pt-28 lg:px-12 lg:pb-20 lg:pt-36">
                <div className="mx-auto grid max-w-[120rem] grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
                    <div className="lg:col-span-7">
                        <Reveal variant="fade">
                            <Eyebrow>Digital &amp; subscription vault</Eyebrow>
                        </Reveal>

                        <LineReveal
                            as="h1"
                            staggerMs={120}
                            lines={[
                                <>Akses software premium,</>,
                                <>
                                    <Accent>instan</Accent> &amp; bergaransi penuh.
                                </>,
                            ]}
                            className="mt-5 max-w-[16ch] font-serif text-5xl leading-[1.05] text-[#191917] sm:text-6xl lg:text-7xl"
                        />

                        <WordReveal
                            startDelayMs={380}
                            staggerMs={16}
                            text="Beli Google One AI Pro, YouTube Music, ChatGPT Plus, Spotify, Canva Pro, hingga Netflix 4K. Bayar QRIS, akun terenkripsi AES-256-GCM langsung masuk ke brankasmu."
                            className="mt-6 max-w-[52ch] text-base leading-relaxed text-[#191917]/60 sm:text-lg"
                        />

                        <Reveal delay={600} className="mt-8 flex flex-wrap gap-3">
                            <CtaButton href="#katalog" variant="solid">
                                Pilih Layanan
                            </CtaButton>
                            <CtaButton href="/track" variant="ghost">
                                Lacak Invoice
                            </CtaButton>
                        </Reveal>

                        <Reveal
                            variant="fade"
                            delay={750}
                            className="mt-10 border-t border-dashed border-[#191917]/20 pt-6"
                        >
                            <dl className="grid max-w-xl grid-cols-3 gap-6">
                                <div>
                                    <dt className="text-[11px] uppercase tracking-[0.18em] text-[#191917]/40">
                                        Pengiriman
                                    </dt>
                                    <dd className="mt-1 text-sm font-medium text-[#191917]">Otomatis 24/7</dd>
                                </div>
                                <div>
                                    <dt className="text-[11px] uppercase tracking-[0.18em] text-[#191917]/40">
                                        Keamanan
                                    </dt>
                                    <dd className="mt-1 text-sm font-medium text-[#191917]">Vault AES-256-GCM</dd>
                                </div>
                                <div>
                                    <dt className="text-[11px] uppercase tracking-[0.18em] text-[#191917]/40">
                                        Stok Siap
                                    </dt>
                                    <dd className="mt-1 text-sm font-medium tabular-nums text-[#191917]">
                                        {stats.ready_stocks}+ akun ({stats.total_products} produk)
                                    </dd>
                                </div>
                            </dl>
                        </Reveal>
                    </div>

                    <Reveal variant="plate" delay={180} className="hidden lg:col-span-5 lg:block">
                        <ParallaxPlate
                            src={EDITORIAL_PLATES.heroPortrait}
                            alt="Taka Shop — Digital Software Vault"
                            ratio="3/4"
                            className="mx-auto max-h-[540px]"
                        />
                    </Reveal>
                </div>
            </section>

            {/* 2. USER-FRIENDLY CATALOG (Immediately accessible, 3-column grid + List toggle) */}
            <section id="katalog" className="rule-dashed scroll-mt-20 bg-[#f3f3f3]/55 px-6 py-16 lg:px-12 lg:py-20">
                <div className="mx-auto max-w-[120rem]">
                    {/* Top Control Strip */}
                    <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
                        <div>
                            <Eyebrow>Katalog layanan</Eyebrow>
                            <LineReveal
                                as="h2"
                                lines={[
                                    <>
                                        Pilih paket, langsung <Accent>aktif</Accent>.
                                    </>,
                                ]}
                                className="mt-3 font-serif text-4xl text-[#191917] sm:text-5xl"
                            />
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                            <form
                                onSubmit={handleSearch}
                                className="flex flex-1 items-center border border-dashed border-[#191917]/30 bg-white px-3.5 py-2 sm:w-72 sm:flex-initial"
                            >
                                <Search className="mr-2 h-4 w-4 shrink-0 text-[#191917]/40" />
                                <input
                                    type="search"
                                    aria-label="Cari layanan digital"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Cari Google Pro, YouTube..."
                                    className="w-full bg-transparent text-sm text-[#191917] placeholder:text-[#191917]/35 focus:outline-none"
                                />
                            </form>

                            <select
                                aria-label="Filter tipe akun"
                                value={filters.account_type ?? ''}
                                onChange={(e) =>
                                    applyFilters({
                                        account_type: e.target.value as AccountType | '',
                                    })
                                }
                                className="border border-dashed border-[#191917]/30 bg-white px-3 py-2 text-xs uppercase tracking-[0.14em] text-[#191917] focus:border-[#191917] focus:outline-none"
                            >
                                <option value="">Semua Tipe</option>
                                <option value="private">Private</option>
                                <option value="sharing">Sharing</option>
                                <option value="family_invite">Family / Invite</option>
                                <option value="voucher">Voucher</option>
                            </select>

                            {/* Grid vs Compact Price List Toggle */}
                            <div className="inline-flex border border-dashed border-[#191917]/30 bg-white">
                                <button
                                    type="button"
                                    aria-label="Tampilan grid"
                                    onClick={() => setViewMode('grid')}
                                    className={cn(
                                        'p-2 transition-colors',
                                        viewMode === 'grid'
                                            ? 'bg-[#191917] text-white'
                                            : 'text-[#191917]/50 hover:text-[#191917]',
                                    )}
                                >
                                    <LayoutGrid className="h-4 w-4" />
                                </button>
                                <button
                                    type="button"
                                    aria-label="Tampilan daftar ringkas"
                                    onClick={() => setViewMode('list')}
                                    className={cn(
                                        'p-2 transition-colors',
                                        viewMode === 'list'
                                            ? 'bg-[#191917] text-white'
                                            : 'text-[#191917]/50 hover:text-[#191917]',
                                    )}
                                >
                                    <List className="h-4 w-4" />
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Category Tabs + Promo Hint */}
                    <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-y border-dashed border-[#191917]/20 py-3.5">
                        <div className="flex flex-wrap items-center gap-2">
                            {CATEGORIES.map((cat) => {
                                const active = (filters.category ?? '') === cat.value;
                                return (
                                    <button
                                        key={cat.value || 'all'}
                                        type="button"
                                        onClick={() => applyFilters({ category: cat.value })}
                                        className={cn(
                                            'px-3.5 py-1.5 text-xs uppercase tracking-[0.14em] transition-colors',
                                            active
                                                ? 'bg-[#191917] font-medium text-white'
                                                : 'border border-dashed border-[#191917]/20 bg-white text-[#191917]/65 hover:border-[#191917] hover:text-[#191917]',
                                        )}
                                    >
                                        {cat.label}
                                    </button>
                                );
                            })}
                        </div>

                        <p className="text-xs text-[#191917]/60">
                            Kode promo: <span className="font-mono font-semibold text-[#191917]">TAKABARU</span> (15%) ·{' '}
                            <span className="font-mono font-semibold text-[#191917]">KUMO10K</span>
                        </p>
                    </div>

                    {/* Product Results */}
                    {products.length === 0 ? (
                        <div
                            role="status"
                            className="mt-8 border border-dashed border-[#191917]/25 bg-white px-6 py-16 text-center"
                        >
                            <h3 className="font-serif text-3xl text-[#191917]">Layanan tidak ditemukan.</h3>
                            <p className="mt-2 text-sm text-[#191917]/60">
                                Coba ubah kata kunci pencarian atau reset filter kategori.
                            </p>
                            <div className="mt-6">
                                <CtaButton
                                    onClick={() => {
                                        setSearch('');
                                        applyFilters({ search: '', category: '', account_type: '' });
                                    }}
                                >
                                    Reset Filter
                                </CtaButton>
                            </div>
                        </div>
                    ) : viewMode === 'grid' ? (
                        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {products.map((product, index) => (
                                <QuickCatalogCard
                                    key={product.id}
                                    product={product}
                                    index={index}
                                    isAuthenticated={Boolean(auth.user)}
                                />
                            ))}
                        </div>
                    ) : (
                        /* Compact Monochrome Price-List Table View */
                        <div className="mt-8 divide-y divide-dashed divide-[#191917]/20 border border-dashed border-[#191917]/20 bg-white">
                            {products.map((product, idx) => (
                                <div
                                    key={product.id}
                                    className="flex flex-col justify-between gap-4 p-5 transition-colors hover:bg-[#f3f3f3]/50 sm:flex-row sm:items-center"
                                >
                                    <div className="flex items-center gap-4">
                                        <span className="w-7 font-serif text-sm text-[#191917]/40">
                                            {String(idx + 1).padStart(2, '0')}
                                        </span>
                                        <div>
                                            <Link
                                                href={`/products/${product.slug}`}
                                                className="font-serif text-2xl text-[#191917] hover:italic"
                                            >
                                                {product.name}
                                            </Link>
                                            <div className="mt-0.5 text-xs text-[#191917]/60">
                                                {CATEGORY_LABELS[product.category]} ·{' '}
                                                {ACCOUNT_TYPE_LABELS[product.account_type]} ·{' '}
                                                {product.delivery_type === 'manual'
                                                    ? 'Invite Manual'
                                                    : `Auto · Stok ${product.total_available_stock}`}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between gap-5 sm:justify-end">
                                        <div className="text-right">
                                            <span className="block text-[10px] uppercase tracking-[0.16em] text-[#191917]/40">
                                                Mulai dari
                                            </span>
                                            <span className="font-serif text-2xl tabular-nums text-[#191917]">
                                                {formatIdr(product.starting_price_idr)}
                                            </span>
                                        </div>
                                        <Link
                                            href={`/products/${product.slug}`}
                                            className="bg-[#191917] px-4 py-2.5 text-xs uppercase tracking-[0.14em] text-white hover:bg-[#191917]/85"
                                        >
                                            Pilih Paket →
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* 3. COMPACT PROCESS STRIP (4 horizontal steps — zero long scroll) */}
            <section id="proses" className="rule-dashed scroll-mt-20 bg-white px-6 py-20 lg:px-12 lg:py-24">
                <div className="mx-auto max-w-[120rem]">
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div>
                            <Eyebrow>Alur pemesanan</Eyebrow>
                            <LineReveal
                                as="h2"
                                lines={['Empat langkah singkat.']}
                                className="mt-3 font-serif text-4xl text-[#191917] sm:text-5xl"
                            />
                        </div>
                        <p className="max-w-[40ch] text-sm text-[#191917]/60">
                            Semua berjalan otomatis di server Laravel Rust tanpa perlu menunggu balasan manual.
                        </p>
                    </div>

                    <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
                        {STEPS.map((step, idx) => (
                            <Reveal key={step.index} delay={idx * 80} className="rule-dashed pt-6">
                                <span className="font-serif text-4xl text-[#191917]/30">{step.index}</span>
                                <h3 className="mt-4 font-sans text-lg font-medium text-[#191917]">{step.title}</h3>
                                <p className="mt-2 text-sm leading-relaxed text-[#191917]/60">{step.body}</p>
                            </Reveal>
                        ))}
                    </div>
                </div>
            </section>

            {/* 4. COMPACT DARK DIGITAL VAULT BANNER */}
            <section id="paket" className="rule-dashed bg-[#191917] px-6 py-20 text-white lg:px-12 lg:py-24">
                <div className="mx-auto grid max-w-[120rem] grid-cols-1 items-center gap-12 lg:grid-cols-12">
                    <div className="lg:col-span-7">
                        <Reveal variant="fade" className="mb-5">
                            <Eyebrow tone="dark">Digital Vault · AES-256-GCM</Eyebrow>
                        </Reveal>

                        <LineReveal
                            as="h2"
                            lines={[
                                <>
                                    Setiap akun dikunci hanya untuk <Accent>satu</Accent> pembeli.
                                </>,
                            ]}
                            className="max-w-[20ch] font-serif text-4xl text-white sm:text-5xl"
                        />

                        <WordReveal
                            staggerMs={14}
                            text="Begitu invoice dibuat, PostgreSQL mengunci slot stok secara atomik selama 15 menit. Setelah pembayaran lunas, email, password, dan PIN terdekripsi eksklusif di Brankas Member milikmu."
                            className="mt-6 max-w-[54ch] text-base leading-relaxed text-white/60"
                        />

                        <Reveal delay={240} className="mt-8 flex flex-wrap gap-3">
                            {auth.user ? (
                                <CtaButton href="/dashboard" tone="dark" variant="solid">
                                    Buka Brankas Saya
                                </CtaButton>
                            ) : (
                                <>
                                    <CtaButton href="/login" tone="dark" variant="ghost">
                                        Login
                                    </CtaButton>
                                    <CtaButton href="/register" tone="dark" variant="solid">
                                        Register
                                    </CtaButton>
                                </>
                            )}
                            <CtaButton href="/track" tone="dark" variant="ghost">
                                Lacak Invoice
                            </CtaButton>
                        </Reveal>
                    </div>

                    <Reveal variant="plate" delay={140} className="lg:col-span-5">
                        <ParallaxPlate
                            src={EDITORIAL_PLATES.vaultPortrait}
                            alt="Digital Vault AES-256-GCM"
                            ratio="3/4"
                            className="mx-auto max-h-[420px]"
                        />
                    </Reveal>
                </div>
            </section>

            {/* 5. TESTIMONIALS (Compact 3-col strip) */}
            <section className="rule-dashed bg-[#f3f3f3] px-6 py-20 lg:px-12 lg:py-24">
                <div className="mx-auto max-w-[120rem]">
                    <Eyebrow>Kata pembeli</Eyebrow>
                    <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
                        {TESTIMONIALS.map((item, idx) => (
                            <Reveal key={item.author} delay={idx * 90} className="h-full">
                                <figure className="rule-dashed flex h-full flex-col justify-between pt-6">
                                    <blockquote className="font-serif text-xl leading-relaxed text-[#191917]">
                                        “{item.quote}”
                                    </blockquote>
                                    <figcaption className="mt-6">
                                        <p className="text-sm font-medium text-[#191917]">{item.author}</p>
                                        <p className="text-xs text-[#191917]/55">{item.role}</p>
                                    </figcaption>
                                </figure>
                            </Reveal>
                        ))}
                    </div>
                </div>
            </section>

            {/* 6. FAQ ACCORDION */}
            <section id="faq" className="rule-dashed scroll-mt-20 bg-white px-6 py-20 lg:px-12 lg:py-24">
                <div className="mx-auto grid max-w-[120rem] grid-cols-1 gap-10 lg:grid-cols-12">
                    <div className="lg:col-span-4">
                        <Eyebrow>Pertanyaan umum</Eyebrow>
                        <LineReveal
                            as="h2"
                            lines={['Sebelum bertransaksi.']}
                            className="mt-4 font-serif text-4xl text-[#191917] sm:text-5xl"
                        />
                    </div>

                    <div className="lg:col-span-8">
                        {FAQS.map((faq, idx) => (
                            <FaqAccordionItem
                                key={faq.id}
                                id={faq.id}
                                question={faq.q}
                                answer={faq.a}
                                delay={idx * 70}
                            />
                        ))}
                    </div>
                </div>
            </section>
        </StoreLayout>
    );
}
