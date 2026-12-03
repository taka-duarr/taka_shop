use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("orders", |table| {
            table.id();
            table.string("invoice_number").length(48).unique();
            table.foreign_id("user_id").constrained().cascade_on_delete();
            table.string("coupon_code").length(40).nullable();
            table.big_integer("subtotal_idr");
            table.big_integer("discount_idr").default(0);
            table.big_integer("total_idr");
            table.string("payment_method").length(32).default("qris");
            table.string("status").length(24).default("pending");
            table.string("payment_reference").length(128).nullable();
            table.string("customer_whatsapp").length(32).nullable();
            table.text("customer_note").nullable();
            table.timestamp("expires_at").nullable();
            table.timestamp("paid_at").nullable();
            table.timestamps();

            table.index(["user_id", "status"]);
        })
        .await?;

    tx.schema()
        .create("order_items", |table| {
            table.id();
            table.foreign_id("order_id").constrained().cascade_on_delete();
            table.foreign_id("product_variant_id").constrained();
            table.foreign_id("digital_stock_id").nullable().constrained();
            table.string("product_name");
            table.string("variant_name");
            table.string("delivery_type").length(20).default("auto");
            table.big_integer("unit_price_idr");
            table.timestamp("warranty_until").nullable();
            table.timestamp("service_expires_at").nullable();
            table.timestamps();

            table.index(["order_id"]);
        })
        .await
}
