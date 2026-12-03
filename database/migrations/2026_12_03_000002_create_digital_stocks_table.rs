use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("digital_stocks", |table| {
            table.id();
            table
                .foreign_id("product_variant_id")
                .constrained()
                .cascade_on_delete();
            table.string("batch_code").length(64).default("BATCH-01");
            table.text("credentials");
            table.string("status").length(24).default("available");
            table.timestamp("reserved_until").nullable();
            table.timestamp("sold_at").nullable();
            table.timestamps();

            table.index(["product_variant_id", "status"]);
        })
        .await
}
