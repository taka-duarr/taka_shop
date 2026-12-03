use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use serde::Serialize;

use crate::actions::orders::{mark_order_paid, release_expired_reservations};
use crate::models::{
    DeliveryType, DigitalCredentials, Order, OrderItem, OrderPolicy, OrderStatus, User,
};

#[derive(Serialize)]
pub struct OrderItemView {
    pub id: i64,
    pub product_name: String,
    pub variant_name: String,
    pub delivery_type: DeliveryType,
    pub unit_price_idr: i64,
    pub warranty_until: Option<laravel::time::Timestamp>,
    pub service_expires_at: Option<laravel::time::Timestamp>,
    pub credentials: Option<DigitalCredentials>,
}

pub async fn show(
    Authenticated(user): Authenticated<User>,
    order: Order,
) -> laravel::Result<Page> {
    user.authorize(OrderPolicy::view, &order).await?;

    if order.status == OrderStatus::Pending {
        release_expired_reservations().await?;
    }

    let order = Order::query()
        .with(Order::items.with(OrderItem::digital_stock))
        .find_or_fail(order.id)
        .await?;

    let reveal_vault = order.status == OrderStatus::Paid;

    let items: Vec<OrderItemView> = order
        .items
        .iter()
        .map(|item| {
            let credentials = if reveal_vault {
                item.digital_stock
                    .as_ref()
                    .as_ref()
                    .map(|stock| (*stock.credentials).clone())
            } else {
                None
            };

            OrderItemView {
                id: item.id,
                product_name: item.product_name.clone(),
                variant_name: item.variant_name.clone(),
                delivery_type: item.delivery_type,
                unit_price_idr: item.unit_price_idr,
                warranty_until: item.warranty_until,
                service_expires_at: item.service_expires_at,
                credentials,
            }
        })
        .collect();

    Ok(inertia::render(
        "Orders/Show",
        props! {
            order => serde_json::json!({
                "id": order.id,
                "invoice_number": order.invoice_number,
                "status": order.status,
                "payment_method": order.payment_method,
                "payment_reference": order.payment_reference,
                "coupon_code": order.coupon_code,
                "subtotal_idr": order.subtotal_idr,
                "discount_idr": order.discount_idr,
                "total_idr": order.total_idr,
                "customer_whatsapp": order.customer_whatsapp,
                "customer_note": order.customer_note,
                "expires_at": order.expires_at,
                "paid_at": order.paid_at,
                "created_at": order.created_at,
            }),
            items,
        },
    ))
}

pub async fn pay(
    Authenticated(user): Authenticated<User>,
    order: Order,
    request: Request,
) -> laravel::Result<Redirect> {
    user.authorize(OrderPolicy::view, &order).await?;

    let paid = mark_order_paid(order.id, Some(user.id), Some(request.ip().to_string())).await?;

    inertia::flash(
        "toast",
        "Pembayaran dikonfirmasi! Detail akun terenkripsi kini terbuka di Brankas Pesanan.",
    )?;

    Ok(redirect!(show, &paid))
}
