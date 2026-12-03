import { Check, Copy, Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import { daysRemaining, formatDate } from '../lib/format';
import type { OrderItemView } from '../types';

interface CredentialVaultCardProps {
    item: OrderItemView;
    onClaimWarranty?: (item: OrderItemView) => void;
}

export function CredentialVaultCard({ item, onClaimWarranty }: CredentialVaultCardProps) {
    const [revealed, setRevealed] = useState(false);
    const [copiedField, setCopiedField] = useState<string | null>(null);

    const copyValue = async (field: string, value: string) => {
        try {
            await navigator.clipboard.writeText(value);
            setCopiedField(field);
            window.setTimeout(() => setCopiedField(null), 1800);
        } catch {
            // Clipboard permission unavailable
        }
    };

    const remaining = daysRemaining(item.service_expires_at);

    return (
        <div className="border border-dashed border-[#191917]/20 bg-white p-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-dashed border-[#191917]/20 pb-5">
                <div>
                    <div className="flex flex-wrap items-baseline gap-3">
                        <h3 className="font-serif text-2xl text-[#191917]">{item.product_name}</h3>
                        <span className="text-xs uppercase tracking-[0.16em] text-[#191917]/50">
                            {item.variant_name}
                        </span>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-[#191917]/60">
                        {item.service_expires_at && (
                            <span>
                                Aktif s/d{' '}
                                <strong className="font-medium text-[#191917]">
                                    {formatDate(item.service_expires_at)}
                                </strong>
                                {remaining !== null && remaining > 0 && ` (${remaining} hari lagi)`}
                            </span>
                        )}
                        {item.warranty_until && <span>Garansi s/d {formatDate(item.warranty_until)}</span>}
                    </div>
                </div>

                {onClaimWarranty && (
                    <button
                        type="button"
                        onClick={() => onClaimWarranty(item)}
                        className="border border-dashed border-[#191917]/30 px-4 py-2 text-xs uppercase tracking-[0.14em] text-[#191917] transition-colors hover:border-[#191917] hover:bg-[#191917] hover:text-white"
                    >
                        Klaim Garansi
                    </button>
                )}
            </div>

            {item.credentials ? (
                <div className="mt-5 space-y-4">
                    <div className="flex items-center justify-between">
                        <span className="text-xs uppercase tracking-[0.18em] text-[#191917]/50">
                            Vault Terdekripsi · AES-256-GCM
                        </span>
                        <button
                            type="button"
                            onClick={() => setRevealed((prev) => !prev)}
                            className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-[#191917] underline-offset-4 hover:underline"
                        >
                            {revealed ? (
                                <>
                                    <EyeOff className="h-3.5 w-3.5" />
                                    Sembunyikan
                                </>
                            ) : (
                                <>
                                    <Eye className="h-3.5 w-3.5" />
                                    Tampilkan Sandi
                                </>
                            )}
                        </button>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                        <div className="flex items-center justify-between border border-dashed border-[#191917]/20 bg-[#f3f3f3]/60 px-4 py-3">
                            <div className="min-w-0">
                                <div className="text-[11px] uppercase tracking-[0.18em] text-[#191917]/40">
                                    Email / Username
                                </div>
                                <div className="mt-0.5 truncate font-mono text-sm text-[#191917]">
                                    {item.credentials.login_email}
                                </div>
                            </div>
                            <button
                                type="button"
                                aria-label="Salin email"
                                onClick={() => void copyValue('email', item.credentials!.login_email)}
                                className="ml-3 shrink-0 p-1.5 text-[#191917]/60 hover:text-[#191917]"
                            >
                                {copiedField === 'email' ? (
                                    <Check className="h-4 w-4 text-[#191917]" />
                                ) : (
                                    <Copy className="h-4 w-4" />
                                )}
                            </button>
                        </div>

                        <div className="flex items-center justify-between border border-dashed border-[#191917]/20 bg-[#f3f3f3]/60 px-4 py-3">
                            <div className="min-w-0">
                                <div className="text-[11px] uppercase tracking-[0.18em] text-[#191917]/40">
                                    Password
                                </div>
                                <div className="mt-0.5 truncate font-mono text-sm text-[#191917]">
                                    {revealed ? item.credentials.login_password : '••••••••••••••••'}
                                </div>
                            </div>
                            <button
                                type="button"
                                aria-label="Salin password"
                                onClick={() => void copyValue('password', item.credentials!.login_password)}
                                className="ml-3 shrink-0 p-1.5 text-[#191917]/60 hover:text-[#191917]"
                            >
                                {copiedField === 'password' ? (
                                    <Check className="h-4 w-4 text-[#191917]" />
                                ) : (
                                    <Copy className="h-4 w-4" />
                                )}
                            </button>
                        </div>
                    </div>

                    {(item.credentials.pin || item.credentials.note) && (
                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-[#191917]/20 pt-4 text-xs text-[#191917]/70">
                            <div className="space-y-1">
                                {item.credentials.pin && (
                                    <div>
                                        PIN Profil:{' '}
                                        <span className="font-mono font-semibold text-[#191917]">
                                            {revealed ? item.credentials.pin : '••••'}
                                        </span>
                                    </div>
                                )}
                                {item.credentials.note && <div>{item.credentials.note}</div>}
                            </div>
                            {item.credentials.pin && (
                                <button
                                    type="button"
                                    onClick={() => void copyValue('pin', item.credentials!.pin!)}
                                    className="border border-dashed border-[#191917]/30 px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] text-[#191917] hover:bg-[#191917] hover:text-white"
                                >
                                    {copiedField === 'pin' ? 'Tersalin' : 'Salin PIN'}
                                </button>
                            )}
                        </div>
                    )}
                </div>
            ) : (
                <div className="mt-5 bg-[#f3f3f3] px-4 py-3 text-xs text-[#191917]/60">
                    {item.delivery_type === 'manual'
                        ? 'Produk diproses via undangan email oleh admin (5–15 menit setelah lunas).'
                        : 'Kredensial akun terenkripsi akan otomatis terbuka setelah pembayaran lunas.'}
                </div>
            )}
        </div>
    );
}
