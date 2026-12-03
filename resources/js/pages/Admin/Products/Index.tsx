import { Link, router } from '@inertiajs/react';
import { ExternalLink, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { AdminLayout } from '../../../layouts/AdminLayout';
import { ACCOUNT_TYPE_LABELS, CATEGORY_LABELS, cn, formatIdr } from '../../../lib/format';
import type { AccountType, DeliveryType, ProductCategory } from '../../../types';

interface AdminVariantRow {
    id: number;
    name: string;
    duration_days: number;
    warranty_days: number;
    price_idr: number;
    original_price_idr: number | null;
    is_active: boolean;
    available_stock: number;
}

interface AdminProductRow {
    id: number;
    slug: string;
    name: string;
    category: ProductCategory;
    delivery_type: DeliveryType;
    account_type: AccountType;
    badge: string | null;
    is_featured: boolean;
    is_active: boolean;
    total_available_stock: number;
    variants: AdminVariantRow[];
}

export default function AdminProductsIndex({ products }: { products: AdminProductRow[] }) {
    const [search, setSearch] = useState('');
    const [categoryFilter, setCategoryFilter] = useState<string>('');
    const [deletingId, setDeletingId] = useState<number | null>(null);

    const filtered = products.filter((p) => {
        const matchesSearch =
            !search.trim() ||
            p.name.toLowerCase().includes(search.toLowerCase()) ||
            p.slug.toLowerCase().includes(search.toLowerCase());
        const matchesCat = !categoryFilter || p.category === categoryFilter;
        return matchesSearch && matchesCat;
    });

    const handleDelete = (product: AdminProductRow) => {
        if (
            !window.confirm(
                `Yakin ingin menghapus "${product.name}"? Jika produk sudah punya riwayat transaksi, produk akan dinonaktifkan (arsip).`,
            )
        ) {
            return;
        }
        setDeletingId(product.id);
        router.delete(`/admin/products/${product.id}`, {
            preserveScroll: true,
            onFinish: () => setDeletingId(null),
        });
    };

    return (
        <AdminLayout title="Produk & Varian">
            {/* Top Action Bar */}
            <div className="flex flex-col justify-between gap-4 border border-dashed border-[#191917]/20 bg-white p-5 sm:flex-row sm:items-center">
                <div className="flex flex-1 flex-wrap items-center gap-3">
                    <div className="flex flex-1 items-center border border-dashed border-[#191917]/30 bg-[#f8f8f7] px-3 py-2 sm:max-w-xs">
                        <Search className="mr-2 h-4 w-4 text-[#191917]/40" />
                        <input
                            type="search"
                            aria-label="Cari produk"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari nama atau slug produk..."
                            className="w-full bg-transparent text-sm text-[#191917] placeholder:text-[#191917]/40 focus:outline-none"
                        />
                    </div>

                    <select
                        aria-label="Filter kategori"
                        value={categoryFilter}
                        onChange={(e) => setCategoryFilter(e.target.value)}
                        className="border border-dashed border-[#191917]/30 bg-[#f8f8f7] px-3 py-2 text-xs uppercase tracking-[0.14em] text-[#191917] focus:border-[#191917] focus:outline-none"
                    >
                        <option value="">Semua Kategori ({products.length})</option>
                        {(Object.keys(CATEGORY_LABELS) as ProductCategory[]).map((cat) => (
                            <option key={cat} value={cat}>
                                {CATEGORY_LABELS[cat]}
                            </option>
                        ))}
                    </select>
                </div>

                <Link
                    href="/admin/products/create"
                    className="inline-flex shrink-0 items-center justify-center gap-2 bg-[#191917] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#191917]/85"
                >
                    <Plus className="h-4 w-4" />
                    Tambah Produk
                </Link>
            </div>

            {/* Product Table */}
            <div className="mt-6 border border-dashed border-[#191917]/20 bg-white">
                {filtered.length === 0 ? (
                    <div className="px-6 py-16 text-center">
                        <p className="font-serif text-2xl text-[#191917]">Tidak ada produk ditemukan.</p>
                        <p className="mt-1 text-sm text-[#191917]/55">
                            Tambahkan produk baru atau ubah kata kunci pencarian.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead className="border-b border-dashed border-[#191917]/20 bg-[#f8f8f7] text-[11px] uppercase tracking-[0.14em] text-[#191917]/55">
                                <tr>
                                    <th className="px-5 py-3.5 font-medium">Produk</th>
                                    <th className="px-4 py-3.5 font-medium">Kategori &amp; Tipe</th>
                                    <th className="px-4 py-3.5 font-medium">Varian &amp; Harga</th>
                                    <th className="px-4 py-3.5 text-right font-medium">Stok Ready</th>
                                    <th className="px-4 py-3.5 font-medium">Status</th>
                                    <th className="px-5 py-3.5 text-right font-medium">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-dashed divide-[#191917]/15">
                                {filtered.map((product) => (
                                    <tr key={product.id} className="align-top hover:bg-[#f8f8f7]/60">
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-2">
                                                <span className="font-serif text-xl text-[#191917]">
                                                    {product.name}
                                                </span>
                                                {product.is_featured && (
                                                    <span className="border border-[#191917]/30 px-1.5 py-0.5 text-[10px] uppercase tracking-[0.12em] text-[#191917]">
                                                        Unggulan
                                                    </span>
                                                )}
                                            </div>
                                            <div className="mt-1 flex items-center gap-2 font-mono text-[11px] text-[#191917]/50">
                                                <span>/{product.slug}</span>
                                                <a
                                                    href={`/products/${product.slug}`}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    aria-label={`Lihat ${product.name} di storefront`}
                                                    className="inline-flex items-center hover:text-[#191917]"
                                                >
                                                    <ExternalLink className="h-3 w-3" />
                                                </a>
                                            </div>
                                        </td>

                                        <td className="px-4 py-4">
                                            <div className="font-medium text-[#191917]">
                                                {CATEGORY_LABELS[product.category]}
                                            </div>
                                            <div className="mt-0.5 text-[11px] text-[#191917]/55">
                                                {ACCOUNT_TYPE_LABELS[product.account_type]} ·{' '}
                                                {product.delivery_type === 'auto' ? 'Auto 24/7' : 'Manual Invite'}
                                            </div>
                                        </td>

                                        <td className="px-4 py-4">
                                            <div className="space-y-1">
                                                {product.variants.map((v) => (
                                                    <div key={v.id} className="flex items-center justify-between gap-4">
                                                        <span
                                                            className={cn(
                                                                'text-[#191917]/80',
                                                                !v.is_active && 'line-through opacity-45',
                                                            )}
                                                        >
                                                            {v.name}
                                                        </span>
                                                        <span className="font-serif text-sm tabular-nums text-[#191917]">
                                                            {formatIdr(v.price_idr)}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        </td>

                                        <td className="px-4 py-4 text-right font-serif text-lg tabular-nums text-[#191917]">
                                            {product.delivery_type === 'manual' ? '∞' : product.total_available_stock}
                                        </td>

                                        <td className="px-4 py-4">
                                            <span
                                                className={cn(
                                                    'inline-block border px-2.5 py-0.5 text-[10px] uppercase tracking-[0.14em]',
                                                    product.is_active
                                                        ? 'border-[#191917] bg-[#191917] text-white'
                                                        : 'border-dashed border-[#191917]/30 bg-[#f3f3f3] text-[#191917]/55',
                                                )}
                                            >
                                                {product.is_active ? 'Aktif' : 'Nonaktif'}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4 text-right">
                                            <div className="inline-flex items-center gap-2">
                                                <Link
                                                    href={`/admin/products/${product.id}/edit`}
                                                    className="inline-flex items-center gap-1.5 border border-[#191917] px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-[#191917] transition-colors hover:bg-[#191917] hover:text-white"
                                                >
                                                    <Pencil className="h-3 w-3" />
                                                    Edit
                                                </Link>
                                                <button
                                                    type="button"
                                                    disabled={deletingId === product.id}
                                                    onClick={() => handleDelete(product)}
                                                    className="inline-flex items-center gap-1.5 border border-dashed border-[#191917]/30 px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-[#191917]/70 transition-colors hover:border-[#191917] hover:bg-[#f3f3f3] hover:text-[#191917] disabled:opacity-40"
                                                >
                                                    <Trash2 className="h-3 w-3" />
                                                    {deletingId === product.id ? '...' : 'Hapus'}
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}
