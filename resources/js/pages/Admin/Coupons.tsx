import { Form } from '@inertiajs/react';
import { AdminLayout } from '../../layouts/AdminLayout';
import { formatIdr } from '../../lib/format';

interface CouponRow {
    id: number;
    code: string;
    discount_type: 'percent' | 'fixed';
    discount_value: number;
    min_order_idr: number;
    max_uses: number | null;
    used_count: number;
    is_active: boolean;
}

export default function AdminCoupons({ coupons }: { coupons: CouponRow[] }) {
    return (
        <AdminLayout title="Kupon & Kode Promo">
            <div className="grid gap-8 lg:grid-cols-12">
                <div className="divide-y divide-dashed divide-[#191917]/20 border-y border-dashed border-[#191917]/20 lg:col-span-7">
                    {coupons.map((coupon) => (
                        <div key={coupon.id} className="flex items-center justify-between py-5">
                            <div>
                                <div className="font-mono text-xl font-bold text-[#191917]">{coupon.code}</div>
                                <div className="mt-1 text-xs text-[#191917]/60">
                                    Diskon{' '}
                                    <strong className="text-[#191917]">
                                        {coupon.discount_type === 'percent'
                                            ? `${coupon.discount_value}%`
                                            : formatIdr(coupon.discount_value)}
                                    </strong>{' '}
                                    · Min. belanja {formatIdr(coupon.min_order_idr)}
                                </div>
                            </div>

                            <div className="text-right text-xs">
                                <div className="font-serif text-base tabular-nums text-[#191917]">
                                    {coupon.used_count}
                                    {coupon.max_uses ? ` / ${coupon.max_uses}` : ''}
                                </div>
                                <span className="uppercase tracking-[0.14em] text-[#191917]/50">
                                    {coupon.is_active ? 'Aktif' : 'Nonaktif'}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="border border-dashed border-[#191917]/25 p-6 lg:col-span-5">
                    <h2 className="font-serif text-2xl text-[#191917]">Buat Kupon Baru</h2>
                    <Form action="/admin/coupons" method="post" className="mt-5 space-y-4">
                        {({ errors, processing }) => (
                            <>
                                <div>
                                    <label className="text-xs uppercase tracking-[0.16em] text-[#191917]/50">
                                        Kode Kupon
                                    </label>
                                    <input
                                        name="code"
                                        required
                                        placeholder="TAKA20"
                                        className="mt-1 w-full border-b border-dashed border-[#191917]/30 bg-transparent py-2 font-mono text-sm uppercase"
                                    />
                                    {errors.code && <p className="mt-1 text-xs underline">{errors.code}</p>}
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="text-xs uppercase tracking-[0.16em] text-[#191917]/50">
                                            Tipe
                                        </label>
                                        <select
                                            name="discount_type"
                                            defaultValue="percent"
                                            className="mt-1 w-full border-b border-dashed border-[#191917]/30 bg-transparent py-2 text-sm"
                                        >
                                            <option value="percent">Persentase (%)</option>
                                            <option value="fixed">Nominal (IDR)</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="text-xs uppercase tracking-[0.16em] text-[#191917]/50">
                                            Nilai
                                        </label>
                                        <input
                                            name="discount_value"
                                            type="number"
                                            min={1}
                                            required
                                            defaultValue={10}
                                            className="mt-1 w-full border-b border-dashed border-[#191917]/30 bg-transparent py-2 text-sm"
                                        />
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="text-xs uppercase tracking-[0.16em] text-[#191917]/50">
                                            Min. Order (IDR)
                                        </label>
                                        <input
                                            name="min_order_idr"
                                            type="number"
                                            min={0}
                                            defaultValue={25000}
                                            className="mt-1 w-full border-b border-dashed border-[#191917]/30 bg-transparent py-2 text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs uppercase tracking-[0.16em] text-[#191917]/50">
                                            Batas Kuota
                                        </label>
                                        <input
                                            name="max_uses"
                                            type="number"
                                            min={1}
                                            placeholder="100"
                                            className="mt-1 w-full border-b border-dashed border-[#191917]/30 bg-transparent py-2 text-sm"
                                        />
                                    </div>
                                </div>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="w-full bg-[#191917] px-5 py-3 text-xs font-medium uppercase tracking-[0.16em] text-white hover:bg-[#191917]/85"
                                >
                                    {processing ? 'Menyimpan...' : 'Simpan Kupon →'}
                                </button>
                            </>
                        )}
                    </Form>
                </div>
            </div>
        </AdminLayout>
    );
}
