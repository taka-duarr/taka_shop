import { router } from '@inertiajs/react';
import { useState } from 'react';
import { CtaButton, Eyebrow, LineReveal } from '../../components/EditorialMotion';
import { StoreLayout } from '../../layouts/StoreLayout';
import { cn, formatDate, formatIdr, ORDER_STATUS_META, PAYMENT_METHOD_LABELS } from '../../lib/format';
import type { OrderStatus, PaymentMethod } from '../../types';

interface TrackedOrder {
    invoice_number: string;
    status: OrderStatus;
    payment_method: PaymentMethod;
    total_idr: number;
    created_at: string;
    paid_at: string | null;
    can_open_vault: boolean;
    items: Array<{
        product_name: string;
        variant_name: string;
        unit_price_idr: number;
    }>;
}

interface TrackOrderProps {
    query: {
        invoice?: string | null;
        email?: string | null;
    };
    order: TrackedOrder | null;
    lookupError: string | null;
}

export default function TrackOrder({ query, order, lookupError }: TrackOrderProps) {
    const [invoice, setInvoice] = useState(query.invoice ?? '');
    const [email, setEmail] = useState(query.email ?? '');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        router.get('/track', { invoice: invoice.trim(), email: email.trim() }, { preserveState: true });
    };

    return (
        <StoreLayout>
            <div className="mx-auto max-w-3xl px-6 pb-24 pt-32 lg:pt-40">
                <Eyebrow>Lacak pesanan</Eyebrow>
                <LineReveal
                    as="h1"
                    lines={['Cek status invoice.']}
                    className="mt-6 font-serif text-5xl text-[#191917] sm:text-6xl"
                />
                <p className="mt-4 max-w-[48ch] text-base text-[#191917]/60">
                    Masukkan nomor invoice dan email akun pemesan untuk memverifikasi status pembayaran secara langsung.
                </p>

                <form
                    onSubmit={handleSubmit}
                    className="mt-12 space-y-6 border border-dashed border-[#191917]/25 bg-white p-8"
                >
                    <div>
                        <label
                            htmlFor="invoice"
                            className="block text-xs uppercase tracking-[0.18em] text-[#191917]/50"
                        >
                            Nomor Invoice
                        </label>
                        <input
                            id="invoice"
                            type="text"
                            required
                            value={invoice}
                            onChange={(e) => setInvoice(e.target.value)}
                            placeholder="TK-..."
                            className="mt-2 w-full border-b border-dashed border-[#191917]/30 bg-transparent py-2.5 font-mono text-base text-[#191917] focus:border-[#191917] focus:outline-none"
                        />
                    </div>

                    <div>
                        <label htmlFor="email" className="block text-xs uppercase tracking-[0.18em] text-[#191917]/50">
                            Email Akun Pemesan
                        </label>
                        <input
                            id="email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="budi@takashop.id (opsional jika sudah login)"
                            className="mt-2 w-full border-b border-dashed border-[#191917]/30 bg-transparent py-2.5 text-base text-[#191917] focus:border-[#191917] focus:outline-none"
                        />
                    </div>

                    <CtaButton type="submit" className="w-full">
                        Cari Pesanan
                    </CtaButton>
                </form>

                {lookupError && (
                    <div
                        role="alert"
                        className="mt-6 border border-[#191917] bg-[#f3f3f3] px-5 py-4 text-sm text-[#191917]"
                    >
                        {lookupError}
                    </div>
                )}

                {order && (
                    <div className="mt-8 border border-dashed border-[#191917]/25 bg-white p-8">
                        <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-dashed border-[#191917]/20 pb-5">
                            <div>
                                <div className="text-xs uppercase tracking-[0.18em] text-[#191917]/40">Invoice</div>
                                <div className="mt-1 font-mono text-xl font-semibold text-[#191917]">
                                    {order.invoice_number}
                                </div>
                            </div>
                            <span
                                className={cn(
                                    'border px-3 py-1 text-xs uppercase tracking-[0.14em]',
                                    ORDER_STATUS_META[order.status].tone,
                                )}
                            >
                                {ORDER_STATUS_META[order.status].label}
                            </span>
                        </div>

                        <dl className="mt-6 grid grid-cols-2 gap-6 text-sm">
                            <div>
                                <dt className="text-xs uppercase tracking-[0.18em] text-[#191917]/40">Metode</dt>
                                <dd className="mt-1 text-[#191917]">{PAYMENT_METHOD_LABELS[order.payment_method]}</dd>
                            </div>
                            <div>
                                <dt className="text-xs uppercase tracking-[0.18em] text-[#191917]/40">Total</dt>
                                <dd className="mt-1 font-serif text-xl tabular-nums text-[#191917]">
                                    {formatIdr(order.total_idr)}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-xs uppercase tracking-[0.18em] text-[#191917]/40">Dibuat</dt>
                                <dd className="mt-1 text-[#191917]">{formatDate(order.created_at)}</dd>
                            </div>
                            <div>
                                <dt className="text-xs uppercase tracking-[0.18em] text-[#191917]/40">Lunas</dt>
                                <dd className="mt-1 text-[#191917]">{formatDate(order.paid_at)}</dd>
                            </div>
                        </dl>

                        <ul className="rule-dashed mt-6 divide-y divide-dashed divide-[#191917]/15 pt-4">
                            {order.items.map((item, idx) => (
                                <li key={idx} className="flex items-center justify-between py-3 text-sm">
                                    <span>
                                        {item.product_name}{' '}
                                        <span className="text-[#191917]/50">({item.variant_name})</span>
                                    </span>
                                    <span className="font-serif text-base tabular-nums">
                                        {formatIdr(item.unit_price_idr)}
                                    </span>
                                </li>
                            ))}
                        </ul>

                        <div className="mt-8">
                            <CtaButton href={order.can_open_vault ? `/orders/${order.invoice_number}` : '/login'}>
                                {order.can_open_vault ? 'Buka Brankas Pesanan' : 'Masuk untuk Buka Brankas'}
                            </CtaButton>
                        </div>
                    </div>
                )}
            </div>
        </StoreLayout>
    );
}
