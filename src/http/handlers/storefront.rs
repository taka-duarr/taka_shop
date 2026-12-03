use std::collections::HashMap;

use laravel::auth::Auth;
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use serde::Serialize;

use crate::actions::orders::release_expired_reservations;
use crate::models::{
    AccountType, DeliveryType, DigitalStock, Order, OrderItem, Product, ProductCategory,
    ProductVariant, StockStatus, User,
};

#[laravel::query]
pub struct CatalogFilters {
    pub search: Option<String>,
    pub category: Option<ProductCategory>,
    pub account_type: Option<AccountType>,
}

#[laravel::query]
pub struct TrackQuery {
    pub invoice: Option<String>,
    pub email: Option<String>,
}

#[derive(Serialize)]
pub struct VariantSummary {
    pub id: i64,
    pub name: String,
    pub duration_days: i32,
    pub warranty_days: i32,
    pub price_idr: i64,
    pub original_price_idr: Option<i64>,
    pub available_stock: usize,
}

#[derive(Serialize)]
pub struct ProductCard {
    pub id: i64,
    pub slug: String,
    pub name: String,
    pub category: ProductCategory,
    pub delivery_type: DeliveryType,
    pub account_type: AccountType,
    pub tagline: String,
    pub description: String,
    pub terms: String,
    pub activation_guide: String,
    pub badge: Option<String>,
    pub accent_color: String,
    pub is_featured: bool,
    pub starting_price_idr: i64,
    pub total_available_stock: usize,
    pub variants: Vec<VariantSummary>,
}

pub async fn index(Query(filters): Query<CatalogFilters>) -> laravel::Result<Page> {
    release_expired_reservations().await?;

    let mut query = Product::query()
        .with(Product::variants)
        .filter(Product::is_active.eq(true));

    if let Some(category) = filters.category {
        query = query.filter(Product::category.eq(category));
    }
    if let Some(account_type) = filters.account_type {
        query = query.filter(Product::account_type.eq(account_type));
    }
    if let Some(search) = filters.search.as_deref().map(str::trim).filter(|s| !s.is_empty()) {
        query = query.filter(
            Product::name.contains(search) | Product::tagline.contains(search),
        );
    }

    let products = query
        .order_by(Product::is_featured.desc())
        .order_by(Product::id)
        .get()
        .await?;

    let stock_counts = available_stock_counts().await?;
    let cards: Vec<ProductCard> = products
        .into_iter()
        .map(|product| build_product_card(product, &stock_counts))
        .collect();

    let total_products = Product::query().filter(Product::is_active.eq(true)).count().await?;
    let total_stocks = DigitalStock::query()
        .filter(DigitalStock::status.eq(StockStatus::Available))
        .count()
        .await?;

    Ok(inertia::render(
        "Storefront/Index",
        props! {
            products => cards,
            filters => serde_json::json!({
                "search": filters.search,
                "category": filters.category,
                "account_type": filters.account_type,
            }),
            stats => serde_json::json!({
                "total_products": total_products,
                "ready_stocks": total_stocks,
            }),
        },
    ))
}

pub async fn show(product: Product) -> laravel::Result<Page> {
    if !product.is_active {
        return Err(laravel::abort(404));
    }

    release_expired_reservations().await?;

    let product = Product::query()
        .with(Product::variants)
        .find_or_fail(product.id)
        .await?;

    let stock_counts = available_stock_counts().await?;
    let detail = build_product_card(product, &stock_counts);

    let related_raw = Product::query()
        .with(Product::variants)
        .filter(Product::is_active.eq(true) & Product::id.ne(detail.id))
        .order_by(Product::is_featured.desc())
        .limit(3)
        .get()
        .await?;

    let related: Vec<ProductCard> = related_raw
        .into_iter()
        .map(|p| build_product_card(p, &stock_counts))
        .collect();

    Ok(inertia::render(
        "Storefront/ProductShow",
        props! {
            product => detail,
            related,
        },
    ))
}

