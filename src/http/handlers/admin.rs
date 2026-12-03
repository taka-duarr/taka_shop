use std::collections::HashMap;

use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::model::create;
use laravel::prelude::*;
use laravel::validation::ValidRequest;
use serde::Serialize;

use crate::actions::orders::{mark_order_paid, resolve_warranty_claim};
use crate::actions::stocks::bulk_import;
use crate::models::{
    AdminPolicy, AuditLog, ClaimStatus, Coupon, DeliveryType, DigitalStock, DiscountType, Order,
    OrderStatus, ProductVariant, StockStatus, User, WarrantyClaim,
};

#[laravel::input]
#[validate(authenticated)]
pub struct BulkStockInput {
    #[validate(exists(ProductVariant::id))]
    pub product_variant_id: i64,
    #[validate(required, max_length(64))]
    pub batch_code: String,
    #[validate(required)]
    pub raw_lines: String,
}

#[laravel::input]
#[validate(authenticated)]
pub struct ResolveWarrantyInput {
    pub approve: bool,
    #[validate(max_length(500))]
    pub admin_note: Option<String>,
}

#[laravel::input]
#[validate(authenticated)]
pub struct StoreCouponInput {
    #[transform(uppercase)]
    #[validate(required, max_length(40), unique(Coupon::code))]
    pub code: String,
    pub discount_type: DiscountType,
    #[validate(min_value(1))]
    pub discount_value: i64,
    #[serde(default)]
    #[validate(min_value(0))]
    pub min_order_idr: i64,
    pub max_uses: Option<i32>,
}

#[derive(Serialize)]
struct VariantStockRow {
    variant_id: i64,
    product_name: String,
    variant_name: String,
    delivery_type: DeliveryType,
    price_idr: i64,
    available: usize,
    reserved: usize,
    sold: usize,
    replaced: usize,
}

pub async fn dashboard(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(AdminPolicy::manage, ()).await?;

    let paid_orders = Order::query()
        .filter(Order::status.eq(OrderStatus::Paid))
        .get()
        .await?;
    let total_revenue_idr: i64 = paid_orders.iter().map(|o| o.total_idr).sum();
    let paid_count = paid_orders.len();

    let pending_orders = Order::query()
        .filter(Order::status.eq(OrderStatus::Pending))
        .count()
        .await?;

    let open_claims = WarrantyClaim::query()
        .filter(WarrantyClaim::status.eq(ClaimStatus::Open))
        .count()
        .await?;

    let recent_orders = Order::query()
        .with(Order::user)
        .latest(Order::created_at)
        .limit(8)
        .get()
        .await?;

    let recent_logs = AuditLog::query()
        .latest(AuditLog::created_at)
        .limit(8)
        .get()
        .await?;

    let stock_rows = build_variant_stock_rows().await?;
    let low_stocks: Vec<&VariantStockRow> = stock_rows
        .iter()
        .filter(|r| r.delivery_type == DeliveryType::Auto && r.available <= 3)
        .collect();

    Ok(inertia::render(
        "Admin/Dashboard",
        props! {
            metrics => serde_json::json!({
                "total_revenue_idr": total_revenue_idr,
                "paid_orders": paid_count,
                "pending_orders": pending_orders,
                "open_claims": open_claims,
                "low_stock_count": low_stocks.len(),
            }),
            lowStocks => low_stocks,
            recentOrders => recent_orders.into_iter().map(|o| {
                let buyer = &*o.user;
                serde_json::json!({
                    "id": o.id,
                    "invoice_number": o.invoice_number,
                    "buyer_name": buyer.name,
                    "buyer_email": buyer.email,
                    "total_idr": o.total_idr,
                    "payment_method": o.payment_method,
                    "status": o.status,
                    "created_at": o.created_at,
                })
            }).collect::<Vec<_>>(),
            recentLogs => recent_logs,
        },
    ))
}

pub async fn stocks(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(AdminPolicy::manage, ()).await?;

    let rows = build_variant_stock_rows().await?;
    let recent_logs = AuditLog::query()
        .filter(AuditLog::action.eq("stock.bulk_import"))
        .latest(AuditLog::created_at)
        .limit(10)
        .get()
        .await?;

    Ok(inertia::render(
        "Admin/Stocks",
        props! {
            variants => rows,
            importLogs => recent_logs,
        },
    ))
}

pub async fn bulk_import_stocks(
    Authenticated(user): Authenticated<User>,
    input: ValidRequest<BulkStockInput>,
) -> laravel::Result<Redirect> {
    user.authorize(AdminPolicy::manage, ()).await?;

    let (form, request) = input.into_parts();
    let count = bulk_import(
        form.product_variant_id,
        &form.batch_code,
        &form.raw_lines,
        user.id,
        Some(request.ip().to_string()),
    )
    .await?;

    inertia::flash(
        "toast",
        format!("{count} stok akun terenkripsi AES-256-GCM berhasil diimpor ke Vault!"),
    )?;

    Ok(Redirect::to("/admin/stocks"))
}

