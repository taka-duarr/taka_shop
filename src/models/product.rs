use laravel::model::{Faker, HasMany, IntoCreate, create, factory, model};
use laravel::prelude::*;
use laravel::time::Timestamp;
use serde::{Deserialize, Serialize};

use crate::models::ProductVariant;

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum ProductCategory {
    Streaming,
    AiProductivity,
    Cloud,
    Design,
    Gaming,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum DeliveryType {
    Auto,
    Manual,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum AccountType {
    Private,
    Sharing,
    FamilyInvite,
    Voucher,
}

#[model(route_key = "slug")]
pub struct Product {
    pub id: i64,
    pub slug: String,
    pub name: String,
    pub category: ProductCategory,
    #[default]
    pub delivery_type: DeliveryType,
    #[default]
    pub account_type: AccountType,
    pub tagline: String,
    pub description: String,
    pub terms: String,
    pub activation_guide: String,
    pub badge: Option<String>,
    #[default]
    pub accent_color: String,
    #[default]
    pub is_featured: bool,
    #[default]
    pub is_active: bool,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[has_many]
    pub variants: HasMany<ProductVariant>,
}

#[factory(Product)]
pub struct ProductFactory;

impl ProductFactory {
    fn definition(_fake: &mut Faker) -> impl IntoCreate<Product> {
        let slug = format!("produk-{}", laravel::str::Ulid::new());

        create!(Product {
            slug,
            name: "Google One AI Pro",
            category: ProductCategory::AiProductivity,
            delivery_type: DeliveryType::Auto,
            account_type: AccountType::Private,
            tagline: "Penyimpanan 2 TB + Gemini Advanced siap pakai",
            description: "Akses penuh Google One AI Pro termasuk Gemini Advanced dan 2 TB Google Drive.",
            terms: "Garansi penuh selama masa aktif. Dilarang mengubah informasi pemulihan tanpa izin.",
            activation_guide: "Login menggunakan kredensial dari Brankas Pesanan setelah pembayaran lunas.",
            badge: Some("Auto 24/7".to_string()),
            accent_color: "#C85A32",
            is_featured: true,
            is_active: true,
        })
    }
}
