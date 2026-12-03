import { Link } from '@inertiajs/react';
import { AdminLayout } from '../../layouts/AdminLayout';
import { cn, formatDate, formatIdr, ORDER_STATUS_META } from '../../lib/format';
import type { OrderStatus, PaymentMethod } from '../../types';

interface AdminDashboardProps {
    metrics: {
        total_revenue_idr: number;
        paid_orders: number;
        pending_orders: number;
        open_claims: number;
        low_stock_count: number;
    };
    lowStocks: Array<{
        variant_id: number;
        product_name: string;
        variant_name: string;
        available: number;
    }>;
    recentOrders: Array<{
        id: number;
        invoice_number: string;
        buyer_name: string;
        buyer_email: string;
        total_idr: number;
        payment_method: PaymentMethod;
        status: OrderStatus;
        created_at: string;
    }>;
    recentLogs: Array<{
        id: number;
        action: string;
        target_type: string;
        metadata: string | null;
        ip_address: string | null;
        created_at: string;
    }>;
}

export default function AdminDashboard({ metrics, lowStocks, recentOrders, recentLogs }: AdminDashboardProps) {
    return (
        <AdminLayout title="Ringkasan Toko">
            <dl className="grid grid-cols-2 gap-6 border-b border-dashed border-[#191917]/20 pb-8 lg:grid-cols-4">
                <div>
                    <dt className="text-xs uppercase tracking-[0.18em] text-[#191917]/40">Total Omzet Lunas</dt>
                    <dd className="mt-2 font-serif text-3xl tabular-nums text-[#191917]">
                        {formatIdr(metrics.total_revenue_idr)}
                    </dd>
                </div>
                <div>
                    <dt className="text-xs uppercase tracking-[0.18em] text-[#191917]/40">Order Lunas</dt>
                    <dd className="mt-2 font-serif text-3xl tabular-nums text-[#191917]">{metrics.paid_orders}</dd>
                </div>
                <div>
                    <dt className="text-xs uppercase tracking-[0.18em] text-[#191917]/40">Menunggu Bayar</dt>
                    <dd className="mt-2 font-serif text-3xl tabular-nums text-[#191917]">{metrics.pending_orders}</dd>
                </div>
                <div>
                    <dt className="text-xs uppercase tracking-[0.18em] text-[#191917]/40">Tiket Garansi Terbuka</dt>
                    <dd className="mt-2 font-serif text-3xl tabular-nums text-[#191917]">{metrics.open_claims}</dd>
                </div>
            </dl>

            {lowStocks.length > 0 && (
                <div className="mt-8 border border-dashed border-[#191917]/40 bg-[#f3f3f3] p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#191917]">
                            Peringatan Stok Menipis ({lowStocks.length} varian ≤ 3)
                        </span>
                        <Link
                            href="/admin/stocks"
                            className="text-xs uppercase tracking-[0.14em] text-[#191917] underline underline-offset-4"
                        >
                            Isi Vault Stok →
                        </Link>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                        {lowStocks.map((s) => (
                            <span
                                key={s.variant_id}
                                className="border border-dashed border-[#191917]/30 bg-white px-3 py-1.5 text-xs text-[#191917]"
                            >
                                <strong>{s.product_name}</strong> ({s.variant_name}): sisa{' '}
                                <strong>{s.available}</strong>
                            </span>
                        ))}
                    </div>
                </div>
            )}

            <div className="mt-10 grid gap-8 lg:grid-cols-12">
                <div className="border border-dashed border-[#191917]/20 p-6 lg:col-span-7">
                    <div className="flex items-baseline justify-between pb-4">
                        <h2 className="font-serif text-2xl text-[#191917]">Pesanan Terbaru</h2>
                        <Link
                            href="/admin/orders"
                            className="text-xs uppercase tracking-[0.14em] text-[#191917]/60 hover:text-[#191917]"
                        >
                            Semua →
                        </Link>
                    </div>
                    {recentOrders.length === 0 ? (
                        <p className="py-8 text-center text-sm text-[#191917]/50">Belum ada transaksi masuk.</p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                                <thead className="border-b border-dashed border-[#191917]/20 text-[#191917]/50">
                                    <tr>
                                        <th className="py-2 pr-3 font-medium">Invoice</th>
                                        <th className="py-2 pr-3 font-medium">Pembeli</th>
                                        <th className="py-2 pr-3 font-medium">Total</th>
                                        <th className="py-2 font-medium">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-dashed divide-[#191917]/15">
                                    {recentOrders.map((order) => (
                                        <tr key={order.id}>
                                            <td className="py-3 pr-3 font-mono font-semibold">
                                                <Link
                                                    href={`/orders/${order.invoice_number}`}
                                                    className="hover:underline"
                                                >
                                                    {order.invoice_number}
                                                </Link>
                                            </td>
                                            <td className="py-3 pr-3">
                                                <div className="font-medium text-[#191917]">{order.buyer_name}</div>
                                                <div className="text-[11px] text-[#191917]/50">{order.buyer_email}</div>
                                            </td>
                                            <td className="py-3 pr-3 font-serif text-sm tabular-nums">
                                                {formatIdr(order.total_idr)}
                                            </td>
                                            <td className="py-3">
                                                <span
                                                    className={cn(
                                                        'border px-2 py-0.5 text-[10px] uppercase tracking-[0.12em]',
                                                        ORDER_STATUS_META[order.status].tone,
                                                    )}
                                                >
                                                    {ORDER_STATUS_META[order.status].label}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                <div className="border border-dashed border-[#191917]/20 p-6 lg:col-span-5">
                    <h2 className="pb-4 font-serif text-2xl text-[#191917]">Audit Log Sensitif</h2>
                    {recentLogs.length === 0 ? (
                        <p className="py-8 text-center text-sm text-[#191917]/50">Belum ada aktivitas tercatat.</p>
                    ) : (
                        <ul className="divide-y divide-dashed divide-[#191917]/15 text-xs">
                            {recentLogs.map((log) => (
                                <li key={log.id} className="py-3">
                                    <div className="flex items-center justify-between">
                                        <span className="font-mono font-semibold text-[#191917]">{log.action}</span>
                                        <span className="text-[11px] text-[#191917]/50">
                                            {formatDate(log.created_at)}
                                        </span>
                                    </div>
                                    {log.metadata && (
                                        <div className="mt-1 truncate font-mono text-[11px] text-[#191917]/50">
                                            {log.metadata}
                                        </div>
                                    )}
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </AdminLayout>
    );
}
