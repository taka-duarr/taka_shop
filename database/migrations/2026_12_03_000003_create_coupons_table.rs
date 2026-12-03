use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("coupons", |table| {
            table.id();
            table.string("code").length(40).unique();
            table.string("discount_type").length(20).default("percent");
            table.big_integer("discount_value");
            table.big_integer("min_order_idr").default(0);
            table.integer("max_uses").nullable();
            table.integer("used_count").default(0);
            table.timestamp("expires_at").nullable();
            table.boolean("is_active").default(true);
            table.timestamps();
        })
        .await
}