pub async fn track(Query(query): Query<TrackQuery>, auth: Auth<User>) -> laravel::Result<Page> {
    let signed_in = auth.user().await?;
    let mut tracked_order: Option<serde_json::Value> = None;
    let mut lookup_error: Option<String> = None;

    if let Some(raw_invoice) = query.invoice.as_deref().map(str::trim).filter(|s| !s.is_empty()) {
        let invoice_code = raw_invoice.to_uppercase();
        let found = Order::query()
            .with((Order::items, Order::user))
            .filter(Order::invoice_number.eq(&invoice_code))
            .first()
            .await?;

        match found {
            Some(order) => {
                let owner = &*order.user;
                let is_owner = signed_in
                    .as_ref()
                    .is_some_and(|u| u.id == order.user_id || u.is_admin());
                let email_matches = query
                    .email
                    .as_deref()
                    .map(|e| e.trim().eq_ignore_ascii_case(&owner.email))
                    .unwrap_or(false);

                if is_owner || email_matches {
                    let items: Vec<serde_json::Value> = order
                        .items
                        .iter()
                        .map(|item: &OrderItem| {
                            serde_json::json!({
                                "product_name": item.product_name,
                                "variant_name": item.variant_name,
                                "delivery_type": item.delivery_type,
                                "unit_price_idr": item.unit_price_idr,
                            })
                        })
                        .collect();

                    tracked_order = Some(serde_json::json!({
                        "invoice_number": order.invoice_number,
                        "status": order.status,
                        "payment_method": order.payment_method,
                        "total_idr": order.total_idr,
                        "created_at": order.created_at,
                        "paid_at": order.paid_at,
                        "can_open_vault": is_owner,
                        "items": items,
                    }));
                } else {
                    lookup_error = Some("Masukkan email akun pemesan yang sesuai untuk melihat status pesanan.".to_string());
                }
            }
            None => {
                lookup_error = Some(format!("Nomor invoice {invoice_code} tidak ditemukan."));
            }
        }
    }

    Ok(inertia::render(
        "Storefront/TrackOrder",
        props! {
            query => serde_json::json!({
                "invoice": query.invoice,
                "email": query.email,
            }),
            order => tracked_order,
            lookupError => lookup_error,
        },
    ))
}

pub async fn available_stock_counts() -> laravel::Result<HashMap<i64, usize>> {
    let available = DigitalStock::query()
        .filter(DigitalStock::status.eq(StockStatus::Available))
        .get()
        .await?;

    let mut counts: HashMap<i64, usize> = HashMap::new();
    for stock in available {
        *counts.entry(stock.product_variant_id).or_insert(0) += 1;
    }

    Ok(counts)
}

fn build_product_card(product: Product, stock_counts: &HashMap<i64, usize>) -> ProductCard {
    let is_manual = product.delivery_type == DeliveryType::Manual;

    let mut variants: Vec<VariantSummary> = product
        .variants
        .iter()
        .filter(|v: &&ProductVariant| v.is_active)
        .map(|v| {
            let available_stock = if is_manual {
                99
            } else {
                stock_counts.get(&v.id).copied().unwrap_or(0)
            };
            VariantSummary {
                id: v.id,
                name: v.name.clone(),
                duration_days: v.duration_days,
                warranty_days: v.warranty_days,
                price_idr: v.price_idr,
                original_price_idr: v.original_price_idr,
                available_stock,
            }
        })
        .collect();

    variants.sort_by_key(|v| v.price_idr);

    let starting_price_idr = variants.first().map(|v| v.price_idr).unwrap_or(0);
    let total_available_stock: usize = variants.iter().map(|v| v.available_stock).sum();

    ProductCard {
        id: product.id,
        slug: product.slug,
        name: product.name,
        category: product.category,
        delivery_type: product.delivery_type,
        account_type: product.account_type,
        tagline: product.tagline,
        description: product.description,
        terms: product.terms,
        activation_guide: product.activation_guide,
        badge: product.badge,
        accent_color: product.accent_color,
        is_featured: product.is_featured,
        starting_price_idr,
        total_available_stock,
        variants,
    }
}
