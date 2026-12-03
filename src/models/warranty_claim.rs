use laravel::auth::{Access, policy};
use laravel::model::{BelongsTo, model};
use laravel::prelude::*;
use laravel::time::Timestamp;
use serde::{Deserialize, Serialize};

use crate::models::{DigitalStock, OrderItem, User};

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum IssueType {
    WrongPassword,
    ScreenLimit,
    Downgraded,
    Other,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum ClaimStatus {
    Open,
    Approved,
    Rejected,
}

#[model]
pub struct WarrantyClaim {
    pub id: i64,
    pub order_item_id: i64,
    pub user_id: i64,
    pub issue_type: IssueType,
    pub description: String,
    #[default]
    pub status: ClaimStatus,
    pub admin_note: Option<String>,
    pub replacement_stock_id: Option<i64>,
    pub resolved_at: Option<Timestamp>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub order_item: BelongsTo<OrderItem>,
    #[belongs_to]
    pub user: BelongsTo<User>,
    #[belongs_to(foreign_key = "replacement_stock_id")]
    pub replacement_stock: BelongsTo<Option<DigitalStock>>,
}

pub struct WarrantyClaimPolicy;

#[policy]
impl WarrantyClaimPolicy {
    pub fn view(user: &User, claim: &WarrantyClaim) -> Access {
        if user.id == claim.user_id || user.is_admin() {
            Access::allow()
        } else {
            Access::deny_as_not_found()
        }
    }
}
