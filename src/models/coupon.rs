use laravel::model::model;
use laravel::prelude::*;
use laravel::time::Timestamp;
use serde::{Deserialize, Serialize};

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum DiscountType {
    Percent,
    Fixed,
}

#[model]
pub struct Coupon {
    pub id: i64,
    pub code: String,
    #[default]
    pub discount_type: DiscountType,
    pub discount_value: i64,
    #[default]
    pub min_order_idr: i64,
    pub max_uses: Option<i32>,
    #[default]
    pub used_count: i32,
    pub expires_at: Option<Timestamp>,
    #[default]
    pub is_active: bool,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

impl Coupon {
    pub fn calculate_discount(&self, subtotal_idr: i64) -> Option<i64> {
        if !self.is_active || subtotal_idr < self.min_order_idr {
            return None;
        }
        if let Some(max) = self.max_uses
            && self.used_count >= max
        {
            return None;
        }
        if let Some(expires_at) = self.expires_at
            && expires_at < laravel::now().into()
        {
            return None;
        }

        let discount = match self.discount_type {
            DiscountType::Percent => (subtotal_idr * self.discount_value.clamp(0, 100)) / 100,
            DiscountType::Fixed => self.discount_value,
        };

        Some(discount.min(subtotal_idr).max(0))
    }
}
