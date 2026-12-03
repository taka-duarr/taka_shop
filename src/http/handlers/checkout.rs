use laravel::auth::Authenticated;
use laravel::inertia;
use laravel::prelude::*;
use laravel::validation::ValidRequest;

use crate::actions::orders::{CartEntry, PlaceOrderInput, place_order};
use crate::http::handlers::orders;
use crate::models::{PaymentMethod, User};

#[laravel::input]
#[validate(authenticated)]
pub struct CheckoutInput {
    pub payment_method: PaymentMethod,
    #[validate(max_length(40))]
    pub coupon_code: Option<String>,
    #[validate(max_length(32))]
    pub customer_whatsapp: Option<String>,
    #[validate(max_length(500))]
    pub customer_note: Option<String>,
    pub direct_variant_id: Option<i64>,
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    input: ValidRequest<CheckoutInput>,
) -> laravel::Result<Redirect> {
    let (form, request) = input.into_parts();
    let session = request.session()?;
    let ip = request.ip().to_string();

    let (items, clear_cart) = if let Some(variant_id) = form.direct_variant_id {
        (vec![CartEntry { variant_id, quantity: 1 }], false)
    } else {
        (
            session.get::<Vec<CartEntry>>("cart").unwrap_or_default(),
            true,
        )
    };

    let order = place_order(
        &user,
        PlaceOrderInput {
            items,
            payment_method: form.payment_method,
            coupon_code: form.coupon_code,
            customer_whatsapp: form.customer_whatsapp.or_else(|| user.whatsapp.clone()),
            customer_note: form.customer_note,
            ip_address: Some(ip),
        },
    )
    .await?;

    if clear_cart {
        session.forget("cart");
    }

    inertia::flash(
        "toast",
        format!("Invoice {} berhasil dibuat!", order.invoice_number),
    )?;

    Ok(redirect!(orders::show, &order))
}
