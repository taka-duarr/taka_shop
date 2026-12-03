import { Link, router, usePage } from '@inertiajs/react';
import Lenis from 'lenis';
import type { ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';
import { Reveal } from '../components/EditorialMotion';
import { cn } from '../lib/format';
import type { SharedPageProps } from '../types';

export function StoreLayout({ children }: { children: ReactNode }) {
    const page = usePage<SharedPageProps>();
    const { auth, cartCount = 0 } = page.props;
    const toast = page.flash?.toast;
    const [menuOpen, setMenuOpen] = useState(false);
    const lenisRef = useRef<Lenis | null>(null);
    const progressRef = useRef<HTMLDivElement | null>(null);

    // Initialize Lenis smooth scroll & sync parallax + top hairline progress bar
    useEffect(() => {
        const lenis = new Lenis({
            smoothWheel: true,
            lerp: 0.085,
        });
        lenisRef.current = lenis;

        lenis.on('scroll', () => {
            window.dispatchEvent(new Event('lenis:scroll'));
            if (progressRef.current) {
                const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
                const pct = Math.min(1, Math.max(0, window.scrollY / max));
                progressRef.current.style.transform = `scaleX(${pct})`;
            }
        });

        const onAnchorClick = (event: MouseEvent) => {
            const anchor = (event.target as HTMLElement | null)?.closest('a[href^="#"]');
            if (!anchor) return;
            const hash = anchor.getAttribute('href');
            if (!hash || hash === '#') return;
            const target = document.querySelector<HTMLElement>(hash);
            if (!target) return;
            event.preventDefault();
            lenis.scrollTo(target, { offset: -84, duration: 1.05 });
        };
        document.addEventListener('click', onAnchorClick);

        let rafId = 0;
        const raf = (time: number) => {
            lenis.raf(time);
            rafId = window.requestAnimationFrame(raf);
        };
        rafId = window.requestAnimationFrame(raf);

        return () => {
            document.removeEventListener('click', onAnchorClick);
            window.cancelAnimationFrame(rafId);
            lenis.destroy();
            lenisRef.current = null;
        };
    }, []);

    // Lock scroll when Modal Menu is open
    useEffect(() => {
        const html = document.documentElement;
        if (menuOpen) {
            lenisRef.current?.stop();
            html.style.overflow = 'hidden';
            html.style.height = '100%';
            html.style.position = 'relative';
        } else {
            lenisRef.current?.start();
            html.style.overflow = '';
            html.style.height = '';
            html.style.position = '';
        }

        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setMenuOpen(false);
        };
        window.addEventListener('keydown', onKeyDown);
        return () => {
            window.removeEventListener('keydown', onKeyDown);
            html.style.overflow = '';
            html.style.height = '';
            html.style.position = '';
        };
    }, [menuOpen]);

    const menuItems = [
        { label: 'Katalog', href: '/#katalog' },
        { label: 'Alur Pemesanan', href: '/#proses' },
        { label: 'FAQ', href: '/#faq' },
        { label: 'Lacak Invoice', href: '/track' },
        ...(auth.user
            ? [
                  { label: 'Brankas Saya', href: '/dashboard' },
                  { label: `Keranjang (${cartCount})`, href: '/cart' },
                  ...(auth.user.role === 'admin' ? [{ label: 'Admin Panel', href: '/admin' }] : []),
              ]
            : []),
    ];

    const scrollToSection = (selector: string) => {
        const html = document.documentElement;
        html.style.overflow = '';
        html.style.height = '';
        html.style.position = '';
        lenisRef.current?.start();

        window.requestAnimationFrame(() => {
            const target = document.querySelector<HTMLElement>(selector);
            if (!target) return;
            if (lenisRef.current) {
                lenisRef.current.scrollTo(target, { offset: -84, duration: 1.05 });
            } else {
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    };

    const handleMenuNavigate = (href: string) => {
        setMenuOpen(false);
        if (href.startsWith('/#') && window.location.pathname === '/') {
            scrollToSection(href.slice(1));
            return;
        }
        router.visit(href);
    };

    return (
        <div className="flex min-h-screen flex-col bg-white text-[#191917]">
            {/* 2px Scroll progress hairline */}
            <div
                ref={progressRef}
                aria-hidden="true"
                style={{ transform: 'scaleX(0)', transformOrigin: 'left' }}
                className="pointer-events-none fixed inset-x-0 top-0 z-[55] h-[2px] bg-[#191917]"
            />

            {/* Clean frosted monochrome header with single hamburger menu toggle */}
            <header className="fixed inset-x-0 top-0 z-50 border-b border-dashed border-[#191917]/15 bg-white/95 text-[#191917] backdrop-blur-md">
                <div className="mx-auto grid max-w-[120rem] grid-cols-2 items-center px-6 py-4 lg:grid-cols-3 lg:px-12">
                    <div className="hidden lg:block">
                        <p className="text-sm font-medium tracking-[-0.02em] text-[#191917]">
                            Digital &amp; Subscription Vault
                        </p>
                        <p className="text-[11px] uppercase tracking-[0.16em] text-[#191917]/50">
                            Auto · Encrypted · Verified
                        </p>
                    </div>

                    <Link
                        href="/"
                        onClick={(e) => {
                            if (window.location.pathname === '/') {
                                e.preventDefault();
                                scrollToSection('#top');
                            }
                        }}
                        className="inline-flex items-center gap-3 justify-self-start lg:justify-self-center"
                    >
                        <span aria-hidden="true" className="block h-2.5 w-2.5 rotate-45 border border-[#191917]" />
                        <span className="font-serif text-xl italic lowercase tracking-[0.04em] text-[#191917]">
                            taka shop
                        </span>
                    </Link>

                    <div className="flex items-center justify-self-end">
                        <button
                            type="button"
                            onClick={() => setMenuOpen(true)}
                            aria-label="Buka menu navigasi"
                            aria-expanded={menuOpen}
                            className="inline-flex items-center gap-3 border border-dashed border-transparent px-3 py-2 transition-colors hover:border-[#191917]/25"
                        >
                            <span className="text-xs font-medium uppercase tracking-[0.18em] text-[#191917]">Menu</span>
                            <span className="flex flex-col gap-1.5" aria-hidden="true">
                                <span className="block h-[1.5px] w-6 bg-[#191917]" />
                                <span className="block h-[1.5px] w-6 bg-[#191917]" />
                            </span>
                        </button>
                    </div>
                </div>
            </header>

            {/* Full-screen Modal Menu growing down from top edge */}
            <div
                aria-hidden={!menuOpen}
                className={cn(
                    'fixed inset-0 z-[60] text-white transition-opacity duration-300',
                    menuOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0',
                )}
            >
                <div
                    style={{
                        transformOrigin: 'top',
                        transform: menuOpen ? 'scaleY(1)' : 'scaleY(0)',
                        transition: 'transform 600ms cubic-bezier(0.16, 1, 0.3, 1)',
                    }}
                    className="absolute inset-0 bg-[#191917]"
                />

                <div className="relative mx-auto flex h-full max-w-[120rem] flex-col px-6 pb-10 pt-6 lg:px-12">
                    <div className="flex items-center justify-between">
                        <span className="text-xs uppercase tracking-[0.28em] text-white/30">Menu</span>
                        <button
                            type="button"
                            onClick={() => setMenuOpen(false)}
                            className="text-xs uppercase tracking-[0.18em] text-white transition-colors hover:text-white/60"
                        >
                            Close ✕
                        </button>
                    </div>

                    <nav aria-label="Menu layar penuh" className="flex flex-1 flex-col justify-center gap-2">
                        {menuItems.map((item, idx) => (
                            <button
                                key={item.href}
                                type="button"
                                onClick={() => handleMenuNavigate(item.href)}
                                style={{
                                    opacity: menuOpen ? 1 : 0,
                                    transform: menuOpen ? 'translate3d(0,0,0)' : 'translate3d(0,1.5rem,0)',
                                    transition:
                                        'opacity 620ms cubic-bezier(0.16,1,0.3,1), transform 620ms cubic-bezier(0.16,1,0.3,1)',
                                    transitionDelay: menuOpen ? `${180 + idx * 70}ms` : '0ms',
                                }}
                                className="group flex items-baseline gap-5 text-left"
                            >
                                <span className="w-8 font-serif text-sm text-white/60">
                                    {String(idx + 1).padStart(2, '0')}
                                </span>
                                <span className="font-serif text-5xl text-white transition-all group-hover:italic sm:text-6xl lg:text-7xl">
                                    {item.label}
                                </span>
                            </button>
                        ))}

                        {!auth.user && (
                            <div
                                style={{
                                    opacity: menuOpen ? 1 : 0,
                                    transform: menuOpen ? 'translate3d(0,0,0)' : 'translate3d(0,1.5rem,0)',
                                    transition:
                                        'opacity 620ms cubic-bezier(0.16,1,0.3,1), transform 620ms cubic-bezier(0.16,1,0.3,1)',
                                    transitionDelay: menuOpen ? `${180 + menuItems.length * 70}ms` : '0ms',
                                }}
                                className="mt-4 flex items-center gap-5 border-t border-dashed border-white/20 pt-5"
                            >
                                <span className="w-8 font-serif text-sm text-white/60">
                                    {String(menuItems.length + 1).padStart(2, '0')}
                                </span>
                                <div className="inline-flex items-center border border-white/40">
                                    <button
                                        type="button"
                                        onClick={() => handleMenuNavigate('/login')}
                                        className="px-6 py-2.5 font-serif text-2xl text-white transition-colors hover:bg-white hover:text-[#191917] sm:text-3xl"
                                    >
                                        Login
                                    </button>
                                    <span aria-hidden="true" className="h-8 w-px bg-white/30" />
                                    <button
                                        type="button"
                                        onClick={() => handleMenuNavigate('/register')}
                                        className="bg-white px-6 py-2.5 font-serif text-2xl text-[#191917] transition-colors hover:bg-white/85 sm:text-3xl"
                                    >
                                        Register
                                    </button>
                                </div>
                            </div>
                        )}
                    </nav>

                    <div
                        style={{
                            opacity: menuOpen ? 1 : 0,
                            transition: 'opacity 600ms cubic-bezier(0.16,1,0.3,1)',
                            transitionDelay: menuOpen ? '520ms' : '0ms',
                        }}
                        className="rule-dashed-dark flex flex-col justify-between gap-6 pt-8 sm:flex-row sm:items-end"
                    >
                        <div>
                            <a
                                href="mailto:support@takashop.id"
                                className="block text-lg text-white hover:text-white/70"
                            >
                                support@takashop.id
                            </a>
                            <p className="mt-1 text-sm text-white/60">Indonesia · Auto-Delivery 24/7</p>
                        </div>

                        <div className="flex flex-wrap items-center gap-6 text-sm uppercase tracking-[0.16em] text-white/60">
                            {auth.user && (
                                <Link
                                    href="/logout"
                                    method="post"
                                    as="button"
                                    onClick={() => setMenuOpen(false)}
                                    className="text-white hover:text-white/60"
                                >
                                    Keluar ({auth.user.name})
                                </Link>
                            )}
                            <a
                                href="https://instagram.com"
                                target="_blank"
                                rel="noreferrer noopener"
                                className="hover:text-white"
                            >
                                Instagram
                            </a>
                            <a
                                href="https://t.me"
                                target="_blank"
                                rel="noreferrer noopener"
                                className="hover:text-white"
                            >
                                Telegram
                            </a>
                        </div>
                    </div>
                </div>
            </div>

            {/* Monochrome Flash Toast */}
            {typeof toast === 'string' && (
                <div
                    role="status"
                    className="fixed bottom-6 right-6 z-40 max-w-md border border-white/20 bg-[#191917] px-5 py-3.5 text-sm text-white"
                >
                    {toast}
                </div>
            )}

            <main className="flex-1">{children}</main>

            {/* Editorial Dark Footer */}
            <footer className="bg-[#191917] px-6 pb-12 pt-24 text-white lg:px-12">
                <div className="mx-auto max-w-[120rem]">
                    <div className="grid grid-cols-1 gap-16 lg:grid-cols-12 lg:gap-12">
                        <Reveal className="lg:col-span-5">
                            <Link href="/" className="inline-flex items-center gap-3">
                                <span aria-hidden="true" className="block h-2.5 w-2.5 rotate-45 border border-white" />
                                <span className="font-serif text-lg italic lowercase tracking-[0.04em]">taka shop</span>
                            </Link>
                            <p className="mt-6 max-w-[28ch] font-serif text-2xl italic text-white/60">
                                Akses premium, instan &amp; terenkripsi.
                            </p>
                            <a
                                href="mailto:support@takashop.id"
                                className="mt-8 inline-block text-sm uppercase tracking-[0.16em] text-white transition-colors hover:text-white/60"
                            >
                                support@takashop.id
                            </a>
                        </Reveal>

                        <div className="lg:col-span-2">
                            <p className="text-xs uppercase tracking-[0.18em] text-white/30">Jelajah</p>
                            <ul className="mt-6 space-y-3 text-base text-white/60">
                                <li>
                                    <Link href="/#katalog" className="hover:text-white">
                                        Katalog
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/#proses" className="hover:text-white">
                                        Proses
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/#paket" className="hover:text-white">
                                        Paket Populer
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/track" className="hover:text-white">
                                        Lacak Invoice
                                    </Link>
                                </li>
                            </ul>
                        </div>

                        <div className="lg:col-span-2">
                            <p className="text-xs uppercase tracking-[0.18em] text-white/30">Akun</p>
                            <ul className="mt-6 space-y-3 text-base text-white/60">
                                <li>
                                    <Link href="/dashboard" className="hover:text-white">
                                        Brankas Akun
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/cart" className="hover:text-white">
                                        Keranjang
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/login" className="hover:text-white">
                                        Login
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/register" className="hover:text-white">
                                        Register
                                    </Link>
                                </li>
                            </ul>
                        </div>

                        <div className="lg:col-span-3">
                            <p className="text-xs uppercase tracking-[0.18em] text-white/30">Kanal</p>
                            <ul className="mt-6 space-y-3 text-base text-white/60">
                                <li>
                                    <a
                                        href="https://instagram.com"
                                        target="_blank"
                                        rel="noreferrer noopener"
                                        className="hover:text-white"
                                    >
                                        Instagram
                                    </a>
                                </li>
                                <li>
                                    <a
                                        href="https://t.me"
                                        target="_blank"
                                        rel="noreferrer noopener"
                                        className="hover:text-white"
                                    >
                                        Telegram Channel
                                    </a>
                                </li>
                                <li>
                                    <a
                                        href="https://wa.me"
                                        target="_blank"
                                        rel="noreferrer noopener"
                                        className="hover:text-white"
                                    >
                                        WhatsApp CS
                                    </a>
                                </li>
                            </ul>
                        </div>
                    </div>

                    {/* Giant 18vw Satoshi Black wordmark */}
                    <Reveal className="mt-24 overflow-hidden" aria-hidden="true">
                        <div className="select-none text-center font-sans text-[15vw] font-black uppercase leading-[0.82] tracking-[-0.04em] text-white/10">
                            TAKA SHOP
                        </div>
                    </Reveal>

                    {/* Legal bar */}
                    <div className="rule-dashed-dark mt-12 flex flex-col justify-between gap-4 pt-8 sm:flex-row">
                        <p className="text-sm text-white/30">
                            © 2026 Taka Shop Digital Vault. Built with Laravel Rust.
                        </p>
                        <div className="flex items-center gap-6 text-sm text-white/30">
                            <a href="#faq" className="hover:text-white/60">
                                Garansi
                            </a>
                            <a href="#proses" className="hover:text-white/60">
                                Ketentuan
                            </a>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
}
