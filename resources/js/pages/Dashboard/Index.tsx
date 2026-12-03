import { Link, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { CredentialVaultCard } from '../../components/CredentialVaultCard';
import { CtaButton, Eyebrow, LineReveal } from '../../components/EditorialMotion';
import { StoreLayout } from '../../layouts/StoreLayout';
import { CLAIM_STATUS_META, cn, formatDate, formatIdr, ISSUE_TYPE_LABELS, ORDER_STATUS_META } from '../../lib/format';
import type { ClaimStatus, IssueType, OrderItemView, OrderStatus, PaymentMethod } from '../../types';

interface DashboardOrder {
    id: number;
    invoice_number: string;
    status: OrderStatus;
    payment_method: PaymentMethod;
    total_idr: number;
    created_at: string;
    paid_at: string | null;
    items: OrderItemView[];
}

interface DashboardClaim {
    id: number;
    order_item_id: number;
    product_name: string;
    variant_name: string;
    issue_type: IssueType;
    description: string;
    status: ClaimStatus;
    admin_note: string | null;
    created_at: string;
}

interface DashboardProps {
    orders: DashboardOrder[];
    claims: DashboardClaim[];
    summary: {
        balance_idr: number;
        active_subscriptions: number;
        total_orders: number;
        open_claims: number;
    };
}

export default function DashboardIndex({ orders, claims, summary }: DashboardProps) {
    const [claimTarget, setClaimTarget] = useState<OrderItemView | null>(null);
    const claimForm = useForm({
        order_item_id: 0,
        issue_type: 'wrong_password' as IssueType,
        description: '',
    });

    const openClaimModal = (item: OrderItemView) => {
        setClaimTarget(item);
        claimForm.setData({
            order_item_id: item.id,
            issue_type: 'wrong_password',
            description: '',
        });
    };

    const submitClaim = (e: React.FormEvent) => {
        e.preventDefault();
        claimForm.post('/warranty-claims', {
            onSuccess: () => {
                setClaimTarget(null);
                claimForm.reset();
            },
        });
    };

    return (
        <StoreLayout>
            <div className="mx-auto max-w-[120rem] px-6 pb-24 pt-32 lg:px-12 lg:pt-40">
                <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
                    <div>
                        <Eyebrow>Member vault</Eyebrow>
                        <LineReveal
                            as="h1"
                            lines={['Brankas & Pesanan.']}
                            className="mt-4 font-serif text-5xl text-[#191917] sm:text-6xl"
                        />
                    </div>
                    <CtaButton href="/#katalog">Belanja Layanan Baru</CtaButton>
                </div>

                {/* Editorial Ledger Summary */}
                <dl className="rule-dashed mt-12 grid grid-cols-2 gap-8 pt-8 lg:grid-cols-4">
                    <div>
                        <dt className="text-xs uppercase tracking-[0.18em] text-[#191917]/40">Saldo Taka</dt>
                        <dd className="mt-2 font-serif text-4xl tabular-nums text-[#191917]">
                            {formatIdr(summary.balance_idr)}
                        </dd>
                    </div>
                    <div>
                        <dt className="text-xs uppercase tracking-[0.18em] text-[#191917]/40">Langganan Aktif</dt>
                        <dd className="mt-2 font-serif text-4xl tabular-nums text-[#191917]">
                            {summary.active_subscriptions}
                        </dd>
                    </div>
                    <div>
                        <dt className="text-xs uppercase tracking-[0.18em] text-[#191917]/40">Total Pesanan</dt>
                        <dd className="mt-2 font-serif text-4xl tabular-nums text-[#191917]">{summary.total_orders}</dd>
                    </div>
                    <div>
                        <dt className="text-xs uppercase tracking-[0.18em] text-[#191917]/40">Tiket Garansi Aktif</dt>
                        <dd className="mt-2 font-serif text-4xl tabular-nums text-[#191917]">{summary.open_claims}</dd>
                    </div>
                </dl>

                {/* Warranty Claim Form */}
                {claimTarget && (
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="claim-title"
                        className="mt-10 border border-[#191917] bg-[#f3f3f3] p-8"
                    >
                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <Eyebrow>Klaim garansi</Eyebrow>
                                <h2 id="claim-title" className="mt-3 font-serif text-3xl text-[#191917]">
                                    {claimTarget.product_name} ({claimTarget.variant_name})
                                </h2>
                            </div>
                            <button
                                type="button"
                                onClick={() => setClaimTarget(null)}
                                className="text-xs uppercase tracking-[0.18em] text-[#191917]/60 hover:text-[#191917]"
                            >
                                Tutup ✕
                            </button>
                        </div>

                        <form onSubmit={submitClaim} className="mt-6 space-y-5">
                            <div>
                                <label
                                    htmlFor="issue_type"
                                    className="block text-xs uppercase tracking-[0.18em] text-[#191917]/50"
                                >
                                    Jenis Kendala
                                </label>
                                <select
                                    id="issue_type"
                                    value={claimForm.data.issue_type}
                                    onChange={(e) => claimForm.setData('issue_type', e.target.value as IssueType)}
                                    className="mt-2 w-full border-b border-dashed border-[#191917]/30 bg-transparent py-2 text-sm text-[#191917] focus:border-[#191917] focus:outline-none"
                                >
                                    {(Object.keys(ISSUE_TYPE_LABELS) as IssueType[]).map((key) => (
                                        <option key={key} value={key}>
                                            {ISSUE_TYPE_LABELS[key]}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label
                                    htmlFor="description"
                                    className="block text-xs uppercase tracking-[0.18em] text-[#191917]/50"
                                >
                                    Detail Kendala
                                </label>
                                <textarea
                                    id="description"
                                    rows={3}
                                    required
                                    value={claimForm.data.description}
                                    onChange={(e) => claimForm.setData('description', e.target.value)}
                                    placeholder="Jelaskan kendala yang dialami (minimal 10 karakter)..."
                                    className="mt-2 w-full border-b border-dashed border-[#191917]/30 bg-transparent py-2 text-sm text-[#191917] focus:border-[#191917] focus:outline-none"
                                />
                                {(claimForm.errors.description || claimForm.errors.order_item_id) && (
                                    <p className="mt-1 text-xs underline">
                                        {claimForm.errors.description ?? claimForm.errors.order_item_id}
                                    </p>
                                )}
                            </div>

                            <div className="flex justify-end gap-3">
                                <CtaButton variant="ghost" onClick={() => setClaimTarget(null)}>
                                    Batal
                                </CtaButton>
                                <CtaButton type="submit" disabled={claimForm.processing}>
                                    {claimForm.processing ? 'Mengirim...' : 'Kirim Tiket'}
                                </CtaButton>
                            </div>
                        </form>
                    </div>
                )}

                {/* Orders */}
                <section className="rule-dashed mt-16 pt-12">
                    <h2 className="font-serif text-3xl text-[#191917]">Riwayat Pesanan &amp; Kredensial</h2>

                    {orders.length === 0 ? (
                        <div className="rule-dashed-box mt-8 px-6 py-16 text-center text-sm text-[#191917]/60">
                            Belum ada pesanan. Mulai pilih layanan digital di katalog.
                        </div>
                    ) : (
                        <div className="mt-8 space-y-10">
                            {orders.map((order) => (
                                <div key={order.id} className="bg-[#f3f3f3] p-6 sm:p-8">
                                    <div className="flex flex-wrap items-baseline justify-between gap-4 pb-6">
                                        <div>
                                            <Link
                                                href={`/orders/${order.invoice_number}`}
                                                className="font-mono text-lg font-semibold text-[#191917] hover:underline"
                                            >
                                                {order.invoice_number}
                                            </Link>
                                            <span className="ml-4 text-xs text-[#191917]/50">
                                                {formatDate(order.created_at)}
                                            </span>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-4">
                                            <span className="font-serif text-xl tabular-nums text-[#191917]">
                                                {formatIdr(order.total_idr)}
                                            </span>
                                            <span
                                                className={cn(
                                                    'border px-3 py-1 text-[11px] uppercase tracking-[0.14em]',
                                                    ORDER_STATUS_META[order.status].tone,
                                                )}
                                            >
                                                {ORDER_STATUS_META[order.status].label}
                                            </span>
                                            <Link
                                                href={`/orders/${order.invoice_number}`}
                                                className="text-xs uppercase tracking-[0.14em] text-[#191917] underline underline-offset-4"
                                            >
                                                Detail →
                                            </Link>
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        {order.items.map((item) => (
                                            <CredentialVaultCard
                                                key={item.id}
                                                item={item}
                                                onClaimWarranty={order.status === 'paid' ? openClaimModal : undefined}
                                            />
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                {/* Warranty Claims */}
                {claims.length > 0 && (
                    <section className="rule-dashed mt-16 pt-12">
                        <h2 className="font-serif text-3xl text-[#191917]">Riwayat Tiket Garansi</h2>
                        <div className="mt-6 divide-y divide-dashed divide-[#191917]/20 border-y border-dashed border-[#191917]/20">
                            {claims.map((claim) => (
                                <div key={claim.id} className="py-6">
                                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                                        <div>
                                            <span className="font-serif text-xl text-[#191917]">
                                                {claim.product_name}
                                            </span>{' '}
                                            <span className="text-xs uppercase tracking-[0.14em] text-[#191917]/50">
                                                ({claim.variant_name}) · {ISSUE_TYPE_LABELS[claim.issue_type]}
                                            </span>
                                        </div>
                                        <span
                                            className={cn(
                                                'border px-3 py-1 text-[11px] uppercase tracking-[0.14em]',
                                                CLAIM_STATUS_META[claim.status].tone,
                                            )}
                                        >
                                            {CLAIM_STATUS_META[claim.status].label}
                                        </span>
                                    </div>
                                    <p className="mt-2 text-sm text-[#191917]/60">{claim.description}</p>
                                    {claim.admin_note && (
                                        <p className="mt-2 bg-[#f3f3f3] px-4 py-2.5 text-xs text-[#191917]">
                                            <strong>Catatan Admin:</strong> {claim.admin_note}
                                        </p>
                                    )}
                                </div>
                            ))}
                        </div>
                    </section>
                )}
            </div>
        </StoreLayout>
    );
}
