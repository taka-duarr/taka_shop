import { Link, router, useForm } from '@inertiajs/react';
import { CtaButton, Eyebrow, LineReveal } from '../../components/EditorialMotion';
import { StoreLayout } from '../../layouts/StoreLayout';
import { cn, formatIdr, PAYMENT_METHOD_LABELS } from '../../lib/format';
import type { DeliveryType, PaymentMethod } from '../../types';

interface HydratedCartItem {
    variant_id: number;
    product_slug: string;
    product_name: string;
    variant_name: string;
    delivery_type: DeliveryType;
    unit_price_idr: number;
    quantity: number;
    line_total_idr: number;
    available_stock: number;
    warranty_days: number;
}

interface CartIndexProps {
    items: HydratedCartItem[];
    subtotalIdr: number;
    userBalance: number;
    defaultWhatsapp: string | null;
}

const PAYMENT_OPTIONS: PaymentMethod[] = ['qris', 'gopay', 'ovo', 'dana', 'va_bca', 'balance'];

export default function CartIndex({ items, subtotalIdr, userBalance, defaultWhatsapp }: CartIndexProps) {
    const form = useForm({
        payment_method: 'qris' as PaymentMethod,
        coupon_code: '',
        customer_whatsapp: defaultWhatsapp ?? '',
        customer_note: '',
    });

    const removeItem = (variantId: number) => {
        router.delete(`/cart/items/${variantId}`, { preserveScroll: true });
    };

    const submitCheckout = (e: React.FormEvent) => {
        e.preventDefault();
        form.post('/checkout');
    };

    const hasManualItem = items.some((i) => i.delivery_type === 'manual');
    const formErrors = form.errors as Record<string, string | undefined>;

    return (
        <StoreLayout>
            <div className="mx-auto max-w-[120rem] px-6 pb-24 pt-32 lg:px-12 lg:pt-40">
                <Eyebrow>Checkout</Eyebrow>
                <LineReveal
                    as="h1"
                    lines={['Keranjang belanja.']}
                    className="mt-6 font-serif text-5xl text-[#191917] sm:text-6xl"
                />
                <p className="mt-3 text-base text-[#191917]/60">
                    Stok akun otomatis dikunci eksklusif selama 15 menit setelah invoice dibuat.
                </p>

                {items.length === 0 ? (
                    <div role="status" className="rule-dashed-box mt-12 px-6 py-20 text-center">
                        <h2 className="font-serif text-3xl text-[#191917]">Keranjang masih kosong.</h2>
                        <p className="mt-2 text-sm text-[#191917]/60">
                            Pilih layanan digital dari katalog untuk memulai transaksi.
                        </p>
                        <div className="mt-8">
                            <CtaButton href="/#katalog">Lihat Katalog</CtaButton>
                        </div>
                    </div>
                ) : (
                    <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-12">
                        {/* Items */}
                        <div className="lg:col-span-7">
                            {formErrors.cart && (
                                <div
                                    role="alert"
                                    className="mb-6 border border-[#191917] bg-[#f3f3f3] px-5 py-4 text-sm text-[#191917]"
                                >
                                    {formErrors.cart}
                                </div>
                            )}

                            <div className="divide-y divide-dashed divide-[#191917]/20 border-y border-dashed border-[#191917]/20">
                                {items.map((item) => (
                                    <div key={item.variant_id} className="flex items-start justify-between gap-6 py-7">
                                        <div>
                                            <Link
                                                href={`/products/${item.product_slug}`}
                                                className="font-serif text-2xl text-[#191917] hover:italic"
                                            >
                                                {item.product_name}
                                            </Link>
                                            <div className="mt-1 text-sm text-[#191917]/60">
                                                {item.variant_name} · Qty {item.quantity}
                                            </div>
                                            <div className="mt-2 text-xs uppercase tracking-[0.14em] text-[#191917]/40">
                                                Garansi {item.warranty_days} hari ·{' '}
                                                {item.delivery_type === 'auto'
                                                    ? 'Auto-Delivery Instan'
                                                    : 'Invite Email Manual'}
                                            </div>
                                        </div>

                                        <div className="text-right">
                                            <div className="font-serif text-2xl tabular-nums text-[#191917]">
                                                {formatIdr(item.line_total_idr)}
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => removeItem(item.variant_id)}
                                                className="mt-3 text-xs uppercase tracking-[0.16em] text-[#191917]/50 underline-offset-4 hover:text-[#191917] hover:underline"
                                            >
                                                Hapus
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Checkout Panel */}
                        <form
                            onSubmit={submitCheckout}
                            className="space-y-6 border border-dashed border-[#191917]/25 bg-white p-8 lg:col-span-5"
                        >
                            <h2 className="font-serif text-3xl text-[#191917]">Pembayaran</h2>

                            <div className="space-y-2">
                                <div className="text-xs uppercase tracking-[0.18em] text-[#191917]/50">
                                    Metode Pembayaran
                                </div>
                                {PAYMENT_OPTIONS.map((method) => {
                                    const active = form.data.payment_method === method;
                                    return (
                                        <label
                                            key={method}
                                            className={cn(
                                                'flex cursor-pointer items-center justify-between border px-4 py-3 text-sm transition-colors',
                                                active
                                                    ? 'border-[#191917] bg-[#191917] text-white'
                                                    : 'border-dashed border-[#191917]/20 bg-white text-[#191917] hover:border-[#191917]',
                                            )}
                                        >
                                            <span className="flex items-center gap-3">
                                                <input
                                                    type="radio"
                                                    name="payment_method"
                                                    value={method}
                                                    checked={active}
                                                    onChange={() => form.setData('payment_method', method)}
                                                    className="accent-current"
                                                />
                                                {PAYMENT_METHOD_LABELS[method]}
                                            </span>
                                            {method === 'balance' && (
                                                <span className="font-mono text-xs tabular-nums opacity-80">
                                                    {formatIdr(userBalance)}
                                                </span>
                                            )}
                                        </label>
                                    );
                                })}
                                {formErrors.payment_method && (
                                    <p className="text-xs underline">{formErrors.payment_method}</p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="coupon_code"
                                    className="block text-xs uppercase tracking-[0.18em] text-[#191917]/50"
                                >
                                    Kode Promo (Opsional)
                                </label>
                                <input
                                    id="coupon_code"
                                    type="text"
                                    value={form.data.coupon_code}
                                    onChange={(e) => form.setData('coupon_code', e.target.value)}
                                    placeholder="TAKABARU atau KUMO10K"
                                    className="mt-1.5 w-full border-b border-dashed border-[#191917]/30 bg-transparent py-2 font-mono text-sm uppercase focus:border-[#191917] focus:outline-none"
                                />
                                {formErrors.coupon_code && (
                                    <p className="mt-1 text-xs underline">{formErrors.coupon_code}</p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="customer_whatsapp"
                                    className="block text-xs uppercase tracking-[0.18em] text-[#191917]/50"
                                >
                                    Nomor WhatsApp
                                </label>
                                <input
                                    id="customer_whatsapp"
                                    type="tel"
                                    value={form.data.customer_whatsapp}
                                    onChange={(e) => form.setData('customer_whatsapp', e.target.value)}
                                    placeholder="081234567890"
                                    className="mt-1.5 w-full border-b border-dashed border-[#191917]/30 bg-transparent py-2 text-sm focus:border-[#191917] focus:outline-none"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="customer_note"
                                    className="block text-xs uppercase tracking-[0.18em] text-[#191917]/50"
                                >
                                    Catatan {hasManualItem ? '(Tulis Email Target Invite)' : '(Opsional)'}
                                </label>
                                <textarea
                                    id="customer_note"
                                    rows={2}
                                    value={form.data.customer_note}
                                    onChange={(e) => form.setData('customer_note', e.target.value)}
                                    placeholder={
                                        hasManualItem
                                            ? 'Masukkan email Canva/Family tujuan invite...'
                                            : 'Catatan tambahan jika ada...'
                                    }
                                    className="mt-1.5 w-full border-b border-dashed border-[#191917]/30 bg-transparent py-2 text-sm focus:border-[#191917] focus:outline-none"
                                />
                            </div>

                            <div className="rule-dashed pt-5">
                                <div className="flex items-baseline justify-between">
                                    <span className="text-xs uppercase tracking-[0.18em] text-[#191917]/50">
                                        Subtotal
                                    </span>
                                    <span className="font-serif text-3xl tabular-nums text-[#191917]">
                                        {formatIdr(subtotalIdr)}
                                    </span>
                                </div>
                            </div>

                            <CtaButton type="submit" disabled={form.processing} className="w-full">
                                {form.processing
                                    ? 'Membuat Invoice...'
                                    : form.data.payment_method === 'balance'
                                      ? 'Bayar dengan Saldo'
                                      : 'Buat Invoice & Kunci Stok'}
                            </CtaButton>
                        </form>
                    </div>
                )}
            </div>
        </StoreLayout>
    );
}
