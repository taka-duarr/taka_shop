use std::collections::HashMap;

use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::validation::{ValidRequest, invalid};
use serde::Serialize;

use crate::models::{
    AccountType, AdminPolicy, AuditLog, DeliveryType, DigitalStock, OrderItem, Product,
    ProductCategory, ProductVariant, StockStatus, User,
};

#[laravel::input]
#[validate(authenticated)]
pub struct StoreProductInput {
    #[validate(required, max_length(120))]
    pub name: String,
    #[transform(lowercase)]
    #[validate(required, max_length(120), unique(Product::slug))]
    pub slug: String,
    pub category: ProductCategory,
    pub delivery_type: DeliveryType,
    pub account_type: AccountType,
    #[validate(required, max_length(220))]
    pub tagline: String,
    #[validate(required)]
    pub description: String,
    #[validate(required)]
    pub terms: String,
    #[validate(required)]
    pub activation_guide: String,
    #[validate(max_length(40))]
    pub badge: Option<String>,
    #[serde(default)]
    pub is_featured: bool,
    #[serde(default = "default_true")]
    pub is_active: bool,
    #[validate(required, max_length(80))]
    pub variant_name: String,
    #[validate(min_value(1), max_value(1000))]
    pub duration_days: i32,
    #[validate(min_value(0), max_value(1000))]
    pub warranty_days: i32,
    #[validate(min_value(1000))]
    pub price_idr: i64,
    pub original_price_idr: Option<i64>,
}

#[laravel::input]
#[validate(authenticated)]
pub struct UpdateProductInput {
    #[validate(required, max_length(120))]
    pub name: String,
    #[transform(lowercase)]
    #[validate(required, max_length(120))]
    pub slug: String,
    pub category: ProductCategory,
    pub delivery_type: DeliveryType,
    pub account_type: AccountType,
    #[validate(required, max_length(220))]
    pub tagline: String,
    #[validate(required)]
    pub description: String,
    #[validate(required)]
    pub terms: String,
    #[validate(required)]
    pub activation_guide: String,
    #[validate(max_length(40))]
    pub badge: Option<String>,
    #[serde(default)]
    pub is_featured: bool,
    #[serde(default)]
    pub is_active: bool,
}

fn default_true() -> bool {
    true
}

#[derive(Serialize)]
struct AdminVariantView {
    id: i64,
    name: String,
    duration_days: i32,
    warranty_days: i32,
    price_idr: i64,
    original_price_idr: Option<i64>,
    is_active: bool,
    available_stock: usize,
}

#[derive(Serialize)]
struct AdminProductView {
    id: i64,
    slug: String,
    name: String,
    category: ProductCategory,
    delivery_type: DeliveryType,
    account_type: AccountType,
    tagline: String,
    description: String,
    terms: String,
    activation_guide: String,
    badge: Option<String>,
    is_featured: bool,
    is_active: bool,
    total_available_stock: usize,
    variants: Vec<AdminVariantView>,
}

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(AdminPolicy::manage, ()).await?;

    let products = Product::query()
        .with(Product::variants)
        .latest(Product::created_at)
        .get()
        .await?;

    let stock_counts = available_stock_by_variant().await?;

    let rows: Vec<AdminProductView> = products
        .into_iter()
        .map(|p| map_product_view(p, &stock_counts))
        .collect();

    Ok(inertia::render("Admin/Products/Index", props! { products => rows }))
}

pub async fn create_form(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(AdminPolicy::manage, ()).await?;

    Ok(inertia::render("Admin/Products/Create", props! {}))
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    input: ValidRequest<StoreProductInput>,
) -> laravel::Result<Redirect> {
    user.authorize(AdminPolicy::manage, ()).await?;
    let (form, request) = input.into_parts();

    let product = create!(Product {
        slug: &form.slug,
        name: &form.name,
        category: form.category,
        delivery_type: form.delivery_type,
        account_type: form.account_type,
        tagline: &form.tagline,
        description: &form.description,
        terms: &form.terms,
        activation_guide: &form.activation_guide,
        badge: form.badge.clone(),
        accent_color: "#191917",
        is_featured: form.is_featured,
        is_active: form.is_active,
    })
    .await?;

    create!(ProductVariant {
        product: &product,
        name: &form.variant_name,
        duration_days: form.duration_days,
        warranty_days: form.warranty_days,
        price_idr: form.price_idr,
        original_price_idr: form.original_price_idr,
        is_active: true,
    })
    .await?;

    create!(AuditLog {
        user_id: Some(user.id),
        action: "product.created",
        target_type: "product",
        target_id: Some(product.id),
        metadata: Some(format!("slug={}", product.slug)),
        ip_address: Some(request.ip().to_string()),
    })
    .await?;

    inertia::flash("toast", format!("Produk {} berhasil ditambahkan.", product.name))?;

    Ok(Redirect::to("/admin/products"))
}

