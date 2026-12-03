import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { AccountType, ClaimStatus, IssueType, OrderStatus, PaymentMethod, ProductCategory } from '../types';

export const EDITORIAL_PLATES = {
    heroPortrait: '/images/plates/hero-workspace.svg',
    vaultPortrait: '/images/plates/vault-security.svg',
    portraitAlt: '/images/plates/chatgpt-plus-pro.svg',
    land1: '/images/plates/google-one-ai-pro.svg',
    land2: '/images/plates/youtube-premium-music.svg',
    land3: '/images/plates/spotify-premium-individual.svg',
    land4: '/images/plates/canva-pro-teams.svg',
    land5: '/images/plates/netflix-uhd-4k.svg',
} as const;

const PRODUCT_PLATE_BY_SLUG: Record<string, { src: string; ratio: '3/2' | '3/4' }> = {
    'google-one-ai-pro': { src: EDITORIAL_PLATES.land1, ratio: '3/2' },
    'youtube-premium-music': { src: EDITORIAL_PLATES.land2, ratio: '3/2' },
    'chatgpt-plus-pro': { src: EDITORIAL_PLATES.portraitAlt, ratio: '3/4' },
    'spotify-premium-individual': { src: EDITORIAL_PLATES.land3, ratio: '3/2' },
    'canva-pro-teams': { src: EDITORIAL_PLATES.land4, ratio: '3/2' },
    'netflix-uhd-4k': { src: EDITORIAL_PLATES.land5, ratio: '3/2' },
};

const PRODUCT_PLATE_ROTATION: Array<{ src: string; ratio: '3/2' | '3/4' }> = [
    { src: EDITORIAL_PLATES.land1, ratio: '3/2' },
    { src: EDITORIAL_PLATES.land2, ratio: '3/2' },
    { src: EDITORIAL_PLATES.portraitAlt, ratio: '3/4' },
    { src: EDITORIAL_PLATES.land3, ratio: '3/2' },
    { src: EDITORIAL_PLATES.land4, ratio: '3/2' },
    { src: EDITORIAL_PLATES.land5, ratio: '3/2' },
];

export function getProductPlate(
    slugOrIndex: string | number,
    fallbackIndex = 0,
): { src: string; ratio: '3/2' | '3/4' } {
    if (typeof slugOrIndex === 'string' && PRODUCT_PLATE_BY_SLUG[slugOrIndex]) {
        return PRODUCT_PLATE_BY_SLUG[slugOrIndex];
    }
    const idx = typeof slugOrIndex === 'number' ? slugOrIndex : fallbackIndex;
    return PRODUCT_PLATE_ROTATION[Math.abs(idx) % PRODUCT_PLATE_ROTATION.length];
}

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function formatIdr(amount: number): string {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(amount);
}

export function formatDate(value?: string | null): string {
    if (!value) return '-';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(date);
}

export function daysRemaining(value?: string | null): number | null {
    if (!value) return null;
    const diff = new Date(value).getTime() - Date.now();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export const CATEGORY_LABELS: Record<ProductCategory, string> = {
    streaming: 'Streaming & Musik',
    ai_productivity: 'AI & Produktivitas',
    cloud: 'Cloud Storage',
    design: 'Desain & Kreatif',
    gaming: 'Gaming',
};

export const ACCOUNT_TYPE_LABELS: Record<AccountType, string> = {
    private: 'Akun Private',
    sharing: 'Akun Sharing',
    family_invite: 'Family / Invite',
    voucher: 'Voucher Kode',
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
    qris: 'QRIS Instan (Semua E-Wallet & Bank)',
    gopay: 'GoPay',
    ovo: 'OVO',
    dana: 'DANA',
    va_bca: 'Virtual Account BCA',
    balance: 'Saldo Taka Shop',
};

export const ORDER_STATUS_META: Record<OrderStatus, { label: string; tone: string }> = {
    pending: {
        label: 'Menunggu Pembayaran',
        tone: 'border-dashed border-[#191917]/40 bg-transparent text-[#191917]',
    },
    paid: {
        label: 'Lunas & Terkirim',
        tone: 'border-[#191917] bg-[#191917] text-white',
    },
    expired: {
        label: 'Kedaluwarsa',
        tone: 'border-[#191917]/20 bg-[#f3f3f3] text-[#191917]/50',
    },
    cancelled: {
        label: 'Dibatalkan',
        tone: 'border-[#191917]/20 bg-[#f3f3f3] text-[#191917]/60',
    },
    refunded: {
        label: 'Dikembalikan',
        tone: 'border-[#191917]/30 bg-white text-[#191917]/70',
    },
};

export const CLAIM_STATUS_META: Record<ClaimStatus, { label: string; tone: string }> = {
    open: {
        label: 'Menunggu Verifikasi',
        tone: 'border-dashed border-[#191917]/40 bg-transparent text-[#191917]',
    },
    approved: {
        label: 'Disetujui & Diganti',
        tone: 'border-[#191917] bg-[#191917] text-white',
    },
    rejected: {
        label: 'Ditolak',
        tone: 'border-[#191917]/25 bg-[#f3f3f3] text-[#191917]/60',
    },
};

export const ISSUE_TYPE_LABELS: Record<IssueType, string> = {
    wrong_password: 'Password / Email Tidak Bisa Login',
    screen_limit: 'Terkena Limit Layar / Perangkat',
    downgraded: 'Langganan Kembali ke Free',
    other: 'Kendala Lainnya',
};
