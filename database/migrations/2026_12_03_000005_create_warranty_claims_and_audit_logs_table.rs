use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("warranty_claims", |table| {
            table.id();
            table
                .foreign_id("order_item_id")
                .constrained()
                .cascade_on_delete();
            table.foreign_id("user_id").constrained().cascade_on_delete();
            table.string("issue_type").length(40);
            table.text("description");
            table.string("status").length(24).default("open");
            table.text("admin_note").nullable();
            table
                .foreign_id("replacement_stock_id")
                .nullable()
                .references("digital_stocks")
                .null_on_delete();
            table.timestamp("resolved_at").nullable();
            table.timestamps();

            table.index(["status", "created_at"]);
        })
        .await?;

    tx.schema()
        .create("audit_logs", |table| {
            table.id();
            table.foreign_id("user_id").nullable().constrained();
            table.string("action").length(64);
            table.string("target_type").length(64);
            table.big_integer("target_id").nullable();
            table.text("metadata").nullable();
            table.string("ip_address").length(64).nullable();
            table.timestamps();

            table.index(["action", "created_at"]);
        })
        .await
}
