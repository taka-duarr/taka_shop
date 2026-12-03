import { Link, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { CtaButton, Eyebrow, LineReveal, ParallaxPlate, Reveal } from '../../components/EditorialMotion';
import { StoreLayout } from '../../layouts/StoreLayout';
import { ACCOUNT_TYPE_LABELS, CATEGORY_LABELS, cn, formatIdr, getProductPlate } from '../../lib/format';
import type { ProductCard, SharedPageProps } from '../../types';

interface ProductShowProps {
    product: ProductCard;
    related: ProductCard[];
}

export default function ProductShow({ product, related }: ProductShowProps) {
    const { auth } = usePage<SharedPageProps>().props;
    const [selectedId, setSelectedId] = useState<number>(product.variants[0]?.id ?? 0);
    const selectedVariant = product.variants.find((v) => v.id === selectedId) ?? product.variants[0];

    const addCartForm = useForm({
        variant_id: selectedVariant?.id ?? 0,
        quantity: 1,
    });

    const handleAddToCart = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedVariant) return;
        addCartForm.transform(() => ({
            variant_id: selectedVariant.id,
            quantity: 1,
        }));
        addCartForm.post('/cart/items');
    };

    const isOutOfStock = product.delivery_type === 'auto' && (selectedVariant?.available_stock ?? 0) === 0;
    const plate = getProductPlate(product.slug, product.id);

    return (
        <StoreLayout>
            <div className="mx-auto max-w-[120rem] px-6 pb-24 pt-32 lg:px-12 lg:pt-40">
                <Link
                    href="/#katalog"
                    className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#191917]/50 transition-colors hover:text-[#191917]"
                >
                    ← Kembali ke Katalog
                </Link>

                <div className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-12">
                    {/* Left: Plate + Description + Guide */}
                    <div className="space-y-12 lg:col-span-7">
                        <div>
                            <Eyebrow>
                                {CATEGORY_LABELS[product.category]} · {ACCOUNT_TYPE_LABELS[product.account_type]}
                            </Eyebrow>
                            <LineReveal
                                as="h1"
                                lines={[product.name]}
                                className="mt-6 font-serif text-5xl text-[#191917] sm:text-6xl lg:text-7xl"
                            />
                            <p className="mt-6 max-w-[54ch] text-lg leading-relaxed text-[#191917]/60">
                                {product.description}
                            </p>
                        </div>

                        <Reveal variant="plate">
                            <ParallaxPlate src={plate.src} alt={product.name} ratio={plate.ratio} />
                        </Reveal>

                        {/* Facts Ledger */}
                        <dl className="rule-dashed grid grid-cols-3 gap-6 pt-8">
                            <div>
                                <dt className="text-xs uppercase tracking-[0.18em] text-[#191917]/30">Pengiriman</dt>
                                <dd className="mt-1 text-sm text-[#191917]">
                                    {product.delivery_type === 'auto' ? 'Otomatis 24/7' : 'Manual 5–15 mnt'}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-xs uppercase tracking-[0.18em] text-[#191917]/30">Garansi</dt>
                                <dd className="mt-1 text-sm text-[#191917]">
                                    {selectedVariant ? `${selectedVariant.warranty_days} Hari Penuh` : 'Bergaransi'}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-xs uppercase tracking-[0.18em] text-[#191917]/30">Ketersediaan</dt>
                                <dd className="mt-1 text-sm tabular-nums text-[#191917]">
                                    {product.delivery_type === 'manual'
                                        ? 'Selalu Tersedia'
                                        : `${selectedVariant?.available_stock ?? 0} akun siap`}
                                </dd>
                            </div>
                        </dl>

                        <div className="grid gap-10 sm:grid-cols-2">
                            <div className="rule-dashed pt-6">
                                <h2 className="font-serif text-2xl text-[#191917]">Panduan Aktivasi</h2>
                                <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-[#191917]/60">
                                    {product.activation_guide}
                                </p>
                            </div>
                            <div className="rule-dashed pt-6">
                                <h2 className="font-serif text-2xl text-[#191917]">Syarat &amp; Garansi</h2>
                                <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-[#191917]/60">
                                    {product.terms}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Right: Sticky Variant Picker */}
                    <div className="lg:col-span-5">
                        <div className="border border-dashed border-[#191917]/25 bg-white p-8 lg:sticky lg:top-28">
                            <Eyebrow>Pilih durasi</Eyebrow>
                            <h2 className="mt-4 font-serif text-3xl text-[#191917]">Paket &amp; Harga</h2>

                            <div className="mt-8 space-y-3" role="radiogroup" aria-label="Pilih varian paket">
                                {product.variants.map((variant) => {
                                    const active = variant.id === selectedVariant?.id;
                                    const soldOut = product.delivery_type === 'auto' && variant.available_stock === 0;

                                    return (
                                        <button
                                            key={variant.id}
                                            type="button"
                                            role="radio"
                                            aria-checked={active}
                                            onClick={() => setSelectedId(variant.id)}
                                            className={cn(
                                                'flex w-full items-start justify-between gap-4 border p-4 text-left transition-colors',
                                                active
                                                    ? 'border-[#191917] bg-[#191917] text-white'
                                                    : 'border-dashed border-[#191917]/25 bg-white text-[#191917] hover:border-[#191917]',
                                                soldOut && 'opacity-50',
                                            )}
                                        >
                                            <div>
                                                <div className="text-sm font-medium">{variant.name}</div>
                                                <div
                                                    className={cn(
                                                        'mt-1 text-xs',
                                                        active ? 'text-white/60' : 'text-[#191917]/60',
                                                    )}
                                                >
                                                    Aktif {variant.duration_days} hari · Garansi {variant.warranty_days}{' '}
                                                    hari
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <div className="font-serif text-xl tabular-nums">
                                                    {formatIdr(variant.price_idr)}
                                                </div>
                                                {variant.original_price_idr && (
                                                    <div
                                                        className={cn(
                                                            'text-xs line-through tabular-nums',
                                                            active ? 'text-white/40' : 'text-[#191917]/35',
                                                        )}
                                                    >
                                                        {formatIdr(variant.original_price_idr)}
                                                    </div>
                                                )}
                                                <div
                                                    className={cn(
                                                        'mt-1 text-[11px] uppercase tracking-[0.14em]',
                                                        active ? 'text-white/70' : 'text-[#191917]/50',
                                                    )}
                                                >
                                                    {product.delivery_type === 'manual'
                                                        ? 'Tersedia'
                                                        : soldOut
                                                          ? 'Habis'
                                                          : `Stok ${variant.available_stock}`}
                                                </div>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>

                            <form onSubmit={handleAddToCart} className="mt-8 space-y-4">
                                {auth.user ? (
                                    <CtaButton
                                        type="submit"
                                        disabled={isOutOfStock || addCartForm.processing}
                                        className="w-full"
                                    >
                                        {isOutOfStock
                                            ? 'Stok Sedang Habis'
                                            : addCartForm.processing
                                              ? 'Menambahkan...'
                                              : 'Tambah ke Keranjang'}
                                    </CtaButton>
                                ) : (
                                    <CtaButton href="/login" className="w-full">
                                        Masuk untuk Membeli
                                    </CtaButton>
                                )}

                                <p className="text-xs leading-relaxed text-[#191917]/50">
                                    Pembelian tersimpan permanen di Brankas Member dengan enkripsi AES-256-GCM dan akses
                                    klaim garansi 1 klik.
                                </p>
                            </form>
                        </div>
                    </div>
                </div>

                {/* Related Products */}
                {related.length > 0 && (
                    <section className="rule-dashed mt-24 pt-16">
                        <Eyebrow>Layanan lainnya</Eyebrow>
                        <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-3">
                            {related.map((item, idx) => (
                                <Link key={item.id} href={`/products/${item.slug}`} className="hover-card-lift block">
                                    <ParallaxPlate
                                        src={getProductPlate(item.slug, idx + 2).src}
                                        alt={item.name}
                                        ratio="3/2"
                                    />
                                    <div className="rule-dashed mt-4 flex items-baseline justify-between pt-4">
                                        <span className="font-sans text-lg font-medium text-[#191917]">
                                            {item.name}
                                        </span>
                                        <span className="font-serif text-base tabular-nums text-[#191917]">
                                            {formatIdr(item.starting_price_idr)}
                                        </span>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </section>
                )}
            </div>
        </StoreLayout>
    );
}
