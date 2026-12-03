import { Form } from '@inertiajs/react';
import { AdminLayout } from '../../layouts/AdminLayout';
import { formatDate, formatIdr } from '../../lib/format';
import type { DeliveryType } from '../../types';

interface VariantStockRow {
    variant_id: number;
    product_name: string;
    variant_name: string;
    delivery_type: DeliveryType;
    price_idr: number;
    available: number;
    reserved: number;
    sold: number;
    replaced: number;
}

interface ImportLog {
    id: number;
    metadata: string | null;
    ip_address: string | null;
    created_at: string;
}

export default function AdminStocks({
    variants,
    importLogs,
}: {
    variants: VariantStockRow[];
    importLogs: ImportLog[];
}) {
    const autoVariants = variants.filter((v) => v.delivery_type === 'auto');

    return (
        <AdminLayout title="Digital Stock Vault">
            <div className="grid gap-8 lg:grid-cols-12">
                <div className="border border-dashed border-[#191917]/25 p-6 lg:col-span-5">
                    <div className="text-xs uppercase tracking-[0.18em] text-[#191917]/50">AES-256-GCM Encryption</div>
                    <h2 className="mt-2 font-serif text-2xl text-[#191917]">Bulk Import Stok Akun</h2>
                    <p className="mt-1 text-xs text-[#191917]/60">
                        Format 1 baris per akun:{' '}
                        <code className="bg-[#f3f3f3] px-1.5 py-0.5 font-mono">email|password|pin|catatan</code>
                    </p>

                    <Form action="/admin/stocks/bulk" method="post" className="mt-6 space-y-5">
                        {({ errors, processing }) => (
                            <>
                                <div>
                                    <label
                                        htmlFor="product_variant_id"
                                        className="block text-xs uppercase tracking-[0.16em] text-[#191917]/50"
                                    >
                                        Varian Produk
                                    </label>
                                    <select
                                        id="product_variant_id"
                                        name="product_variant_id"
                                        required
                                        className="mt-1.5 w-full border-b border-dashed border-[#191917]/30 bg-transparent py-2 text-sm"
                                    >
                                        {autoVariants.map((v) => (
                                            <option key={v.variant_id} value={v.variant_id}>
                                                {v.product_name} — {v.variant_name} (Sisa {v.available})
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label
                                        htmlFor="batch_code"
                                        className="block text-xs uppercase tracking-[0.16em] text-[#191917]/50"
                                    >
                                        Kode Batch
                                    </label>
                                    <input
                                        id="batch_code"
                                        name="batch_code"
                                        required
                                        defaultValue="BATCH-DEC-02"
                                        className="mt-1.5 w-full border-b border-dashed border-[#191917]/30 bg-transparent py-2 font-mono text-sm uppercase"
                                    />
                                </div>

                                <div>
                                    <label
                                        htmlFor="raw_lines"
                                        className="block text-xs uppercase tracking-[0.16em] text-[#191917]/50"
                                    >
                                        Daftar Kredensial
                                    </label>
                                    <textarea
                                        id="raw_lines"
                                        name="raw_lines"
                                        rows={6}
                                        required
                                        placeholder={
                                            'akun1@mail.com|PassKuat123|4521|Profil 1\nakun2@mail.com|PassKuat456|8890|Profil 2'
                                        }
                                        className="mt-2 w-full border border-dashed border-[#191917]/30 bg-[#f3f3f3]/40 p-3 font-mono text-xs focus:border-[#191917] focus:outline-none"
                                    />
                                    {errors.raw_lines && <p className="mt-1 text-xs underline">{errors.raw_lines}</p>}
                                </div>

                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="w-full bg-[#191917] px-5 py-3 text-xs font-medium uppercase tracking-[0.16em] text-white hover:bg-[#191917]/85 disabled:opacity-50"
                                >
                                    {processing ? 'Mengenkripsi...' : 'Enkripsi & Impor ke Vault →'}
                                </button>
                            </>
                        )}
                    </Form>
                </div>

                <div className="space-y-8 lg:col-span-7">
                    <div className="border border-dashed border-[#191917]/20 p-6">
                        <h2 className="pb-4 font-serif text-2xl text-[#191917]">Status Stok per Varian</h2>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                                <thead className="border-b border-dashed border-[#191917]/20 text-[#191917]/50">
                                    <tr>
                                        <th className="py-2 pr-3 font-medium">Produk &amp; Varian</th>
                                        <th className="py-2 pr-3 font-medium">Harga</th>
                                        <th className="py-2 pr-2 text-right font-medium">Ready</th>
                                        <th className="py-2 pr-2 text-right font-medium">Lock</th>
                                        <th className="py-2 pr-2 text-right font-medium">Sold</th>
                                        <th className="py-2 text-right font-medium">Ganti</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-dashed divide-[#191917]/15">
                                    {variants.map((row) => (
                                        <tr key={row.variant_id}>
                                            <td className="py-3 pr-3">
                                                <div className="font-medium text-[#191917]">{row.product_name}</div>
                                                <div className="text-[11px] text-[#191917]/50">{row.variant_name}</div>
                                            </td>
                                            <td className="py-3 pr-3 font-serif text-sm tabular-nums">
                                                {formatIdr(row.price_idr)}
                                            </td>
                                            <td className="py-3 pr-2 text-right font-bold tabular-nums">
                                                {row.delivery_type === 'manual' ? '∞' : row.available}
                                            </td>
                                            <td className="py-3 pr-2 text-right tabular-nums text-[#191917]/60">
                                                {row.reserved}
                                            </td>
                                            <td className="py-3 pr-2 text-right tabular-nums">{row.sold}</td>
                                            <td className="py-3 text-right tabular-nums text-[#191917]/50">
                                                {row.replaced}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {importLogs.length > 0 && (
                        <div className="border border-dashed border-[#191917]/20 p-6">
                            <h3 className="font-serif text-xl text-[#191917]">Riwayat Import Vault</h3>
                            <ul className="mt-4 divide-y divide-dashed divide-[#191917]/15 text-xs">
                                {importLogs.map((log) => (
                                    <li key={log.id} className="flex items-center justify-between py-2.5">
                                        <span className="font-mono text-[#191917]">{log.metadata}</span>
                                        <span className="text-[#191917]/50">{formatDate(log.created_at)}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            </div>
        </AdminLayout>
    );
}
