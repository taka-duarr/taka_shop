use std::collections::HashMap;

use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use laravel::validation::ValidRequest;
use serde::Serialize;

use crate::actions::orders::CartEntry;
use crate::http::handlers::storefront::available_stock_counts;
use crate::models::{DeliveryType, ProductVariant, User};

#[laravel::input]
#[validate(authenticated)]
pub struct AddCartItem {
    #[validate(exists(ProductVariant::id))]
    pub variant_id: i64,
    #[serde(default = "default_qty")]
    #[validate(min_value(1), max_value(10))]
    pub quantity: u32,
}

fn default_qty() -> u32 {
    1
}

#[derive(Serialize)]
pub struct HydratedCartItem {
    pub variant_id: i64,
    pub product_slug: String,
    pub product_name: String,
    pub variant_name: String,
    pub delivery_type: DeliveryType,
    pub unit_price_idr: i64,
    pub quantity: u32,
    pub line_total_idr: i64,
    pub available_stock: usize,
    pub warranty_days: i32,
}

pub async fn index(
    Authenticated(user): Authenticated<User>,
    request: Request,
) -> laravel::Result<Page> {
    let entries = request
        .session()?
        .get::<Vec<CartEntry>>("cart")
        .unwrap_or_default();

    let variant_ids: Vec<i64> = entries.iter().map(|e| e.variant_id).collect();
    let stock_counts = available_stock_counts().await?;

    let mut items: Vec<HydratedCartItem> = Vec::new();
    let mut subtotal_idr: i64 = 0;

    if !variant_ids.is_empty() {
        let variants = ProductVariant::query()
            .with(ProductVariant::product)
            .filter(ProductVariant::id.is_in(&variant_ids) & ProductVariant::is_active.eq(true))
            .get()
            .await?;

        let map: HashMap<i64, ProductVariant> = variants.into_iter().map(|v| (v.id, v)).collect();

        for entry in entries {
            if let Some(variant) = map.get(&entry.variant_id) {
                let product = &*variant.product;
                let available_stock = if product.delivery_type == DeliveryType::Manual {
                    99
                } else {
                    stock_counts.get(&variant.id).copied().unwrap_or(0)
                };
                let line_total = variant.price_idr * i64::from(entry.quantity);
                subtotal_idr += line_total;

                items.push(HydratedCartItem {
                    variant_id: variant.id,
                    product_slug: product.slug.clone(),
                    product_name: product.name.clone(),
                    variant_name: variant.name.clone(),
                    delivery_type: product.delivery_type,
                    unit_price_idr: variant.price_idr,
                    quantity: entry.quantity,
                    line_total_idr: line_total,
                    available_stock,
                    warranty_days: variant.warranty_days,
                });
            }
        }
    }

    Ok(inertia::render(
        "Cart/Index",
        props! {
            items,
            subtotalIdr => subtotal_idr,
            userBalance => user.balance,
            defaultWhatsapp => user.whatsapp,
        },
    ))
}

pub async fn store(input: ValidRequest<AddCartItem>) -> laravel::Result<Redirect> {
    let (form, request) = input.into_parts();
    let session = request.session()?;

    let mut cart = session.get::<Vec<CartEntry>>("cart").unwrap_or_default();
    if let Some(existing) = cart.iter_mut().find(|item| item.variant_id == form.variant_id) {
        existing.quantity = (existing.quantity + form.quantity).min(10);
    } else {
        cart.push(CartEntry {
            variant_id: form.variant_id,
            quantity: form.quantity,
        });
    }

    session.put("cart", &cart);
    inertia::flash("toast", "Produk ditambahkan ke keranjang belanja.")?;

    Ok(Redirect::to("/cart"))
}

pub async fn destroy(Params(variant_id): Params<i64>, request: Request) -> laravel::Result<Redirect> {
    let session = request.session()?;
    let mut cart = session.get::<Vec<CartEntry>>("cart").unwrap_or_default();
    cart.retain(|item| item.variant_id != variant_id);
    session.put("cart", &cart);

    inertia::flash("toast", "Item dihapus dari keranjang.")?;

    Ok(Redirect::to("/cart"))
}
