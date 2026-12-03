use std::collections::HashMap;

use laravel::db;
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::validation::invalid;
use serde::{Deserialize, Serialize};

use crate::models::{
    AuditLog, ClaimStatus, Coupon, DeliveryType, DigitalStock, Order, OrderItem, OrderStatus,
    PaymentMethod, Product, ProductVariant, StockStatus, User, WarrantyClaim,
};

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct CartEntry {
    pub variant_id: i64,
    pub quantity: u32,
}

pub struct PlaceOrderInput {
    pub items: Vec<CartEntry>,
    pub payment_method: PaymentMethod,
    pub coupon_code: Option<String>,
    pub customer_whatsapp: Option<String>,
    pub customer_note: Option<String>,
    pub ip_address: Option<String>,
}

pub async fn release_expired_reservations() -> laravel::Result<()> {
    let now: laravel::time::Timestamp = laravel::now().into();

    let expired_orders = Order::query()
        .filter(Order::status.eq(OrderStatus::Pending) & Order::expires_at.lt(now))
        .get()
        .await?;

    for mut order in expired_orders {
        update!(order { status: OrderStatus::Expired }).await?;
    }

    let expired_stocks = DigitalStock::query()
        .filter(
            DigitalStock::status.eq(StockStatus::Reserved)
                & DigitalStock::reserved_until.lt(now),
        )
        .get()
        .await?;

    for mut stock in expired_stocks {
        update!(stock {
            status: StockStatus::Available,
            reserved_until: None::<laravel::time::Timestamp>,
        })
        .await?;
    }

    Ok(())
}

