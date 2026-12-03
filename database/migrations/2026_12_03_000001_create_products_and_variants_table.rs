use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("products", |table| {
            table.id();
            table.string("slug").unique();
            table.string("name");
            table.string("category").length(40);
            table.string("delivery_type").length(20).default("auto");
            table.string("account_type").length(32).default("private");
            table.string("tagline");
            table.text("description");
            table.text("terms");
            table.text("activation_guide");
            table.string("badge").length(40).nullable();
            table.string("accent_color").length(24).default("#C85A32");
            table.boolean("is_featured").default(false);
            table.boolean("is_active").default(true);
            table.timestamps();

            table.index(["category", "is_active"]);
        })
        .await?;

    tx.schema()
        .create("product_variants", |table| {
            table.id();
            table.foreign_id("product_id").constrained().cascade_on_delete();
            table.string("name");
            table.integer("duration_days").default(30);
            table.integer("warranty_days").default(30);
            table.big_integer("price_idr");
            table.big_integer("original_price_idr").nullable();
            table.boolean("is_active").default(true);
            table.timestamps();

            table.index(["product_id", "is_active"]);
        })
        .await
}
