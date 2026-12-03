use laravel::auth::Authenticated;
use laravel::inertia;
use laravel::model::create;
use laravel::prelude::*;
use laravel::validation::invalid;

use crate::models::{ClaimStatus, IssueType, OrderItem, OrderStatus, User, WarrantyClaim};

#[laravel::input]
#[validate(authenticated)]
pub struct StoreWarrantyClaim {
    #[validate(exists(OrderItem::id))]
    pub order_item_id: i64,
    pub issue_type: IssueType,
    #[validate(required, min_length(10), max_length(1000))]
    pub description: String,
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(form): Valid<StoreWarrantyClaim>,
) -> laravel::Result<Redirect> {
    let item = OrderItem::query()
        .with(OrderItem::order)
        .find_or_fail(form.order_item_id)
        .await?;

    let order = &*item.order;
    if order.user_id != user.id || order.status != OrderStatus::Paid {
        return Err(laravel::abort(404));
    }

    if item
        .warranty_until
        .is_some_and(|w| w < laravel::now().into())
    {
        invalid!(order_item_id => "Masa garansi untuk produk ini telah berakhir.");
    }

    let already_open = WarrantyClaim::query()
        .filter(
            WarrantyClaim::order_item_id.eq(item.id) & WarrantyClaim::status.eq(ClaimStatus::Open),
        )
        .exists()
        .await?;

    if already_open {
        invalid!(order_item_id => "Tiket garansi untuk item ini masih dalam proses penanganan.");
    }

    create!(WarrantyClaim {
        order_item_id: item.id,
        user_id: user.id,
        issue_type: form.issue_type,
        description: form.description,
        status: ClaimStatus::Open,
    })
    .await?;

    inertia::flash(
        "toast",
        "Tiket klaim garansi terkirim! Admin akan segera memverifikasi & mengganti akun.",
    )?;

    Ok(Redirect::to("/dashboard"))
}