pub async fn place_order(user: &User, input: PlaceOrderInput) -> laravel::Result<Order> {
    if input.items.is_empty() {
        invalid!(cart => "Keranjang belanja masih kosong.");
    }

    let user_id = user.id;

    db::transaction(async |tx| {
        release_expired_reservations().await?;

        let variant_ids: Vec<i64> = input.items.iter().map(|entry| entry.variant_id).collect();
        let variants = ProductVariant::query()
            .with(ProductVariant::product)
            .filter(ProductVariant::id.is_in(&variant_ids) & ProductVariant::is_active.eq(true))
            .get()
            .await?;

        let variant_map: HashMap<i64, ProductVariant> =
            variants.into_iter().map(|v| (v.id, v)).collect();

        let mut subtotal_idr: i64 = 0;
        let mut expanded_lines: Vec<(&ProductVariant, &Product)> = Vec::new();

        for entry in &input.items {
            let Some(variant) = variant_map.get(&entry.variant_id) else {
                invalid!(cart => "Salah satu produk di keranjang tidak lagi tersedia.");
            };
            let product = &*variant.product;
            if !product.is_active {
                invalid!(cart => "Produk sedang tidak aktif.");
            }
            let qty = entry.quantity.clamp(1, 10);
            for _ in 0..qty {
                subtotal_idr += variant.price_idr;
                expanded_lines.push((variant, product));
            }
        }

        let mut applied_coupon: Option<Coupon> = None;
        let mut discount_idr: i64 = 0;

        if let Some(raw_code) = input.coupon_code.as_deref() {
            let trimmed = raw_code.trim().to_uppercase();
            if !trimmed.is_empty() {
                let Some(coupon) = Coupon::first_where(Coupon::code.eq(&trimmed)).await? else {
                    invalid!(coupon_code => "Kode promo tidak ditemukan.");
                };
                let Some(discount) = coupon.calculate_discount(subtotal_idr) else {
                    invalid!(coupon_code => "Kode promo tidak memenuhi syarat atau sudah kedaluwarsa.");
                };
                discount_idr = discount;
                applied_coupon = Some(coupon);
            }
        }

        let total_idr = (subtotal_idr - discount_idr).max(0);
        let now: laravel::time::Timestamp = laravel::now().into();
        let reserved_until = now + 15.minutes();

        let mut fresh_user = User::find_or_fail(user_id).await?;
        let pay_immediately = input.payment_method == PaymentMethod::Balance;

        if pay_immediately {
            if fresh_user.balance < total_idr {
                invalid!(payment_method => "Saldo akun tidak mencukupi untuk transaksi ini.");
            }
            let next_balance = fresh_user.balance - total_idr;
            update!(fresh_user { balance: next_balance }).await?;
        }

        let suffix = (now.as_millisecond().abs() % 1_000_000) as u64;
        let invoice_number = format!("TK-{}-{:06}", user_id, suffix);

        let order = create!(Order {
            invoice_number: invoice_number.clone(),
            user_id,
            coupon_code: applied_coupon.as_ref().map(|c| c.code.clone()),
            subtotal_idr,
            discount_idr,
            total_idr,
            payment_method: input.payment_method,
            status: if pay_immediately {
                OrderStatus::Paid
            } else {
                OrderStatus::Pending
            },
            payment_reference: Some(format!("PAY-{invoice_number}")),
            customer_whatsapp: input.customer_whatsapp.clone(),
            customer_note: input.customer_note.clone(),
            expires_at: if pay_immediately {
                None
            } else {
                Some(reserved_until)
            },
            paid_at: if pay_immediately { Some(now) } else { None },
        })
        .await?;

        for (variant, product) in expanded_lines {
            let mut assigned_stock_id: Option<i64> = None;

            if product.delivery_type == DeliveryType::Auto {
                let variant_id = variant.id;
                let locked = db::query!(
                    tx,
                    "SELECT id FROM digital_stocks
                     WHERE product_variant_id = {variant_id} AND status = 'available'
                     ORDER BY id ASC
                     LIMIT 1
                     FOR UPDATE SKIP LOCKED"
                )
                .select_one()
                .await?;

                let Some(row) = locked else {
                    invalid!(cart => "Stok akun otomatis untuk produk yang dipilih sedang habis.");
                };

                let stock_id: i64 = row.try_get("id")?;
                let mut stock = DigitalStock::find_or_fail(stock_id).await?;

                if pay_immediately {
                    update!(stock {
                        status: StockStatus::Sold,
                        reserved_until: None::<laravel::time::Timestamp>,
                        sold_at: Some(now),
                    })
                    .await?;
                } else {
                    update!(stock {
                        status: StockStatus::Reserved,
                        reserved_until: Some(reserved_until),
                    })
                    .await?;
                }

                assigned_stock_id = Some(stock_id);
            }

            let warranty_until = if pay_immediately && variant.warranty_days > 0 {
                Some(now + (i64::from(variant.warranty_days) * 24).hours())
            } else {
                None
            };
            let service_expires_at = if pay_immediately && variant.duration_days > 0 {
                Some(now + (i64::from(variant.duration_days) * 24).hours())
            } else {
                None
            };

            create!(OrderItem {
                order_id: order.id,
                product_variant_id: variant.id,
                digital_stock_id: assigned_stock_id,
                product_name: product.name.clone(),
                variant_name: variant.name.clone(),
                delivery_type: product.delivery_type,
                unit_price_idr: variant.price_idr,
                warranty_until,
                service_expires_at,
            })
            .await?;
        }

        if let Some(mut coupon) = applied_coupon {
            let next_used = coupon.used_count + 1;
            update!(coupon { used_count: next_used }).await?;
        }

        create!(AuditLog {
            user_id: Some(user_id),
            action: "order.created",
            target_type: "order",
            target_id: Some(order.id),
            metadata: Some(format!("invoice={};total={}", order.invoice_number, total_idr)),
            ip_address: input.ip_address.clone(),
        })
        .await?;

        Ok(order)
    })
    .await
}

