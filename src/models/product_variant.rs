use laravel::model::{BelongsTo, HasMany, model};
use laravel::time::Timestamp;

use crate::models::{DigitalStock, Product};

#[model]
pub struct ProductVariant {
    pub id: i64,
    pub product_id: i64,
    pub name: String,
    #[default]
    pub duration_days: i32,
    #[default]
    pub warranty_days: i32,
    pub price_idr: i64,
    pub original_price_idr: Option<i64>,
    #[default]
    pub is_active: bool,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub product: BelongsTo<Product>,
    #[has_many]
    pub digital_stocks: HasMany<DigitalStock>,
}
