import { Form, Link } from '@inertiajs/react';
import { CtaButton, Eyebrow, LineReveal } from '../../components/EditorialMotion';
import { StoreLayout } from '../../layouts/StoreLayout';

export default function Login() {
    return (
        <StoreLayout>
            <div className="mx-auto max-w-lg px-6 pb-24 pt-32 lg:pt-40">
                <Eyebrow>Login / Register</Eyebrow>
                <LineReveal as="h1" lines={['Login ke akunmu.']} className="mt-6 font-serif text-5xl text-[#191917]" />
                <p className="mt-3 text-base text-[#191917]/60">
                    Akses keranjang belanja, invoice QRIS, dan kredensial terenkripsi AES-256-GCM.
                </p>

                <div className="mt-8 grid grid-cols-2 border border-[#191917]">
                    <div className="bg-[#191917] py-3 text-center text-xs font-semibold uppercase tracking-[0.18em] text-white">
                        Login
                    </div>
                    <Link
                        href="/register"
                        className="bg-white py-3 text-center text-xs font-semibold uppercase tracking-[0.18em] text-[#191917]/60 transition-colors hover:bg-[#f3f3f3] hover:text-[#191917]"
                    >
                        Register
                    </Link>
                </div>

                <Form
                    action="/login"
                    method="post"
                    className="space-y-6 border-x border-b border-dashed border-[#191917]/25 bg-white p-8"
                >
                    {({ errors, processing }) => (
                        <>
                            <div>
                                <label
                                    htmlFor="email"
                                    className="block text-xs uppercase tracking-[0.18em] text-[#191917]/50"
                                >
                                    Email
                                </label>
                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    required
                                    autoComplete="email"
                                    placeholder="nama@email.com"
                                    className="mt-2 w-full border-b border-dashed border-[#191917]/30 bg-transparent py-2.5 text-base text-[#191917] focus:border-[#191917] focus:outline-none"
                                />
                                {errors.email && (
                                    <p className="mt-2 text-xs text-[#191917] underline">{errors.email}</p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="password"
                                    className="block text-xs uppercase tracking-[0.18em] text-[#191917]/50"
                                >
                                    Password
                                </label>
                                <input
                                    id="password"
                                    name="password"
                                    type="password"
                                    required
                                    autoComplete="current-password"
                                    placeholder="••••••••"
                                    className="mt-2 w-full border-b border-dashed border-[#191917]/30 bg-transparent py-2.5 text-base text-[#191917] focus:border-[#191917] focus:outline-none"
                                />
                                {errors.password && (
                                    <p className="mt-2 text-xs text-[#191917] underline">{errors.password}</p>
                                )}
                            </div>

                            <label className="flex items-center gap-2.5 text-xs text-[#191917]/60">
                                <input type="checkbox" name="remember" value="1" className="accent-[#191917]" />
                                Ingat sesi saya di perangkat ini
                            </label>

                            <CtaButton type="submit" disabled={processing} className="w-full">
                                {processing ? 'Memverifikasi...' : 'Masuk'}
                            </CtaButton>
                        </>
                    )}
                </Form>

                <div className="mt-6 border border-dashed border-[#191917]/20 bg-[#f3f3f3] p-5 text-xs text-[#191917]/70">
                    <div className="uppercase tracking-[0.16em] text-[#191917]">Akun Demo Lokal</div>
                    <div className="mt-2 font-mono leading-relaxed">
                        Member: budi@takashop.id / password
                        <br />
                        Admin : admin@takashop.id / password
                    </div>
                </div>

                <p className="mt-8 text-center text-xs uppercase tracking-[0.14em] text-[#191917]/60">
                    Belum punya akun?{' '}
                    <Link href="/register" className="text-[#191917] underline underline-offset-4">
                        Daftar sekarang
                    </Link>
                </p>
            </div>
        </StoreLayout>
    );
}
