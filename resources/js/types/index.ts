export type UserRole = 'customer' | 'admin';

export type ProductCategory = 'streaming' | 'ai_productivity' | 'cloud' | 'design' | 'gaming';
export type DeliveryType = 'auto' | 'manual';
export type AccountType = 'private' | 'sharing' | 'family_invite' | 'voucher';
export type PaymentMethod = 'qris' | 'gopay' | 'ovo' | 'dana' | 'va_bca' | 'balance';
export type OrderStatus = 'pending' | 'paid' | 'expired' | 'cancelled' | 'refunded';
export type IssueType = 'wrong_password' | 'screen_limit' | 'downgraded' | 'other';
export type ClaimStatus = 'open' | 'approved' | 'rejected';

export interface AuthUser {
    id: number;
    name: string;
    email: string;
    whatsapp: string | null;
    role: UserRole;
    balance: number;
}

export interface SharedPageProps {
    name: string;
    auth: {
        user: AuthUser | null;
    };
    status?: string | null;
    cartCount?: number;
    [key: string]: unknown;
}

export interface VariantSummary {
    id: number;
    name: string;
    duration_days: number;
    warranty_days: number;
    price_idr: number;
    original_price_idr: number | null;
    available_stock: number;
}

export interface ProductCard {
    id: number;
    slug: string;
    name: string;
    category: ProductCategory;
    delivery_type: DeliveryType;
    account_type: AccountType;
    tagline: string;
    description: string;
    terms: string;
    activation_guide: string;
    badge: string | null;
    accent_color: string;
    is_featured: boolean;
    starting_price_idr: number;
    total_available_stock: number;
    variants: VariantSummary[];
}

export interface DigitalCredentials {
    login_email: string;
    login_password: string;
    pin: string | null;
    note: string | null;
}

export interface OrderItemView {
    id: number;
    product_name: string;
    variant_name: string;
    delivery_type: DeliveryType;
    unit_price_idr: number;
    warranty_until: string | null;
    service_expires_at: string | null;
    credentials: DigitalCredentials | null;
}
