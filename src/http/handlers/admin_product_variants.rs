use laravel::auth::Authenticated;
use laravel::inertia;
use laravel::model::{create, update};
use laravel::prelude::*;

use crate::models::{AdminPolicy, OrderItem, Product, ProductVariant, User};

#[laravel::input]
#[validate(authenticated)]
pub struct StoreVariantInput {
    #[validate(required, max_length(80))]
    pub name: String,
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
pub struct UpdateVariantInput {
    #[validate(required, max_length(80))]
    pub name: String,
    #[validate(min_value(1), max_value(1000))]
    pub duration_days: i32,
    #[validate(min_value(0), max_value(1000))]
    pub warranty_days: i32,
    #[validate(min_value(1000))]
    pub price_idr: i64,
    pub original_price_idr: Option<i64>,
    #[serde(default)]
    pub is_active: bool,
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    product: Product,
    Valid(form): Valid<StoreVariantInput>,
) -> laravel::Result<Redirect> {
    user.authorize(AdminPolicy::manage, ()).await?;

    let variant = create!(ProductVariant {
        product: &product,
        name: &form.name,
        duration_days: form.duration_days,
        warranty_days: form.warranty_days,
        price_idr: form.price_idr,
        original_price_idr: form.original_price_idr,
        is_active: true,
    })
    .await?;

    inertia::flash("toast", format!("Varian {} berhasil ditambahkan.", variant.name))?;

    Ok(Redirect::to(format!("/admin/products/{}/edit", product.id)))
}

pub async fn update_variant(
    Authenticated(user): Authenticated<User>,
    mut variant: ProductVariant,
    Valid(form): Valid<UpdateVariantInput>,
) -> laravel::Result<Redirect> {
    user.authorize(AdminPolicy::manage, ()).await?;

    let product_id = variant.product_id;

    update!(variant {
        name: &form.name,
        duration_days: form.duration_days,
        warranty_days: form.warranty_days,
        price_idr: form.price_idr,
        original_price_idr: form.original_price_idr,
        is_active: form.is_active,
    })
    .await?;

    inertia::flash("toast", format!("Varian {} berhasil diperbarui.", variant.name))?;

    Ok(Redirect::to(format!("/admin/products/{product_id}/edit")))
}

pub async fn destroy(
    Authenticated(user): Authenticated<User>,
    mut variant: ProductVariant,
) -> laravel::Result<Redirect> {
    user.authorize(AdminPolicy::manage, ()).await?;

    let product_id = variant.product_id;
    let has_orders = OrderItem::query()
        .filter(OrderItem::product_variant_id.eq(variant.id))
        .exists()
        .await?;

    if has_orders {
        update!(variant { is_active: false }).await?;
        inertia::flash(
            "toast",
            format!(
                "Varian {} sudah pernah dipesan sehingga dinonaktifkan agar riwayat order tetap utuh.",
                variant.name
            ),
        )?;
    } else {
        let name = variant.name.clone();
        variant.delete().await?;
        inertia::flash("toast", format!("Varian {name} berhasil dihapus."))?;
    }

    Ok(Redirect::to(format!("/admin/products/{product_id}/edit")))
}
