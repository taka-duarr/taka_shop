use laravel::model::create;
use laravel::validation::invalid;

use crate::models::{AuditLog, DigitalCredentials, DigitalStock, ProductVariant, StockStatus};

pub async fn bulk_import(
    variant_id: i64,
    batch_code: &str,
    raw_lines: &str,
    admin_user_id: i64,
    ip_address: Option<String>,
) -> laravel::Result<usize> {
    let variant = ProductVariant::find_or_fail(variant_id).await?;

    let mut parsed: Vec<DigitalCredentials> = Vec::new();
    for line in raw_lines.lines() {
        let trimmed = line.trim();
        if trimmed.is_empty() {
            continue;
        }
        let parts: Vec<&str> = trimmed.split('|').map(|s| s.trim()).collect();
        if parts.len() < 2 || parts[0].is_empty() || parts[1].is_empty() {
            invalid!(raw_lines => "Format baris tidak valid. Gunakan: email|password|pin(opsional)|catatan(opsional)");
        }
        parsed.push(DigitalCredentials {
            login_email: parts[0].to_string(),
            login_password: parts[1].to_string(),
            pin: parts.get(2).filter(|s| !s.is_empty()).map(|s| (*s).to_string()),
            note: parts.get(3).filter(|s| !s.is_empty()).map(|s| (*s).to_string()),
        });
    }

    if parsed.is_empty() {
        invalid!(raw_lines => "Masukkan minimal 1 baris stok akun.");
    }

    let count = parsed.len();
    let batch = if batch_code.trim().is_empty() {
        "BATCH-01".to_string()
    } else {
        batch_code.trim().to_uppercase()
    };

    for creds in parsed {
        create!(DigitalStock {
            product_variant_id: variant.id,
            batch_code: batch.clone(),
            credentials: creds,
            status: StockStatus::Available,
        })
        .await?;
    }

    create!(AuditLog {
        user_id: Some(admin_user_id),
        action: "stock.bulk_import",
        target_type: "product_variant",
        target_id: Some(variant.id),
        metadata: Some(format!("batch={batch};count={count}")),
        ip_address,
    })
    .await?;

    Ok(count)
}
