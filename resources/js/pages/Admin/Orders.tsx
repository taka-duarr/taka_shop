import { Link, router } from '@inertiajs/react';
import { AdminLayout } from '../../layouts/AdminLayout';
import { cn, formatDate, formatIdr, ORDER_STATUS_META, PAYMENT_METHOD_LABELS } from '../../lib/format';
import type { OrderStatus, PaymentMethod } from '../../types';

interface AdminOrderRow {
    id: number;
    invoice_number: string;
    buyer_name: string;
    buyer_email: string;
    customer_whatsapp: string | null;
    total_idr: number;
    payment_method: PaymentMethod;
    status: OrderStatus;
    item_count: number;
    created_at: string;
    paid_at: string | null;
}

export default function AdminOrders({ orders }: { orders: AdminOrderRow[] }) {
    const confirmPayment = (invoice: string) => {
        router.post(`/admin/orders/${invoice}/confirm`, {}, { preserveScroll: true });
    };

    return (
        <AdminLayout title="Manajemen Pesanan">
            <div className="border border-dashed border-[#191917]/20 p-6">
                {orders.length === 0 ? (
                    <p className="py-12 text-center text-sm text-[#191917]/50">Belum ada pesanan tercatat.</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead className="border-b border-dashed border-[#191917]/20 text-[#191917]/50">
                                <tr>
                                    <th className="py-3 pr-3 font-medium">Invoice</th>
                                    <th className="py-3 pr-3 font-medium">Pembeli</th>
                                    <th className="py-3 pr-3 font-medium">Metode</th>
                                    <th className="py-3 pr-3 font-medium">Total</th>
                                    <th className="py-3 pr-3 font-medium">Status</th>
                                    <th className="py-3 text-right font-medium">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-dashed divide-[#191917]/15">
                                {orders.map((order) => (
                                    <tr key={order.id}>
                                        <td className="py-3.5 pr-3">
                                            <Link
                                                href={`/orders/${order.invoice_number}`}
                                                className="font-mono font-semibold text-[#191917] hover:underline"
                                            >
                                                {order.invoice_number}
                                            </Link>
                                            <div className="text-[11px] text-[#191917]/50">
                                                {formatDate(order.created_at)} · {order.item_count} item
                                            </div>
                                        </td>
                                        <td className="py-3.5 pr-3">
                                            <div className="font-medium text-[#191917]">{order.buyer_name}</div>
                                            <div className="text-[11px] text-[#191917]/50">
                                                {order.buyer_email}
                                                {order.customer_whatsapp ? ` · ${order.customer_whatsapp}` : ''}
                                            </div>
                                        </td>
                                        <td className="py-3.5 pr-3 text-[#191917]/60">
                                            {PAYMENT_METHOD_LABELS[order.payment_method]}
                                        </td>
                                        <td className="py-3.5 pr-3 font-serif text-sm tabular-nums">
                                            {formatIdr(order.total_idr)}
                                        </td>
                                        <td className="py-3.5 pr-3">
                                            <span
                                                className={cn(
                                                    'border px-2.5 py-0.5 text-[10px] uppercase tracking-[0.12em]',
                                                    ORDER_STATUS_META[order.status].tone,
                                                )}
                                            >
                                                {ORDER_STATUS_META[order.status].label}
                                            </span>
                                        </td>
                                        <td className="py-3.5 text-right">
                                            {order.status === 'pending' ? (
                                                <button
                                                    type="button"
                                                    onClick={() => confirmPayment(order.invoice_number)}
                                                    className="bg-[#191917] px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] text-white hover:bg-[#191917]/85"
                                                >
                                                    Konfirmasi Lunas
                                                </button>
                                            ) : (
                                                <Link
                                                    href={`/orders/${order.invoice_number}`}
                                                    className="text-xs uppercase tracking-[0.14em] underline underline-offset-4"
                                                >
                                                    Lihat →
                                                </Link>
                                            )}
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
