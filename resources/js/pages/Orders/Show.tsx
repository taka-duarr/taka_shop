import { Link, useForm, usePoll } from '@inertiajs/react';
import { QrCode } from 'lucide-react';
import { CredentialVaultCard } from '../../components/CredentialVaultCard';
import { CtaButton, Eyebrow } from '../../components/EditorialMotion';
import { StoreLayout } from '../../layouts/StoreLayout';
import { cn, formatDate, formatIdr, ORDER_STATUS_META, PAYMENT_METHOD_LABELS } from '../../lib/format';
import type { OrderItemView, OrderStatus, PaymentMethod } from '../../types';

interface OrderShowProps {
    order: {
        id: number;
        invoice_number: string;
        status: OrderStatus;
        payment_method: PaymentMethod;
        payment_reference: string | null;
        coupon_code: string | null;
        subtotal_idr: number;
        discount_idr: number;
        total_idr: number;
        customer_whatsapp: string | null;
        customer_note: string | null;
        expires_at: string | null;
        paid_at: string | null;
        created_at: string;
    };
    items: OrderItemView[];
}

export default function OrderShow({ order, items }: OrderShowProps) {
    const payForm = useForm({});

    usePoll(5000, {}, { autoStart: order.status === 'pending' });

    const simulatePay = (e: React.FormEvent) => {
        e.preventDefault();
        payForm.post(`/orders/${order.invoice_number}/pay`);
    };

    const statusMeta = ORDER_STATUS_META[order.status];

    return (
        <StoreLayout>
            <div className="mx-auto max-w-4xl px-6 pb-24 pt-32 lg:pt-40">
                <Link
                    href="/dashboard"
                    className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#191917]/50 hover:text-[#191917]"
                >
                    ← Ke Brankas Member
                </Link>

                <div className="mt-8 border border-dashed border-[#191917]/25 bg-white p-8">
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-dashed border-[#191917]/20 pb-6">
                        <div>
                            <Eyebrow>Invoice pesanan</Eyebrow>
                            <h1 className="mt-3 font-mono text-3xl font-semibold text-[#191917]">
                                {order.invoice_number}
                            </h1>
                            <p className="mt-1 text-xs text-[#191917]/60">
                                {formatDate(order.created_at)} · {PAYMENT_METHOD_LABELS[order.payment_method]}
                            </p>
                        </div>

                        <span
                            className={cn('border px-3.5 py-1.5 text-xs uppercase tracking-[0.14em]', statusMeta.tone)}
                        >
                            {statusMeta.label}
                        </span>
                    </div>

                    <dl className="mt-6 grid grid-cols-2 gap-6 sm:grid-cols-4">
                        <div>
                            <dt className="text-xs uppercase tracking-[0.18em] text-[#191917]/40">Subtotal</dt>
                            <dd className="mt-1 font-serif text-lg tabular-nums">{formatIdr(order.subtotal_idr)}</dd>
                        </div>
                        <div>
                            <dt className="text-xs uppercase tracking-[0.18em] text-[#191917]/40">
                                Diskon {order.coupon_code ? `(${order.coupon_code})` : ''}
                            </dt>
                            <dd className="mt-1 font-serif text-lg tabular-nums text-[#191917]/70">
                                -{formatIdr(order.discount_idr)}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-xs uppercase tracking-[0.18em] text-[#191917]/40">Total Bayar</dt>
                            <dd className="mt-1 font-serif text-2xl tabular-nums text-[#191917]">
                                {formatIdr(order.total_idr)}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-xs uppercase tracking-[0.18em] text-[#191917]/40">
                                {order.status === 'paid' ? 'Waktu Lunas' : 'Batas Bayar'}
                            </dt>
                            <dd className="mt-1 text-xs text-[#191917]">
                                {order.status === 'paid' ? formatDate(order.paid_at) : formatDate(order.expires_at)}
                            </dd>
                        </div>
                    </dl>
                </div>

                {/* Dark Monochrome Pending Payment Block */}
                {order.status === 'pending' && (
                    <div className="mt-8 grid gap-8 bg-[#191917] p-8 text-white sm:grid-cols-12">
                        <div className="flex flex-col items-center justify-center bg-white p-6 text-[#191917] sm:col-span-5">
                            <QrCode className="h-36 w-36" strokeWidth={1.15} />
                            <div className="mt-3 font-mono text-xs text-[#191917]/60">{order.payment_reference}</div>
                            <div className="mt-1 font-serif text-xl tabular-nums">{formatIdr(order.total_idr)}</div>
                        </div>

                        <div className="flex flex-col justify-between sm:col-span-7">
                            <div>
                                <Eyebrow tone="dark">Stok terkunci 15 menit</Eyebrow>
                                <h2 className="mt-4 font-serif text-3xl text-white">Selesaikan Pembayaran</h2>
                                <p className="mt-3 text-sm leading-relaxed text-white/60">
                                    Halaman ini otomatis memeriksa status pembayaran setiap 5 detik. Begitu lunas,
                                    kredensial akun terenkripsi langsung terbuka di bawah ini.
                                </p>
                            </div>

                            <form onSubmit={simulatePay} className="mt-6 space-y-2">
                                <CtaButton type="submit" tone="dark" disabled={payForm.processing} className="w-full">
                                    {payForm.processing ? 'Mengonfirmasi...' : 'Simulasi Bayar Lunas (Sandbox)'}
                                </CtaButton>
                                <p className="text-[11px] text-white/40">
                                    Mode sandbox lokal untuk menguji auto-delivery &amp; dekripsi Vault secara instan.
                                </p>
                            </form>
                        </div>
                    </div>
                )}

                <section className="mt-12">
                    <div className="mb-6 flex items-baseline justify-between">
                        <h2 className="font-serif text-3xl text-[#191917]">
                            {order.status === 'paid' ? 'Brankas Kredensial' : 'Rincian Item Pesanan'}
                        </h2>
                        {order.status === 'paid' && (
                            <span className="text-xs uppercase tracking-[0.16em] text-[#191917]/50">
                                AES-256-GCM · Terverifikasi
                            </span>
                        )}
                    </div>

                    <div className="space-y-4">
                        {items.map((item) => (
                            <CredentialVaultCard key={item.id} item={item} />
                        ))}
                    </div>
                </section>
            </div>
        </StoreLayout>
    );
}
