import { router } from '@inertiajs/react';
import { useState } from 'react';
import { AdminLayout } from '../../layouts/AdminLayout';
import { CLAIM_STATUS_META, cn, formatDate, ISSUE_TYPE_LABELS } from '../../lib/format';
import type { ClaimStatus, IssueType } from '../../types';

interface AdminClaimRow {
    id: number;
    buyer_name: string;
    buyer_email: string;
    product_name: string;
    variant_name: string;
    issue_type: IssueType;
    description: string;
    status: ClaimStatus;
    admin_note: string | null;
    created_at: string;
    resolved_at: string | null;
}

export default function AdminWarranties({ claims }: { claims: AdminClaimRow[] }) {
    const [notes, setNotes] = useState<Record<number, string>>({});

    const resolve = (claimId: number, approve: boolean) => {
        router.post(
            `/admin/warranties/${claimId}/resolve`,
            {
                approve,
                admin_note:
                    notes[claimId] ??
                    (approve
                        ? 'Akun pengganti otomatis telah dikirim ke Brankas Pesanan.'
                        : 'Klaim tidak memenuhi syarat garansi.'),
            },
            { preserveScroll: true },
        );
    };

    return (
        <AdminLayout title="Manajemen Tiket Garansi">
            {claims.length === 0 ? (
                <div className="border border-dashed border-[#191917]/20 px-6 py-16 text-center text-sm text-[#191917]/50">
                    Belum ada tiket klaim garansi yang masuk.
                </div>
            ) : (
                <div className="space-y-4">
                    {claims.map((claim) => (
                        <div key={claim.id} className="border border-dashed border-[#191917]/25 bg-white p-6">
                            <div className="flex flex-wrap items-start justify-between gap-2">
                                <div>
                                    <div className="font-serif text-2xl text-[#191917]">
                                        {claim.product_name}{' '}
                                        <span className="font-sans text-xs uppercase tracking-[0.14em] text-[#191917]/50">
                                            ({claim.variant_name})
                                        </span>
                                    </div>
                                    <div className="mt-1 text-xs text-[#191917]/60">
                                        {claim.buyer_name} ({claim.buyer_email}) · {formatDate(claim.created_at)}
                                    </div>
                                </div>
                                <span
                                    className={cn(
                                        'border px-2.5 py-1 text-[10px] uppercase tracking-[0.14em]',
                                        CLAIM_STATUS_META[claim.status].tone,
                                    )}
                                >
                                    {CLAIM_STATUS_META[claim.status].label}
                                </span>
                            </div>

                            <div className="mt-4 bg-[#f3f3f3] p-4 text-sm">
                                <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#191917]">
                                    {ISSUE_TYPE_LABELS[claim.issue_type]}
                                </div>
                                <p className="mt-1 text-[#191917]/75">{claim.description}</p>
                            </div>

                            {claim.status === 'open' ? (
                                <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
                                    <input
                                        type="text"
                                        aria-label="Catatan penyelesaian admin"
                                        value={notes[claim.id] ?? ''}
                                        onChange={(e) =>
                                            setNotes((prev) => ({
                                                ...prev,
                                                [claim.id]: e.target.value,
                                            }))
                                        }
                                        placeholder="Catatan admin (opsional)..."
                                        className="flex-1 border-b border-dashed border-[#191917]/30 bg-transparent py-2 text-xs focus:border-[#191917] focus:outline-none"
                                    />
                                    <div className="flex gap-2">
                                        <button
                                            type="button"
                                            onClick={() => resolve(claim.id, true)}
                                            className="bg-[#191917] px-4 py-2 text-xs uppercase tracking-[0.14em] text-white hover:bg-[#191917]/85"
                                        >
                                            Approve &amp; Auto-Replace
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => resolve(claim.id, false)}
                                            className="border border-dashed border-[#191917]/40 px-4 py-2 text-xs uppercase tracking-[0.14em] text-[#191917] hover:bg-[#f3f3f3]"
                                        >
                                            Tolak
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                claim.admin_note && (
                                    <div className="mt-3 text-xs text-[#191917]/60">
                                        <strong>Catatan Admin:</strong> {claim.admin_note}
                                    </div>
                                )
                            )}
                        </div>
                    ))}
                </div>
            )}
        </AdminLayout>
    );
}
