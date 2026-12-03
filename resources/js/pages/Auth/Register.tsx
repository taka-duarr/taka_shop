import { Form, Link } from '@inertiajs/react';
import { CtaButton, Eyebrow, LineReveal } from '../../components/EditorialMotion';
import { StoreLayout } from '../../layouts/StoreLayout';

export default function Register() {
    return (
        <StoreLayout>
            <div className="mx-auto max-w-lg px-6 pb-24 pt-32 lg:pt-40">
                <Eyebrow>Login / Register</Eyebrow>
                <LineReveal
                    as="h1"
                    lines={['Register akun baru.']}
                    className="mt-6 font-serif text-5xl text-[#191917]"
                />
                <p className="mt-3 text-base text-[#191917]/60">
                    Satu brankas untuk seluruh riwayat pesanan, kredensial terenkripsi, dan klaim garansi.
                </p>

                <div className="mt-8 grid grid-cols-2 border border-[#191917]">
                    <Link
                        href="/login"
                        className="bg-white py-3 text-center text-xs font-semibold uppercase tracking-[0.18em] text-[#191917]/60 transition-colors hover:bg-[#f3f3f3] hover:text-[#191917]"
                    >
                        Login
                    </Link>
                    <div className="bg-[#191917] py-3 text-center text-xs font-semibold uppercase tracking-[0.18em] text-white">
                        Register
                    </div>
                </div>

                <Form
                    action="/register"
                    method="post"
                    className="space-y-6 border-x border-b border-dashed border-[#191917]/25 bg-white p-8"
                >
                    {({ errors, processing }) => (
                        <>
                            <div>
                                <label
                                    htmlFor="name"
                                    className="block text-xs uppercase tracking-[0.18em] text-[#191917]/50"
                                >
                                    Nama Lengkap
                                </label>
                                <input
                                    id="name"
                                    name="name"
                                    type="text"
                                    required
                                    placeholder="Budi Santoso"
                                    className="mt-2 w-full border-b border-dashed border-[#191917]/30 bg-transparent py-2.5 text-base text-[#191917] focus:border-[#191917] focus:outline-none"
                                />
                                {errors.name && <p className="mt-1 text-xs underline">{errors.name}</p>}
                            </div>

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
                                    placeholder="nama@email.com"
                                    className="mt-2 w-full border-b border-dashed border-[#191917]/30 bg-transparent py-2.5 text-base text-[#191917] focus:border-[#191917] focus:outline-none"
                                />
                                {errors.email && <p className="mt-1 text-xs underline">{errors.email}</p>}
                            </div>

                            <div>
                                <label
                                    htmlFor="whatsapp"
                                    className="block text-xs uppercase tracking-[0.18em] text-[#191917]/50"
                                >
                                    WhatsApp (Notifikasi)
                                </label>
                                <input
                                    id="whatsapp"
                                    name="whatsapp"
                                    type="tel"
                                    placeholder="081234567890"
                                    className="mt-2 w-full border-b border-dashed border-[#191917]/30 bg-transparent py-2.5 text-base text-[#191917] focus:border-[#191917] focus:outline-none"
                                />
                            </div>

                            <div className="grid gap-6 sm:grid-cols-2">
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
                                        className="mt-2 w-full border-b border-dashed border-[#191917]/30 bg-transparent py-2.5 text-base text-[#191917] focus:border-[#191917] focus:outline-none"
                                    />
                                    {errors.password && <p className="mt-1 text-xs underline">{errors.password}</p>}
                                </div>

                                <div>
                                    <label
                                        htmlFor="password_confirmation"
                                        className="block text-xs uppercase tracking-[0.18em] text-[#191917]/50"
                                    >
                                        Konfirmasi
                                    </label>
                                    <input
                                        id="password_confirmation"
                                        name="password_confirmation"
                                        type="password"
                                        required
                                        className="mt-2 w-full border-b border-dashed border-[#191917]/30 bg-transparent py-2.5 text-base text-[#191917] focus:border-[#191917] focus:outline-none"
                                    />
                                </div>
                            </div>

                            <CtaButton type="submit" disabled={processing} className="w-full">
                                {processing ? 'Mendaftarkan...' : 'Daftar Akun'}
                            </CtaButton>
                        </>
                    )}
                </Form>

                <p className="mt-8 text-center text-xs uppercase tracking-[0.14em] text-[#191917]/60">
                    Sudah punya akun?{' '}
                    <Link href="/login" className="text-[#191917] underline underline-offset-4">
                        Masuk di sini
                    </Link>
                </p>
            </div>
        </StoreLayout>
    );
}
