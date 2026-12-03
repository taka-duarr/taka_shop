use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use serde::Serialize;

use crate::actions::orders::release_expired_reservations;
use crate::models::{
    ClaimStatus, DeliveryType, DigitalCredentials, IssueType, Order, OrderItem, OrderStatus,
    PaymentMethod, User, WarrantyClaim,
};

#[derive(Serialize)]
struct DashboardItem {
    id: i64,
    product_name: String,
    variant_name: String,
    delivery_type: DeliveryType,
    unit_price_idr: i64,
    warranty_until: Option<laravel::time::Timestamp>,
    service_expires_at: Option<laravel::time::Timestamp>,
    credentials: Option<DigitalCredentials>,
}

#[derive(Serialize)]
struct DashboardOrder {
    id: i64,
    invoice_number: String,
    status: OrderStatus,
    payment_method: PaymentMethod,
    total_idr: i64,
    created_at: laravel::time::Timestamp,
    paid_at: Option<laravel::time::Timestamp>,
    items: Vec<DashboardItem>,
}

#[derive(Serialize)]
struct DashboardClaim {
    id: i64,
    order_item_id: i64,
    product_name: String,
    variant_name: String,
    issue_type: IssueType,
    description: String,
    status: ClaimStatus,
    admin_note: Option<String>,
    created_at: laravel::time::Timestamp,
}

#[laravel::auth::page(home)]
pub async fn show(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    release_expired_reservations().await?;

    let orders_raw = Order::query()
        .with(Order::items.with(OrderItem::digital_stock))
        .filter(Order::user_id.eq(user.id))
        .latest(Order::created_at)
        .get()
        .await?;

    let now: laravel::time::Timestamp = laravel::now().into();
    let mut active_subscriptions: usize = 0;

    let orders: Vec<DashboardOrder> = orders_raw
        .into_iter()
        .map(|order| {
            let is_paid = order.status == OrderStatus::Paid;
            let items: Vec<DashboardItem> = order
                .items
                .iter()
                .map(|item| {
                    if is_paid && item.service_expires_at.is_some_and(|exp| exp > now) {
                        active_subscriptions += 1;
                    }
                    let credentials = if is_paid {
                        item.digital_stock
                            .as_ref()
                            .as_ref()
                            .map(|s| (*s.credentials).clone())
                    } else {
                        None
                    };
                    DashboardItem {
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

            DashboardOrder {
                id: order.id,
                invoice_number: order.invoice_number,
                status: order.status,
                payment_method: order.payment_method,
                total_idr: order.total_idr,
                created_at: order.created_at,
                paid_at: order.paid_at,
                items,
            }
        })
        .collect();

    let claims_raw = WarrantyClaim::query()
        .with(WarrantyClaim::order_item)
        .filter(WarrantyClaim::user_id.eq(user.id))
        .latest(WarrantyClaim::created_at)
        .get()
        .await?;

    let claims: Vec<DashboardClaim> = claims_raw
        .into_iter()
        .map(|claim| {
            let item = &*claim.order_item;
            DashboardClaim {
                id: claim.id,
                order_item_id: claim.order_item_id,
                product_name: item.product_name.clone(),
                variant_name: item.variant_name.clone(),
                issue_type: claim.issue_type,
                description: claim.description,
                status: claim.status,
                admin_note: claim.admin_note,
                created_at: claim.created_at,
            }
        })
        .collect();

    let total_orders = orders.len();
    let open_claims = claims.iter().filter(|c| c.status == ClaimStatus::Open).count();

    Ok(inertia::render(
        "Dashboard/Index",
        props! {
            orders,
            claims,
            summary => serde_json::json!({
                "balance_idr": user.balance,
                "active_subscriptions": active_subscriptions,
                "total_orders": total_orders,
                "open_claims": open_claims,
            }),
        },
    ))
}