pub async fn orders(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(AdminPolicy::manage, ()).await?;

    let orders = Order::query()
        .with((Order::user, Order::items))
        .latest(Order::created_at)
        .limit(50)
        .get()
        .await?;

    let rows: Vec<serde_json::Value> = orders
        .into_iter()
        .map(|o| {
            let buyer = &*o.user;
            serde_json::json!({
                "id": o.id,
                "invoice_number": o.invoice_number,
                "buyer_name": buyer.name,
                "buyer_email": buyer.email,
                "customer_whatsapp": o.customer_whatsapp,
                "total_idr": o.total_idr,
                "payment_method": o.payment_method,
                "status": o.status,
                "item_count": o.items.len(),
                "created_at": o.created_at,
                "paid_at": o.paid_at,
            })
        })
        .collect();

    Ok(inertia::render("Admin/Orders", props! { orders => rows }))
}

pub async fn confirm_order(
    Authenticated(user): Authenticated<User>,
    order: Order,
    request: Request,
) -> laravel::Result<Redirect> {
    user.authorize(AdminPolicy::manage, ()).await?;

    mark_order_paid(order.id, Some(user.id), Some(request.ip().to_string())).await?;

    inertia::flash(
        "toast",
        format!("Order {} dikonfirmasi lunas & akun otomatis dikirim.", order.invoice_number),
    )?;

    Ok(Redirect::to("/admin/orders"))
}

pub async fn warranties(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(AdminPolicy::manage, ()).await?;

    let claims = WarrantyClaim::query()
        .with((WarrantyClaim::user, WarrantyClaim::order_item))
        .latest(WarrantyClaim::created_at)
        .get()
        .await?;

    let rows: Vec<serde_json::Value> = claims
        .into_iter()
        .map(|c| {
            let buyer = &*c.user;
            let item = &*c.order_item;
            serde_json::json!({
                "id": c.id,
                "buyer_name": buyer.name,
                "buyer_email": buyer.email,
                "product_name": item.product_name,
                "variant_name": item.variant_name,
                "issue_type": c.issue_type,
                "description": c.description,
                "status": c.status,
                "admin_note": c.admin_note,
                "created_at": c.created_at,
                "resolved_at": c.resolved_at,
            })
        })
        .collect();

    Ok(inertia::render("Admin/Warranties", props! { claims => rows }))
}

pub async fn resolve_warranty(
    Authenticated(user): Authenticated<User>,
    claim: WarrantyClaim,
    input: ValidRequest<ResolveWarrantyInput>,
) -> laravel::Result<Redirect> {
    user.authorize(AdminPolicy::manage, ()).await?;

    let (form, request) = input.into_parts();
    resolve_warranty_claim(
        claim.id,
        form.approve,
        form.admin_note,
        user.id,
        Some(request.ip().to_string()),
    )
    .await?;

    let message = if form.approve {
        "Klaim disetujui & stok akun pengganti otomatis dikirim ke brankas pembeli."
    } else {
        "Klaim garansi ditolak dengan catatan admin."
    };
    inertia::flash("toast", message)?;

    Ok(Redirect::to("/admin/warranties"))
}

pub async fn coupons(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(AdminPolicy::manage, ()).await?;

    let coupons = Coupon::query().latest(Coupon::created_at).get().await?;

    Ok(inertia::render("Admin/Coupons", props! { coupons }))
}

pub async fn store_coupon(
    Authenticated(user): Authenticated<User>,
    Valid(form): Valid<StoreCouponInput>,
) -> laravel::Result<Redirect> {
    user.authorize(AdminPolicy::manage, ()).await?;

    let coupon = create!(Coupon {
        code: &form.code,
        discount_type: form.discount_type,
        discount_value: form.discount_value,
        min_order_idr: form.min_order_idr,
        max_uses: form.max_uses,
        used_count: 0,
        is_active: true,
    })
    .await?;

    inertia::flash("toast", format!("Kupon {} berhasil dibuat.", coupon.code))?;

    Ok(Redirect::to("/admin/coupons"))
}

async fn build_variant_stock_rows() -> laravel::Result<Vec<VariantStockRow>> {
    let variants = ProductVariant::query()
        .with(ProductVariant::product)
        .order_by(ProductVariant::product_id)
        .order_by(ProductVariant::price_idr)
        .get()
        .await?;

    let stocks = DigitalStock::all().await?;
    let mut stats: HashMap<i64, (usize, usize, usize, usize)> = HashMap::new();
    for stock in stocks {
        let entry = stats.entry(stock.product_variant_id).or_insert((0, 0, 0, 0));
        match stock.status {
            StockStatus::Available => entry.0 += 1,
            StockStatus::Reserved => entry.1 += 1,
            StockStatus::Sold => entry.2 += 1,
            StockStatus::Replaced | StockStatus::Expired => entry.3 += 1,
        }
    }

    Ok(variants
        .into_iter()
        .map(|v| {
            let product = &*v.product;
            let (available, reserved, sold, replaced) =
                stats.get(&v.id).copied().unwrap_or((0, 0, 0, 0));
            VariantStockRow {
                variant_id: v.id,
                product_name: product.name.clone(),
                variant_name: v.name,
                delivery_type: product.delivery_type,
                price_idr: v.price_idr,
                available,
                reserved,
                sold,
                replaced,
            }
        })
        .collect())
}
