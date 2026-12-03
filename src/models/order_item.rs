use laravel::model::{BelongsTo, model};
use laravel::time::Timestamp;

use crate::models::{DeliveryType, DigitalStock, Order, ProductVariant};

#[model]
pub struct OrderItem {
    pub id: i64,
    pub order_id: i64,
    pub product_variant_id: i64,
    pub digital_stock_id: Option<i64>,
    pub product_name: String,
    pub variant_name: String,
    #[default]
    pub delivery_type: DeliveryType,
    pub unit_price_idr: i64,
    pub warranty_until: Option<Timestamp>,
    pub service_expires_at: Option<Timestamp>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub order: BelongsTo<Order>,
    #[belongs_to]
    pub product_variant: BelongsTo<ProductVariant>,
    #[belongs_to]
    pub digital_stock: BelongsTo<Option<DigitalStock>>,
}
