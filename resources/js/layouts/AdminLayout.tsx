import { Link, usePage } from '@inertiajs/react';
import {
    KeyRound,
    LayoutDashboard,
    LogOut,
    Menu,
    Package,
    ReceiptText,
    ShieldAlert,
    Store,
    TicketPercent,
    User,
    X,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { cn } from '../lib/format';
import type { SharedPageProps } from '../types';

const NAV_ITEMS = [
    { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/admin/products', label: 'Produk & Varian', icon: Package },
    { href: '/admin/stocks', label: 'Vault Stok', icon: KeyRound },
    { href: '/admin/orders', label: 'Pesanan', icon: ReceiptText },
    { href: '/admin/warranties', label: 'Klaim Garansi', icon: ShieldAlert },
    { href: '/admin/coupons', label: 'Kupon Promo', icon: TicketPercent },
];

export function AdminLayout({ title, children }: { title: string; children: ReactNode }) {
    const page = usePage<SharedPageProps>();
    const { auth } = page.props;
    const currentUrl = page.url.split('?')[0];
    const toast = page.flash?.toast;
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const renderSidebarContent = () => (
        <div className="flex h-full flex-col bg-[#191917] text-white">
            {/* Brand */}
            <div className="flex h-16 shrink-0 items-center justify-between border-b border-dashed border-white/15 px-5">
                <Link href="/admin" className="inline-flex items-center gap-3">
                    <span aria-hidden="true" className="block h-2.5 w-2.5 rotate-45 border border-white" />
                    <div className="leading-none">
                        <span className="font-serif text-xl italic lowercase tracking-[0.04em]">taka shop</span>
                        <span className="mt-0.5 block text-[10px] uppercase tracking-[0.18em] text-white/45">
                            Admin Panel
                        </span>
                    </div>
                </Link>

                <button
                    type="button"
                    aria-label="Tutup sidebar"
                    onClick={() => setSidebarOpen(false)}
                    className="p-1.5 text-white/60 hover:text-white md:hidden"
                >
                    <X className="h-5 w-5" />
                </button>
            </div>

            {/* Navigation */}
            <div className="flex-1 overflow-y-auto px-3 py-5">
                <div className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/35">
                    Menu Utama
                </div>
                <nav aria-label="Navigasi admin" className="space-y-1">
                    {NAV_ITEMS.map((item) => {
                        const Icon = item.icon;
                        const active =
                            item.href === '/admin' ? currentUrl === '/admin' : currentUrl.startsWith(item.href);

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setSidebarOpen(false)}
                                className={cn(
                                    'flex items-center gap-3 px-3 py-2.5 text-sm font-medium transition-colors',
                                    active
                                        ? 'bg-white text-[#191917]'
                                        : 'text-white/70 hover:bg-white/10 hover:text-white',
                                )}
                            >
                                <Icon className="h-4 w-4 shrink-0" />
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>

                <div className="mt-7 border-t border-dashed border-white/15 pt-5">
                    <div className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/35">
                        Pintasan Toko
                    </div>
                    <div className="space-y-1">
                        <Link
                            href="/"
                            className="flex items-center gap-3 px-3 py-2.5 text-sm text-white/65 transition-colors hover:bg-white/10 hover:text-white"
                        >
                            <Store className="h-4 w-4 shrink-0" />
                            <span>Lihat Storefront</span>
                        </Link>
                        <Link
                            href="/dashboard"
                            className="flex items-center gap-3 px-3 py-2.5 text-sm text-white/65 transition-colors hover:bg-white/10 hover:text-white"
                        >
                            <User className="h-4 w-4 shrink-0" />
                            <span>Brankas Member</span>
                        </Link>
                    </div>
                </div>
            </div>

            {/* Admin Profile & Logout */}
            <div className="shrink-0 border-t border-dashed border-white/15 p-4">
                {auth.user && (
                    <div className="mb-3 px-2">
                        <div className="truncate text-sm font-medium text-white">{auth.user.name}</div>
                        <div className="truncate font-mono text-[11px] text-white/50">{auth.user.email}</div>
                    </div>
                )}
                <Link
                    href="/logout"
                    method="post"
                    as="button"
                    className="flex w-full items-center justify-center gap-2 border border-dashed border-white/25 px-3 py-2 text-xs font-medium uppercase tracking-[0.16em] text-white/80 transition-colors hover:border-white hover:bg-white hover:text-[#191917]"
                >
                    <LogOut className="h-3.5 w-3.5" />
                    Logout
                </Link>
            </div>
        </div>
    );

    return (
        <div className="flex min-h-screen bg-[#f8f8f7] text-[#191917]">
            {/* Classic Sticky Left Sidebar (Desktop & Tablet >= 768px) */}
            <aside className="hidden md:sticky md:top-0 md:block md:h-screen md:w-64 md:shrink-0">
                {renderSidebarContent()}
            </aside>

            {/* Mobile Slide-Over Sidebar Drawer (< 768px) */}
            {sidebarOpen && (
                <div className="fixed inset-0 z-50 flex md:hidden">
                    <div
                        aria-hidden="true"
                        onClick={() => setSidebarOpen(false)}
                        className="fixed inset-0 bg-[#191917]/60 backdrop-blur-xs"
                    />
                    <aside className="relative z-10 h-full w-64 shrink-0">{renderSidebarContent()}</aside>
                </div>
            )}

            {/* Main Content Area */}
            <div className="flex min-w-0 flex-1 flex-col">
                <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-dashed border-[#191917]/15 bg-white/95 px-5 backdrop-blur-md lg:px-8">
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            aria-label="Buka sidebar menu"
                            onClick={() => setSidebarOpen(true)}
                            className="border border-dashed border-[#191917]/25 p-2 text-[#191917] hover:border-[#191917] md:hidden"
                        >
                            <Menu className="h-4 w-4" />
                        </button>
                        <h1 className="font-serif text-2xl text-[#191917] sm:text-3xl">{title}</h1>
                    </div>

                    <Link
                        href="/"
                        className="border border-dashed border-[#191917]/25 px-3 py-1.5 text-xs font-medium uppercase tracking-[0.14em] text-[#191917] transition-colors hover:border-[#191917] hover:bg-[#191917] hover:text-white"
                    >
                        Storefront →
                    </Link>
                </header>

                {typeof toast === 'string' && (
                    <div
                        role="status"
                        className="border-b border-dashed border-[#191917]/20 bg-[#191917] px-5 py-3 text-sm text-white lg:px-8"
                    >
                        {toast}
                    </div>
                )}

                <main className="mx-auto w-full max-w-6xl flex-1 p-5 lg:p-8">{children}</main>
            </div>
        </div>
    );
}
