use laravel::auth::{Access, policy};
use laravel::model::{BelongsTo, HasMany, model};
use laravel::prelude::*;
use laravel::time::Timestamp;
use serde::{Deserialize, Serialize};

use crate::models::{OrderItem, User};

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum PaymentMethod {
    Qris,
    Gopay,
    Ovo,
    Dana,
    VaBca,
    Balance,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum OrderStatus {
    Pending,
    Paid,
    Expired,
    Cancelled,
    Refunded,
}

#[model(route_key = "invoice_number")]
pub struct Order {
    pub id: i64,
    pub invoice_number: String,
    pub user_id: i64,
    pub coupon_code: Option<String>,
    pub subtotal_idr: i64,
    #[default]
    pub discount_idr: i64,
    pub total_idr: i64,
    #[default]
    pub payment_method: PaymentMethod,
    #[default]
    pub status: OrderStatus,
    pub payment_reference: Option<String>,
    pub customer_whatsapp: Option<String>,
    pub customer_note: Option<String>,
    pub expires_at: Option<Timestamp>,
    pub paid_at: Option<Timestamp>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub user: BelongsTo<User>,
    #[has_many]
    pub items: HasMany<OrderItem>,
}

pub struct OrderPolicy;

#[policy]
impl OrderPolicy {
    pub fn view(user: &User, order: &Order) -> Access {
        if user.id == order.user_id || user.is_admin() {
            Access::allow()
        } else {
            Access::deny_as_not_found()
        }
    }
}
