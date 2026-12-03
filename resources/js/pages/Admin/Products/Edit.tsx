import { Link, router, useForm } from '@inertiajs/react';
import { ArrowLeft, ExternalLink, Plus, Save, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { AdminLayout } from '../../../layouts/AdminLayout';
import { formatIdr } from '../../../lib/format';
import type { AccountType, DeliveryType, ProductCategory } from '../../../types';

interface VariantData {
    id: number;
    name: string;
    duration_days: number;
    warranty_days: number;
    price_idr: number;
    original_price_idr: number | null;
    is_active: boolean;
    available_stock: number;
}

interface ProductData {
    id: number;
    slug: string;
    name: string;
    category: ProductCategory;
    delivery_type: DeliveryType;
    account_type: AccountType;
    tagline: string;
    description: string;
    terms: string;
    activation_guide: string;
    badge: string | null;
    is_featured: boolean;
    is_active: boolean;
    variants: VariantData[];
}

function VariantEditRow({ variant, deliveryType }: { variant: VariantData; deliveryType: DeliveryType }) {
    const [editing, setEditing] = useState(false);
    const editForm = useForm({
        name: variant.name,
        duration_days: variant.duration_days,
        warranty_days: variant.warranty_days,
        price_idr: variant.price_idr,
        original_price_idr: variant.original_price_idr ?? ('' as string | number),
        is_active: variant.is_active,
    });

    const saveVariant = (e: React.FormEvent) => {
        e.preventDefault();
        editForm.transform((data) => ({
            ...data,
            original_price_idr: data.original_price_idr === '' ? null : Number(data.original_price_idr),
        }));
        editForm.put(`/admin/variants/${variant.id}`, {
            preserveScroll: true,
            onSuccess: () => setEditing(false),
        });
    };

    const deleteVariant = () => {
        if (!window.confirm(`Hapus varian "${variant.name}"?`)) return;
        router.delete(`/admin/variants/${variant.id}`, { preserveScroll: true });
    };

    if (!editing) {
        return (
            <div className="flex flex-wrap items-center justify-between gap-4 py-4">
                <div>
                    <div className="flex items-center gap-2">
                        <span className="font-medium text-[#191917]">{variant.name}</span>
                        {!variant.is_active && (
                            <span className="border border-dashed border-[#191917]/30 px-2 py-0.5 text-[10px] uppercase tracking-[0.12em] text-[#191917]/50">
                                Nonaktif
                            </span>
                        )}
                    </div>
                    <div className="mt-1 text-xs text-[#191917]/55">
                        Aktif {variant.duration_days} hari · Garansi {variant.warranty_days} hari · Stok ready:{' '}
                        <strong>{deliveryType === 'manual' ? '∞' : variant.available_stock}</strong>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <div className="text-right">
                        <div className="font-serif text-xl tabular-nums text-[#191917]">
                            {formatIdr(variant.price_idr)}
                        </div>
                        {variant.original_price_idr && (
                            <div className="text-xs line-through tabular-nums text-[#191917]/40">
                                {formatIdr(variant.original_price_idr)}
                            </div>
                        )}
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setEditing(true)}
                            className="border border-[#191917] px-3 py-1.5 text-[11px] uppercase tracking-[0.12em] text-[#191917] hover:bg-[#191917] hover:text-white"
                        >
                            Edit
                        </button>
                        <button
                            type="button"
                            onClick={deleteVariant}
                            className="border border-dashed border-[#191917]/30 px-3 py-1.5 text-[11px] uppercase tracking-[0.12em] text-[#191917]/65 hover:border-[#191917] hover:text-[#191917]"
                        >
                            Hapus
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <form onSubmit={saveVariant} className="space-y-4 bg-[#f8f8f7] p-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                <div className="lg:col-span-2">
                    <label className="text-[11px] uppercase tracking-[0.14em] text-[#191917]/55">Nama Varian</label>
                    <input
                        type="text"
                        required
                        value={editForm.data.name}
                        onChange={(e) => editForm.setData('name', e.target.value)}
                        className="mt-1 w-full border-b border-dashed border-[#191917]/30 bg-transparent py-1.5 text-sm"
                    />
                </div>
                <div>
                    <label className="text-[11px] uppercase tracking-[0.14em] text-[#191917]/55">Harga (IDR)</label>
                    <input
                        type="number"
                        min={1000}
                        required
                        value={editForm.data.price_idr}
                        onChange={(e) => editForm.setData('price_idr', Number(e.target.value))}
                        className="mt-1 w-full border-b border-dashed border-[#191917]/30 bg-transparent py-1.5 font-mono text-sm"
                    />
                </div>
                <div>
                    <label className="text-[11px] uppercase tracking-[0.14em] text-[#191917]/55">Harga Coret</label>
                    <input
                        type="number"
                        min={0}
                        value={editForm.data.original_price_idr}
                        onChange={(e) => editForm.setData('original_price_idr', e.target.value)}
                        className="mt-1 w-full border-b border-dashed border-[#191917]/30 bg-transparent py-1.5 font-mono text-sm"
                    />
                </div>
                <div className="grid grid-cols-2 gap-2">
                    <div>
                        <label className="text-[11px] uppercase tracking-[0.12em] text-[#191917]/55">Durasi</label>
                        <input
                            type="number"
                            min={1}
                            required
                            value={editForm.data.duration_days}
                            onChange={(e) => editForm.setData('duration_days', Number(e.target.value))}
                            className="mt-1 w-full border-b border-dashed border-[#191917]/30 bg-transparent py-1.5 font-mono text-sm"
                        />
                    </div>
                    <div>
                        <label className="text-[11px] uppercase tracking-[0.12em] text-[#191917]/55">Garansi</label>
                        <input
                            type="number"
                            min={0}
                            required
                            value={editForm.data.warranty_days}
                            onChange={(e) => editForm.setData('warranty_days', Number(e.target.value))}
                            className="mt-1 w-full border-b border-dashed border-[#191917]/30 bg-transparent py-1.5 font-mono text-sm"
                        />
                    </div>
                </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="inline-flex items-center gap-2 text-xs text-[#191917]">
                    <input
                        type="checkbox"
                        checked={editForm.data.is_active}
                        onChange={(e) => editForm.setData('is_active', e.target.checked)}
                        className="accent-[#191917]"
                    />
                    Varian Aktif
                </label>
                <div className="flex gap-2">
                    <button
                        type="button"
                        onClick={() => setEditing(false)}
                        className="border border-dashed border-[#191917]/30 px-3 py-1.5 text-xs uppercase tracking-[0.12em]"
                    >
                        Batal
                    </button>
                    <button
                        type="submit"
                        disabled={editForm.processing}
                        className="inline-flex items-center gap-1.5 bg-[#191917] px-4 py-1.5 text-xs uppercase tracking-[0.12em] text-white"
                    >
                        <Save className="h-3.5 w-3.5" />
                        Simpan Varian
                    </button>
                </div>
            </div>
        </form>
    );
}

export default function AdminProductsEdit({ product }: { product: ProductData }) {
    const form = useForm({
        name: product.name,
        slug: product.slug,
        category: product.category,
        delivery_type: product.delivery_type,
        account_type: product.account_type,
        tagline: product.tagline,
        description: product.description,
        terms: product.terms,
        activation_guide: product.activation_guide,
        badge: product.badge ?? '',
        is_featured: product.is_featured,
        is_active: product.is_active,
    });

    const newVariantForm = useForm({
        name: '',
        duration_days: 90,
        warranty_days: 90,
        price_idr: 99000,
        original_price_idr: '' as string | number,
    });

    const submitProduct = (e: React.FormEvent) => {
        e.preventDefault();
        form.put(`/admin/products/${product.id}`);
    };

    const submitNewVariant = (e: React.FormEvent) => {
        e.preventDefault();
        newVariantForm.transform((data) => ({
            ...data,
            original_price_idr: data.original_price_idr === '' ? null : Number(data.original_price_idr),
        }));
        newVariantForm.post(`/admin/products/${product.id}/variants`, {
            preserveScroll: true,
            onSuccess: () => newVariantForm.reset(),
        });
    };

    const handleDeleteProduct = () => {
        if (!window.confirm(`Yakin ingin menghapus "${product.name}"?`)) return;
        router.delete(`/admin/products/${product.id}`);
    };

    return (
        <AdminLayout title={`Edit: ${product.name}`}>
            <div className="flex flex-wrap items-center justify-between gap-4">
                <Link
                    href="/admin/products"
                    className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#191917]/55 hover:text-[#191917]"
                >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    Kembali ke Daftar Produk
                </Link>

                <div className="flex items-center gap-3">
                    <a
                        href={`/products/${product.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 border border-dashed border-[#191917]/30 bg-white px-3.5 py-2 text-xs uppercase tracking-[0.14em] text-[#191917] hover:border-[#191917]"
                    >
                        Lihat di Toko
                        <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                    <button
                        type="button"
                        onClick={handleDeleteProduct}
                        className="inline-flex items-center gap-1.5 border border-dashed border-[#191917]/30 bg-white px-3.5 py-2 text-xs uppercase tracking-[0.14em] text-[#191917]/70 hover:border-[#191917] hover:bg-[#191917] hover:text-white"
                    >
                        <Trash2 className="h-3.5 w-3.5" />
                        Hapus Produk
                    </button>
                </div>
            </div>

            <div className="mt-6 max-w-4xl space-y-8">
                {/* Edit Product Form */}
                <form
                    onSubmit={submitProduct}
                    className="space-y-6 border border-dashed border-[#191917]/25 bg-white p-6 sm:p-8"
                >
                    <div className="border-b border-dashed border-[#191917]/20 pb-4">
                        <h2 className="font-serif text-3xl text-[#191917]">Detail Produk</h2>
                    </div>

                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                        <div>
                            <label className="block text-xs uppercase tracking-[0.16em] text-[#191917]/55">
                                Nama Produk *
                            </label>
                            <input
                                type="text"
                                required
                                value={form.data.name}
                                onChange={(e) => form.setData('name', e.target.value)}
                                className="mt-2 w-full border-b border-dashed border-[#191917]/30 bg-transparent py-2 text-sm focus:border-[#191917] focus:outline-none"
                            />
                            {form.errors.name && <p className="mt-1 text-xs underline">{form.errors.name}</p>}
                        </div>

                        <div>
                            <label className="block text-xs uppercase tracking-[0.16em] text-[#191917]/55">
                                Slug URL *
                            </label>
                            <input
                                type="text"
                                required
                                value={form.data.slug}
                                onChange={(e) => form.setData('slug', e.target.value)}
                                className="mt-2 w-full border-b border-dashed border-[#191917]/30 bg-transparent py-2 font-mono text-sm focus:border-[#191917] focus:outline-none"
                            />
                            {form.errors.slug && <p className="mt-1 text-xs underline">{form.errors.slug}</p>}
                        </div>

                        <div>
                            <label className="block text-xs uppercase tracking-[0.16em] text-[#191917]/55">
                                Kategori
                            </label>
                            <select
                                value={form.data.category}
                                onChange={(e) => form.setData('category', e.target.value as ProductCategory)}
                                className="mt-2 w-full border-b border-dashed border-[#191917]/30 bg-transparent py-2 text-sm"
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
                                <label className="block text-xs uppercase tracking-[0.16em] text-[#191917]/55">
                                    Delivery
                                </label>
                                <select
                                    value={form.data.delivery_type}
                                    onChange={(e) => form.setData('delivery_type', e.target.value as DeliveryType)}
                                    className="mt-2 w-full border-b border-dashed border-[#191917]/30 bg-transparent py-2 text-sm"
                                >
                                    <option value="auto">Auto-Delivery</option>
                                    <option value="manual">Manual Invite</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs uppercase tracking-[0.16em] text-[#191917]/55">
                                    Tipe Akun
                                </label>
                                <select
                                    value={form.data.account_type}
                                    onChange={(e) => form.setData('account_type', e.target.value as AccountType)}
                                    className="mt-2 w-full border-b border-dashed border-[#191917]/30 bg-transparent py-2 text-sm"
                                >
                                    <option value="private">Private</option>
                                    <option value="sharing">Sharing</option>
                                    <option value="family_invite">Family / Invite</option>
                                    <option value="voucher">Voucher</option>
                                </select>
                            </div>
                        </div>

                        <div className="sm:col-span-2">
                            <label className="block text-xs uppercase tracking-[0.16em] text-[#191917]/55">
                                Tagline Singkat *
                            </label>
                            <input
                                type="text"
                                required
                                value={form.data.tagline}
                                onChange={(e) => form.setData('tagline', e.target.value)}
                                className="mt-2 w-full border-b border-dashed border-[#191917]/30 bg-transparent py-2 text-sm"
                            />
                        </div>

                        <div className="sm:col-span-2">
                            <label className="block text-xs uppercase tracking-[0.16em] text-[#191917]/55">
                                Deskripsi Lengkap *
                            </label>
                            <textarea
                                rows={3}
                                required
                                value={form.data.description}
                                onChange={(e) => form.setData('description', e.target.value)}
                                className="mt-2 w-full border border-dashed border-[#191917]/30 bg-[#f8f8f7] p-3 text-sm"
                            />
                        </div>

                        <div>
                            <label className="block text-xs uppercase tracking-[0.16em] text-[#191917]/55">
                                Panduan Aktivasi *
                            </label>
                            <textarea
                                rows={3}
                                required
                                value={form.data.activation_guide}
                                onChange={(e) => form.setData('activation_guide', e.target.value)}
                                className="mt-2 w-full border border-dashed border-[#191917]/30 bg-[#f8f8f7] p-3 text-sm"
                            />
                        </div>

                        <div>
                            <label className="block text-xs uppercase tracking-[0.16em] text-[#191917]/55">
                                Syarat &amp; Garansi *
                            </label>
                            <textarea
                                rows={3}
                                required
                                value={form.data.terms}
                                onChange={(e) => form.setData('terms', e.target.value)}
                                className="mt-2 w-full border border-dashed border-[#191917]/30 bg-[#f8f8f7] p-3 text-sm"
                            />
                        </div>

                        <div>
                            <label className="block text-xs uppercase tracking-[0.16em] text-[#191917]/55">
                                Badge Label
                            </label>
                            <input
                                type="text"
                                value={form.data.badge}
                                onChange={(e) => form.setData('badge', e.target.value)}
                                className="mt-2 w-full border-b border-dashed border-[#191917]/30 bg-transparent py-2 text-sm"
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
                                Aktif di Storefront
                            </label>
                            <label className="inline-flex items-center gap-2 text-xs font-medium text-[#191917]">
                                <input
                                    type="checkbox"
                                    checked={form.data.is_featured}
                                    onChange={(e) => form.setData('is_featured', e.target.checked)}
                                    className="accent-[#191917]"
                                />
                                Produk Unggulan
                            </label>
                        </div>
                    </div>

                    <div className="flex justify-end border-t border-dashed border-[#191917]/20 pt-5">
                        <button
                            type="submit"
                            disabled={form.processing}
                            className="inline-flex items-center gap-2 bg-[#191917] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-white hover:bg-[#191917]/85 disabled:opacity-50"
                        >
                            <Save className="h-3.5 w-3.5" />
                            {form.processing ? 'Menyimpan...' : 'Simpan Perubahan Produk'}
                        </button>
                    </div>
                </form>

                {/* Manage Variants */}
                <section className="border border-dashed border-[#191917]/25 bg-white p-6 sm:p-8">
                    <div className="border-b border-dashed border-[#191917]/20 pb-4">
                        <h2 className="font-serif text-3xl text-[#191917]">
                            Kelola Varian ({product.variants.length})
                        </h2>
                        <p className="mt-1 text-xs text-[#191917]/55">
                            Atur pilihan durasi, harga jual, harga coret, dan masa garansi untuk produk ini.
                        </p>
                    </div>

                    <div className="divide-y divide-dashed divide-[#191917]/15">
                        {product.variants.map((variant) => (
                            <VariantEditRow key={variant.id} variant={variant} deliveryType={product.delivery_type} />
                        ))}
                    </div>

                    {/* Add New Variant Form */}
                    <form onSubmit={submitNewVariant} className="mt-6 border-t border-dashed border-[#191917]/25 pt-6">
                        <h3 className="font-serif text-xl text-[#191917]">+ Tambah Varian Baru</h3>
                        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                            <div className="lg:col-span-2">
                                <label className="text-[11px] uppercase tracking-[0.14em] text-[#191917]/55">
                                    Nama Varian *
                                </label>
                                <input
                                    type="text"
                                    required
                                    placeholder="3 Bulan — Private"
                                    value={newVariantForm.data.name}
                                    onChange={(e) => newVariantForm.setData('name', e.target.value)}
                                    className="mt-1 w-full border-b border-dashed border-[#191917]/30 bg-transparent py-1.5 text-sm"
                                />
                            </div>
                            <div>
                                <label className="text-[11px] uppercase tracking-[0.14em] text-[#191917]/55">
                                    Harga (IDR) *
                                </label>
                                <input
                                    type="number"
                                    min={1000}
                                    required
                                    value={newVariantForm.data.price_idr}
                                    onChange={(e) => newVariantForm.setData('price_idr', Number(e.target.value))}
                                    className="mt-1 w-full border-b border-dashed border-[#191917]/30 bg-transparent py-1.5 font-mono text-sm"
                                />
                            </div>
                            <div>
                                <label className="text-[11px] uppercase tracking-[0.14em] text-[#191917]/55">
                                    Harga Coret
                                </label>
                                <input
                                    type="number"
                                    min={0}
                                    value={newVariantForm.data.original_price_idr}
                                    onChange={(e) => newVariantForm.setData('original_price_idr', e.target.value)}
                                    placeholder="Opsional"
                                    className="mt-1 w-full border-b border-dashed border-[#191917]/30 bg-transparent py-1.5 font-mono text-sm"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                                <div>
                                    <label className="text-[11px] uppercase tracking-[0.12em] text-[#191917]/55">
                                        Durasi
                                    </label>
                                    <input
                                        type="number"
                                        min={1}
                                        required
                                        value={newVariantForm.data.duration_days}
                                        onChange={(e) =>
                                            newVariantForm.setData('duration_days', Number(e.target.value))
                                        }
                                        className="mt-1 w-full border-b border-dashed border-[#191917]/30 bg-transparent py-1.5 font-mono text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="text-[11px] uppercase tracking-[0.12em] text-[#191917]/55">
                                        Garansi
                                    </label>
                                    <input
                                        type="number"
                                        min={0}
                                        required
                                        value={newVariantForm.data.warranty_days}
                                        onChange={(e) =>
                                            newVariantForm.setData('warranty_days', Number(e.target.value))
                                        }
                                        className="mt-1 w-full border-b border-dashed border-[#191917]/30 bg-transparent py-1.5 font-mono text-sm"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="mt-4 flex justify-end">
                            <button
                                type="submit"
                                disabled={newVariantForm.processing}
                                className="inline-flex items-center gap-1.5 bg-[#191917] px-5 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-white hover:bg-[#191917]/85"
                            >
                                <Plus className="h-3.5 w-3.5" />
                                {newVariantForm.processing ? 'Menambahkan...' : 'Tambah Varian'}
                            </button>
                        </div>
                    </form>
                </section>
            </div>
        </AdminLayout>
    );
}
