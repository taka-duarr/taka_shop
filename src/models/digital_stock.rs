use laravel::crypt::Encrypted;
use laravel::db;
use laravel::model::{BelongsTo, model};
use laravel::prelude::*;
use laravel::time::Timestamp;
use serde::{Deserialize, Serialize};

use crate::models::ProductVariant;

#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize, db::Json)]
pub struct DigitalCredentials {
    pub login_email: String,
    pub login_password: String,
    pub pin: Option<String>,
    pub note: Option<String>,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum StockStatus {
    Available,
    Reserved,
    Sold,
    Replaced,
    Expired,
}

#[model]
pub struct DigitalStock {
    pub id: i64,
    pub product_variant_id: i64,
    #[default]
    pub batch_code: String,
    #[serde(skip)]
    pub credentials: Encrypted<DigitalCredentials>,
    #[default]
    pub status: StockStatus,
    pub reserved_until: Option<Timestamp>,
    pub sold_at: Option<Timestamp>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub product_variant: BelongsTo<ProductVariant>,
}