pub async fn mark_order_paid(
    order_id: i64,
    actor_user_id: Option<i64>,
    ip_address: Option<String>,
) -> laravel::Result<Order> {
    db::transaction(async |tx| {
        let locked = db::query!(
            tx,
            "SELECT id FROM orders WHERE id = {order_id} FOR UPDATE"
        )
        .select_one()
        .await?;

        if locked.is_none() {
            return Err(laravel::abort(404));
        }

        let mut order = Order::find_or_fail(order_id).await?;
        if order.status == OrderStatus::Paid {
            return Ok(order);
        }

        if order.status != OrderStatus::Pending {
            invalid!(order => "Pesanan tidak dalam status menunggu pembayaran.");
        }

        let now: laravel::time::Timestamp = laravel::now().into();
        let items = OrderItem::query()
            .with(OrderItem::product_variant)
            .filter(OrderItem::order_id.eq(order.id))
            .get()
            .await?;

        for mut item in items {
            let variant = &*item.product_variant;

            if let Some(stock_id) = item.digital_stock_id {
                let mut stock = DigitalStock::find_or_fail(stock_id).await?;
                update!(stock {
                    status: StockStatus::Sold,
                    reserved_until: None::<laravel::time::Timestamp>,
                    sold_at: Some(now),
                })
                .await?;
            }

            let warranty_until = if variant.warranty_days > 0 {
                Some(now + (i64::from(variant.warranty_days) * 24).hours())
            } else {
                None
            };
            let service_expires_at = if variant.duration_days > 0 {
                Some(now + (i64::from(variant.duration_days) * 24).hours())
            } else {
                None
            };

            update!(item {
                warranty_until,
                service_expires_at,
            })
            .await?;
        }

        update!(order {
            status: OrderStatus::Paid,
            paid_at: Some(now),
            expires_at: None::<laravel::time::Timestamp>,
        })
        .await?;

        create!(AuditLog {
            user_id: actor_user_id,
            action: "order.paid",
            target_type: "order",
            target_id: Some(order.id),
            metadata: Some(format!("invoice={}", order.invoice_number)),
            ip_address: ip_address.clone(),
        })
        .await?;

        Ok(order)
    })
    .await
}

pub async fn resolve_warranty_claim(
    claim_id: i64,
    approve: bool,
    admin_note: Option<String>,
    admin_user_id: i64,
    ip_address: Option<String>,
) -> laravel::Result<WarrantyClaim> {
    db::transaction(async |tx| {
        let mut claim = WarrantyClaim::find_or_fail(claim_id).await?;
        if claim.status != ClaimStatus::Open {
            invalid!(claim => "Tiket garansi ini sudah diselesaikan sebelumnya.");
        }

        let now: laravel::time::Timestamp = laravel::now().into();

        if !approve {
            update!(claim {
                status: ClaimStatus::Rejected,
                admin_note: admin_note.clone(),
                resolved_at: Some(now),
            })
            .await?;

            create!(AuditLog {
                user_id: Some(admin_user_id),
                action: "warranty.rejected",
                target_type: "warranty_claim",
                target_id: Some(claim.id),
                metadata: admin_note.clone(),
                ip_address: ip_address.clone(),
            })
            .await?;

            return Ok(claim);
        }

        let mut item = OrderItem::find_or_fail(claim.order_item_id).await?;
        let variant_id = item.product_variant_id;

        let locked = db::query!(
            tx,
            "SELECT id FROM digital_stocks
             WHERE product_variant_id = {variant_id} AND status = 'available'
             ORDER BY id ASC
             LIMIT 1
             FOR UPDATE SKIP LOCKED"
        )
        .select_one()
        .await?;

        let Some(row) = locked else {
            invalid!(claim => "Stok akun pengganti tidak tersedia untuk varian ini.");
        };

        let replacement_id: i64 = row.try_get("id")?;

        if let Some(old_stock_id) = item.digital_stock_id {
            let mut old_stock = DigitalStock::find_or_fail(old_stock_id).await?;
            update!(old_stock {
                status: StockStatus::Replaced,
            })
            .await?;
        }

        let mut replacement = DigitalStock::find_or_fail(replacement_id).await?;
        update!(replacement {
            status: StockStatus::Sold,
            sold_at: Some(now),
            reserved_until: None::<laravel::time::Timestamp>,
        })
        .await?;

        update!(item {
            digital_stock_id: Some(replacement_id),
        })
        .await?;

        update!(claim {
            status: ClaimStatus::Approved,
            admin_note: admin_note.clone(),
            replacement_stock_id: Some(replacement_id),
            resolved_at: Some(now),
        })
        .await?;

        create!(AuditLog {
            user_id: Some(admin_user_id),
            action: "warranty.approved_replaced",
            target_type: "warranty_claim",
            target_id: Some(claim.id),
            metadata: Some(format!("replacement_stock_id={replacement_id}")),
            ip_address: ip_address.clone(),
        })
        .await?;

        Ok(claim)
    })
    .await
}