pub async fn edit(
    Authenticated(user): Authenticated<User>,
    product: Product,
) -> laravel::Result<Page> {
    user.authorize(AdminPolicy::manage, ()).await?;

    let product = Product::query()
        .with(Product::variants)
        .find_or_fail(product.id)
        .await?;

    let stock_counts = available_stock_by_variant().await?;
    let view = map_product_view(product, &stock_counts);

    Ok(inertia::render("Admin/Products/Edit", props! { product => view }))
}

pub async fn update_product(
    Authenticated(user): Authenticated<User>,
    mut product: Product,
    input: ValidRequest<UpdateProductInput>,
) -> laravel::Result<Redirect> {
    user.authorize(AdminPolicy::manage, ()).await?;
    let (form, request) = input.into_parts();

    let slug_taken = Product::query()
        .filter(Product::slug.eq(&form.slug) & Product::id.ne(product.id))
        .exists()
        .await?;

    if slug_taken {
        invalid!(slug => "Slug URL sudah digunakan oleh produk lain.");
    }

    update!(product {
        name: &form.name,
        slug: &form.slug,
        category: form.category,
        delivery_type: form.delivery_type,
        account_type: form.account_type,
        tagline: &form.tagline,
        description: &form.description,
        terms: &form.terms,
        activation_guide: &form.activation_guide,
        badge: form.badge.clone(),
        is_featured: form.is_featured,
        is_active: form.is_active,
    })
    .await?;

    create!(AuditLog {
        user_id: Some(user.id),
        action: "product.updated",
        target_type: "product",
        target_id: Some(product.id),
        metadata: Some(format!("slug={}", product.slug)),
        ip_address: Some(request.ip().to_string()),
    })
    .await?;

    inertia::flash("toast", format!("Produk {} berhasil diperbarui.", product.name))?;

    Ok(Redirect::to("/admin/products"))
}

pub async fn destroy(
    Authenticated(user): Authenticated<User>,
    mut product: Product,
    request: Request,
) -> laravel::Result<Redirect> {
    user.authorize(AdminPolicy::manage, ()).await?;

    let variant_ids = ProductVariant::query()
        .filter(ProductVariant::product_id.eq(product.id))
        .pluck(ProductVariant::id)
        .await?;

    let has_orders = if variant_ids.is_empty() {
        false
    } else {
        OrderItem::query()
            .filter(OrderItem::product_variant_id.is_in(&variant_ids))
            .exists()
            .await?
    };

    if has_orders {
        update!(product { is_active: false }).await?;

        create!(AuditLog {
            user_id: Some(user.id),
            action: "product.archived",
            target_type: "product",
            target_id: Some(product.id),
            metadata: Some(format!("slug={}", product.slug)),
            ip_address: Some(request.ip().to_string()),
        })
        .await?;

        inertia::flash(
            "toast",
            format!(
                "Produk {} memiliki riwayat transaksi sehingga dinonaktifkan (arsip) agar data order tetap aman.",
                product.name
            ),
        )?;
    } else {
        let name = product.name.clone();
        let slug = product.slug.clone();
        let id = product.id;
        product.delete().await?;

        create!(AuditLog {
            user_id: Some(user.id),
            action: "product.deleted",
            target_type: "product",
            target_id: Some(id),
            metadata: Some(format!("slug={slug}")),
            ip_address: Some(request.ip().to_string()),
        })
        .await?;

        inertia::flash("toast", format!("Produk {name} berhasil dihapus."))?;
    }

    Ok(Redirect::to("/admin/products"))
}

async fn available_stock_by_variant() -> laravel::Result<HashMap<i64, usize>> {
    let stocks = DigitalStock::query()
        .filter(DigitalStock::status.eq(StockStatus::Available))
        .get()
        .await?;

    let mut counts = HashMap::new();
    for stock in stocks {
        *counts.entry(stock.product_variant_id).or_insert(0) += 1;
    }

    Ok(counts)
}

fn map_product_view(
    product: Product,
    stock_counts: &HashMap<i64, usize>,
) -> AdminProductView {
    let mut variants: Vec<AdminVariantView> = product
        .variants
        .iter()
        .map(|v| AdminVariantView {
            id: v.id,
            name: v.name.clone(),
            duration_days: v.duration_days,
            warranty_days: v.warranty_days,
            price_idr: v.price_idr,
            original_price_idr: v.original_price_idr,
            is_active: v.is_active,
            available_stock: stock_counts.get(&v.id).copied().unwrap_or(0),
        })
        .collect();
    variants.sort_by_key(|v| v.price_idr);

    let total_available_stock: usize = variants.iter().map(|v| v.available_stock).sum();

    AdminProductView {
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
        is_featured: product.is_featured,
        is_active: product.is_active,
        total_available_stock,
        variants,
    }
}
