import { CtaButton, Eyebrow } from '../components/EditorialMotion';
import { StoreLayout } from '../layouts/StoreLayout';

export default function ErrorPage({ status }: { status: number }) {
    const title: Record<number, string> = {
        403: 'Akses ditolak.',
        404: 'Halaman tidak ditemukan.',
        419: 'Sesi kedaluwarsa.',
        429: 'Terlalu banyak permintaan.',
        500: 'Gangguan server.',
        503: 'Sedang pemeliharaan.',
    };

    const description: Record<number, string> = {
        403: 'Kamu tidak memiliki izin untuk membuka halaman ini.',
        404: 'Halaman atau layanan yang kamu cari tidak ditemukan di Taka Shop.',
        419: 'Sesi halaman telah habis. Muat ulang dan coba kembali.',
        429: 'Mohon tunggu sebentar sebelum mencoba lagi.',
        500: 'Terjadi kesalahan internal saat memproses permintaan.',
        503: 'Taka Shop sedang dalam pemeliharaan singkat.',
    };

    return (
        <StoreLayout>
            <div className="mx-auto flex min-h-[75vh] max-w-xl flex-col items-center justify-center px-6 text-center">
                <Eyebrow centered>HTTP {status}</Eyebrow>
                <h1 className="mt-6 font-serif text-5xl text-[#191917] sm:text-6xl">
                    {title[status] ?? 'Terjadi gangguan.'}
                </h1>
                <p className="mt-4 text-base text-[#191917]/60">
                    {description[status] ?? 'Silakan kembali ke halaman utama.'}
                </p>
                <div className="mt-10">
                    <CtaButton href="/">Kembali ke Beranda</CtaButton>
                </div>
            </div>
        </StoreLayout>
    );
}
