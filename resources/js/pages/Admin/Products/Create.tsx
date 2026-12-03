import { Link, useForm } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { AdminLayout } from '../../../layouts/AdminLayout';
import type { AccountType, DeliveryType, ProductCategory } from '../../../types';

function slugify(value: string): string {
    return value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

export default function AdminProductsCreate() {
    const form = useForm({
        name: '',
        slug: '',
        category: 'ai_productivity' as ProductCategory,
        delivery_type: 'auto' as DeliveryType,
        account_type: 'private' as AccountType,
        tagline: '',
        description: '',
        terms: 'Garansi penuh selama masa aktif. Dilarang mengganti informasi pemulihan tanpa izin.',
        activation_guide:
            '1. Buka Brankas Member setelah pembayaran lunas.\n2. Salin email & sandi terenkripsi.\n3. Login ke layanan dan nikmati akses penuh.',
        badge: 'Auto 24/7',
        is_featured: false,
        is_active: true,
        variant_name: '1 Bulan — Private',
        duration_days: 30,
        warranty_days: 30,
        price_idr: 45000,
        original_price_idr: '' as string | number,
    });

    const handleNameChange = (value: string) => {
        const shouldAutoSlug = !form.data.slug || form.data.slug === slugify(form.data.name);
        form.setData((prev) => ({
            ...prev,
            name: value,
            slug: shouldAutoSlug ? slugify(value) : prev.slug,
        }));
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        form.transform((data) => ({
            ...data,
            original_price_idr: data.original_price_idr === '' ? null : Number(data.original_price_idr),
        }));
        form.post('/admin/products');
    };

    return (
        <AdminLayout title="Tambah Produk Baru">
            <Link
                href="/admin/products"
                className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#191917]/55 hover:text-[#191917]"
            >
                <ArrowLeft className="h-3.5 w-3.5" />
                Kembali ke Daftar Produk
            </Link>

            <form onSubmit={submit} className="mt-6 max-w-4xl space-y-8">
                {/* Section 1: Informasi Produk */}
                <section className="border border-dashed border-[#191917]/25 bg-white p-6 sm:p-8">
                    <div className="border-b border-dashed border-[#191917]/20 pb-4">
                        <span className="text-[11px] uppercase tracking-[0.2em] text-[#191917]/45">Langkah 01</span>
                        <h2 className="mt-1 font-serif text-3xl text-[#191917]">Informasi Produk</h2>
                    </div>

                    <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
                        <div>
                            <label
                                htmlFor="name"
                                className="block text-xs uppercase tracking-[0.16em] text-[#191917]/55"
                            >
                                Nama Produk *
                            </label>
                            <input
                                id="name"
                                type="text"
                                required
                                value={form.data.name}
                                onChange={(e) => handleNameChange(e.target.value)}
                                placeholder="Contoh: Claude Pro Max"
                                className="mt-2 w-full border-b border-dashed border-[#191917]/30 bg-transparent py-2 text-sm focus:border-[#191917] focus:outline-none"
                            />
                            {form.errors.name && <p className="mt-1 text-xs underline">{form.errors.name}</p>}
                        </div>

                        <div>
                            <label
                                htmlFor="slug"
                                className="block text-xs uppercase tracking-[0.16em] text-[#191917]/55"
                            >
                                Slug URL *
                            </label>
                            <input
                                id="slug"
                                type="text"
                                required
                                value={form.data.slug}
                                onChange={(e) => form.setData('slug', e.target.value)}
                                placeholder="claude-pro-max"
                                className="mt-2 w-full border-b border-dashed border-[#191917]/30 bg-transparent py-2 font-mono text-sm focus:border-[#191917] focus:outline-none"
                            />
                            {form.errors.slug && <p className="mt-1 text-xs underline">{form.errors.slug}</p>}
                        </div>

                        <div>
                            <label
                                htmlFor="category"
                                className="block text-xs uppercase tracking-[0.16em] text-[#191917]/55"
                            >
                                Kategori
                            </label>
                            <select
                                id="category"
                                value={form.data.category}
                                onChange={(e) => form.setData('category', e.target.value as ProductCategory)}
                                className="mt-2 w-full border-b border-dashed border-[#191917]/30 bg-transparent py-2 text-sm focus:border-[#191917] focus:outline-none"
                            >
                                <option value="ai_productivity">AI &amp; Produktivitas</option>
                                <option value="streaming">Streaming &amp; Musik</option>
                                <option value="design">Desain &amp; Kreatif</option>
                                <option value="cloud">Cloud Storage</option>
                                <option value="gaming">Gaming</option>
                            </select>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label
                                    htmlFor="delivery_type"
                                    className="block text-xs uppercase tracking-[0.16em] text-[#191917]/55"
                                >
                                    Delivery
                                </label>
                                <select
                                    id="delivery_type"
                                    value={form.data.delivery_type}
                                    onChange={(e) => form.setData('delivery_type', e.target.value as DeliveryType)}
                                    className="mt-2 w-full border-b border-dashed border-[#191917]/30 bg-transparent py-2 text-sm focus:border-[#191917] focus:outline-none"
                                >
                                    <option value="auto">Auto-Delivery</option>
                                    <option value="manual">Manual Invite</option>
                                </select>
                            </div>

                            <div>
                                <label
                                    htmlFor="account_type"
                                    className="block text-xs uppercase tracking-[0.16em] text-[#191917]/55"
                                >
                                    Tipe Akun
                                </label>
                                <select
                                    id="account_type"
                                    value={form.data.account_type}
                                    onChange={(e) => form.setData('account_type', e.target.value as AccountType)}
                                    className="mt-2 w-full border-b border-dashed border-[#191917]/30 bg-transparent py-2 text-sm focus:border-[#191917] focus:outline-none"
                                >
                                    <option value="private">Private</option>
                                    <option value="sharing">Sharing</option>
                                    <option value="family_invite">Family / Invite</option>
                                    <option value="voucher">Voucher</option>
                                </select>
                            </div>
                        </div>

                        <div className="sm:col-span-2">
                            <label
                                htmlFor="tagline"
                                className="block text-xs uppercase tracking-[0.16em] text-[#191917]/55"
                            >
                                Tagline Singkat (tampil di kartu katalog) *
                            </label>
                            <input
                                id="tagline"
                                type="text"
                                required
                                value={form.data.tagline}
                                onChange={(e) => form.setData('tagline', e.target.value)}
                                placeholder="Akses model AI terbaru untuk coding, riset, dan analisis dokumen"
                                className="mt-2 w-full border-b border-dashed border-[#191917]/30 bg-transparent py-2 text-sm focus:border-[#191917] focus:outline-none"
                            />
                            {form.errors.tagline && <p className="mt-1 text-xs underline">{form.errors.tagline}</p>}
                        </div>

                        <div className="sm:col-span-2">
                            <label
                                htmlFor="description"
                                className="block text-xs uppercase tracking-[0.16em] text-[#191917]/55"
                            >
                                Deskripsi Lengkap *
                            </label>
                            <textarea
                                id="description"
                                rows={3}
                                required
                                value={form.data.description}
                                onChange={(e) => form.setData('description', e.target.value)}
                                placeholder="Jelaskan fitur utama dan keunggulan paket layanan ini..."
                                className="mt-2 w-full border border-dashed border-[#191917]/30 bg-[#f8f8f7] p-3 text-sm focus:border-[#191917] focus:outline-none"
                            />
                            {form.errors.description && (
                                <p className="mt-1 text-xs underline">{form.errors.description}</p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="activation_guide"
                                className="block text-xs uppercase tracking-[0.16em] text-[#191917]/55"
                            >
                                Panduan Aktivasi *
                            </label>
                            <textarea
                                id="activation_guide"
                                rows={3}
                                required
                                value={form.data.activation_guide}
                                onChange={(e) => form.setData('activation_guide', e.target.value)}
                                className="mt-2 w-full border border-dashed border-[#191917]/30 bg-[#f8f8f7] p-3 text-sm focus:border-[#191917] focus:outline-none"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="terms"
                                className="block text-xs uppercase tracking-[0.16em] text-[#191917]/55"
                            >
                                Syarat &amp; Garansi *
                            </label>
                            <textarea
                                id="terms"
                                rows={3}
                                required
                                value={form.data.terms}
                                onChange={(e) => form.setData('terms', e.target.value)}
                                className="mt-2 w-full border border-dashed border-[#191917]/30 bg-[#f8f8f7] p-3 text-sm focus:border-[#191917] focus:outline-none"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="badge"
                                className="block text-xs uppercase tracking-[0.16em] text-[#191917]/55"
                            >
                                Badge Label (Opsional)
                            </label>
                            <input
                                id="badge"
                                type="text"
                                value={form.data.badge}
                                onChange={(e) => form.setData('badge', e.target.value)}
                                placeholder="Terlaris / Baru / Auto 24/7"
                                className="mt-2 w-full border-b border-dashed border-[#191917]/30 bg-transparent py-2 text-sm focus:border-[#191917] focus:outline-none"
                            />
                        </div>

                        <div className="flex flex-wrap items-center gap-6 pt-5">
                            <label className="inline-flex items-center gap-2 text-xs font-medium text-[#191917]">
                                <input
                                    type="checkbox"
                                    checked={form.data.is_active}
                                    onChange={(e) => form.setData('is_active', e.target.checked)}
                                    className="accent-[#191917]"
                                />
                                Tampilkan di Storefront (Aktif)
                            </label>
                            <label className="inline-flex items-center gap-2 text-xs font-medium text-[#191917]">
                                <input
                                    type="checkbox"
                                    checked={form.data.is_featured}
                                    onChange={(e) => form.setData('is_featured', e.target.checked)}
                                    className="accent-[#191917]"
                                />
                                Tandai Produk Unggulan
                            </label>
                        </div>
                    </div>
                </section>

                {/* Section 2: Varian Pertama */}
                <section className="border border-dashed border-[#191917]/25 bg-white p-6 sm:p-8">
                    <div className="border-b border-dashed border-[#191917]/20 pb-4">
                        <span className="text-[11px] uppercase tracking-[0.2em] text-[#191917]/45">Langkah 02</span>
                        <h2 className="mt-1 font-serif text-3xl text-[#191917]">Varian Harga Pertama</h2>
                        <p className="mt-1 text-xs text-[#191917]/55">
                            Kamu bisa menambahkan varian durasi tambahan (3 Bulan, 1 Tahun, dll) di halaman Edit setelah
                            produk tersimpan.
                        </p>
                    </div>

                    <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        <div className="sm:col-span-2 lg:col-span-1">
                            <label
                                htmlFor="variant_name"
                                className="block text-xs uppercase tracking-[0.16em] text-[#191917]/55"
                            >
                                Nama Varian *
                            </label>
                            <input
                                id="variant_name"
                                type="text"
                                required
                                value={form.data.variant_name}
                                onChange={(e) => form.setData('variant_name', e.target.value)}
                                className="mt-2 w-full border-b border-dashed border-[#191917]/30 bg-transparent py-2 text-sm focus:border-[#191917] focus:outline-none"
                            />
                            {form.errors.variant_name && (
                                <p className="mt-1 text-xs underline">{form.errors.variant_name}</p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="price_idr"
                                className="block text-xs uppercase tracking-[0.16em] text-[#191917]/55"
                            >
                                Harga Jual (IDR) *
                            </label>
                            <input
                                id="price_idr"
                                type="number"
                                min={1000}
                                required
                                value={form.data.price_idr}
                                onChange={(e) => form.setData('price_idr', Number(e.target.value))}
                                className="mt-2 w-full border-b border-dashed border-[#191917]/30 bg-transparent py-2 font-mono text-sm focus:border-[#191917] focus:outline-none"
                            />
                            {form.errors.price_idr && <p className="mt-1 text-xs underline">{form.errors.price_idr}</p>}
                        </div>

                        <div>
                            <label
                                htmlFor="original_price_idr"
                                className="block text-xs uppercase tracking-[0.16em] text-[#191917]/55"
                            >
                                Harga Coret (Opsional)
                            </label>
                            <input
                                id="original_price_idr"
                                type="number"
                                min={0}
                                value={form.data.original_price_idr}
                                onChange={(e) => form.setData('original_price_idr', e.target.value)}
                                placeholder="Contoh: 65000"
                                className="mt-2 w-full border-b border-dashed border-[#191917]/30 bg-transparent py-2 font-mono text-sm focus:border-[#191917] focus:outline-none"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="duration_days"
                                className="block text-xs uppercase tracking-[0.16em] text-[#191917]/55"
                            >
                                Durasi Aktif (Hari) *
                            </label>
                            <input
                                id="duration_days"
                                type="number"
                                min={1}
                                required
                                value={form.data.duration_days}
                                onChange={(e) => form.setData('duration_days', Number(e.target.value))}
                                className="mt-2 w-full border-b border-dashed border-[#191917]/30 bg-transparent py-2 font-mono text-sm focus:border-[#191917] focus:outline-none"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="warranty_days"
                                className="block text-xs uppercase tracking-[0.16em] text-[#191917]/55"
                            >
                                Masa Garansi (Hari) *
                            </label>
                            <input
                                id="warranty_days"
                                type="number"
                                min={0}
                                required
                                value={form.data.warranty_days}
                                onChange={(e) => form.setData('warranty_days', Number(e.target.value))}
                                className="mt-2 w-full border-b border-dashed border-[#191917]/30 bg-transparent py-2 font-mono text-sm focus:border-[#191917] focus:outline-none"
                            />
                        </div>
                    </div>
                </section>

                {/* Bottom Actions */}
                <div className="flex flex-wrap items-center justify-end gap-3">
                    <Link
                        href="/admin/products"
                        className="border border-dashed border-[#191917]/35 bg-white px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#191917] hover:border-[#191917]"
                    >
                        Batal
                    </Link>
                    <button
                        type="submit"
                        disabled={form.processing}
                        className="bg-[#191917] px-8 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white hover:bg-[#191917]/85 disabled:opacity-50"
                    >
                        {form.processing ? 'Menyimpan...' : 'Simpan Produk →'}
                    </button>
                </div>
            </form>
        </AdminLayout>
    );
}
