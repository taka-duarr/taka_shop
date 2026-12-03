use app::models::{
    DigitalCredentials, DigitalStock, Order, OrderStatus, Product, ProductVariant, StockStatus,
    User,
};
use laravel::model::create;
use laravel::testing::prelude::*;

#[laravel::test]
async fn storefront_catalog_renders_for_visitors(app: Application) -> laravel::Result<()> {
    let product = Product::factory().create().await?;
    create!(ProductVariant {
        product: &product,
        name: "1 Bulan",
        price_idr: 45_000_i64,
    })
    .await?;

    app.get("/")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Storefront/Index")
        .has("products");

    Ok(())
}

#[laravel::test]
async fn guests_are_redirected_from_protected_routes(app: Application) {
    app.get("/dashboard").await.assert_redirect_to("/login");
    app.get("/cart").await.assert_redirect_to("/login");
}

#[laravel::test]
async fn customer_checkout_reserves_stock_and_unlocks_vault_after_payment(
    app: Application,
) -> laravel::Result<()> {
    let buyer = User::factory().create().await?;
    let stranger = User::factory().create().await?;

    let product = Product::factory().create().await?;
    let variant = create!(ProductVariant {
        product: &product,
        name: "1 Bulan — Private",
        duration_days: 30,
        warranty_days: 30,
        price_idr: 45_000_i64,
    })
    .await?;

    let stock = create!(DigitalStock {
        product_variant_id: variant.id,
        batch_code: "TEST-01",
        credentials: (DigitalCredentials {
            login_email: "vault.test@takashop.id".to_string(),
            login_password: "SecretPassword123".to_string(),
            pin: Some("4321".to_string()),
            note: Some("Test vault".to_string()),
        }),
        status: StockStatus::Available,
    })
    .await?;

    let add_res = app
        .post("/cart/items")
        .acting_as(&buyer)
        .form([("variant_id", variant.id.to_string()), ("quantity", "1".to_string())])
        .await;
    add_res.assert_redirect_to("/cart");

    let checkout_res = app
        .post("/checkout")
        .acting_as(&buyer)
        .with_cookies_from(&add_res)
        .form([
            ("payment_method", "qris"),
            ("customer_whatsapp", "081234567890"),
        ])
        .await;
    checkout_res.assert_redirect();

    let order = Order::query()
        .filter(Order::user_id.eq(buyer.id))
        .first_or_fail()
        .await?;
    assert_eq!(order.status, OrderStatus::Pending);

    let reserved = DigitalStock::find_or_fail(stock.id).await?;
    assert_eq!(reserved.status, StockStatus::Reserved);

    // Cross-tenant isolation: stranger gets 404 on buyer's order
    app.get(&format!("/orders/{}", order.invoice_number))
        .acting_as(&stranger)
        .await
        .assert_not_found();

    // Pay order (idempotent confirmation)
    app.post(&format!("/orders/{}/pay", order.invoice_number))
        .acting_as(&buyer)
        .await
        .assert_redirect();

    let paid_order = Order::find_or_fail(order.id).await?;
    assert_eq!(paid_order.status, OrderStatus::Paid);

    let sold_stock = DigitalStock::find_or_fail(stock.id).await?;
    assert_eq!(sold_stock.status, StockStatus::Sold);

    app.get(&format!("/orders/{}", order.invoice_number))
        .acting_as(&buyer)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Orders/Show")
        .has("items");

    Ok(())
}

#[laravel::test]
async fn admin_can_bulk_import_encrypted_stocks_and_customers_cannot(
    app: Application,
) -> laravel::Result<()> {
    let customer = User::factory().create().await?;
    let admin = User::factory().admin().create().await?;

    app.get("/admin")
        .acting_as(&customer)
        .await
        .assert_forbidden();

    let product = Product::factory().create().await?;
    let variant = create!(ProductVariant {
        product: &product,
        name: "1 Bulan",
        price_idr: 25_000_i64,
    })
    .await?;

    app.post("/admin/stocks/bulk")
        .acting_as(&admin)
        .form([
            ("product_variant_id", variant.id.to_string()),
            ("batch_code", "BATCH-DEC".to_string()),
            (
                "raw_lines",
                "a@test.id|pass1|1111|note1\nb@test.id|pass2|2222|note2".to_string(),
            ),
        ])
        .await
        .assert_redirect_to("/admin/stocks");

    let count = DigitalStock::query()
        .filter(DigitalStock::product_variant_id.eq(variant.id))
        .count()
        .await?;
    assert_eq!(count, 2);

    Ok(())
}

#[laravel::test]
async fn admin_login_redirects_directly_to_admin_panel(app: Application) -> laravel::Result<()> {
    let admin = create!(User::factory().admin() { password: "password" }).await?;
    let customer = create!(User::factory() { password: "password" }).await?;

    app.post("/login")
        .form([("email", admin.email.as_str()), ("password", "password")])
        .await
        .assert_redirect_to("/admin");

    app.post("/login")
        .form([("email", customer.email.as_str()), ("password", "password")])
        .await
        .assert_redirect_to("/dashboard");

    Ok(())
}

#[laravel::test]
async fn admin_can_crud_products_and_variants(app: Application) -> laravel::Result<()> {
    let admin = User::factory().admin().create().await?;

    app.get("/admin/products")
        .acting_as(&admin)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Admin/Products/Index");

    app.get("/admin/products/create")
        .acting_as(&admin)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Admin/Products/Create");

    app.post("/admin/products")
        .acting_as(&admin)
        .form([
            ("name", "Claude Pro"),
            ("slug", "claude-pro-crud-test"),
            ("category", "ai_productivity"),
            ("delivery_type", "auto"),
            ("account_type", "private"),
            ("tagline", "AI coding & reasoning"),
            ("description", "Akses penuh Claude Pro untuk kerja harian."),
            ("terms", "Garansi penuh 30 hari."),
            ("activation_guide", "Login via Brankas Member."),
            ("badge", "Baru"),
            ("variant_name", "1 Bulan — Private"),
            ("duration_days", "30"),
            ("warranty_days", "30"),
            ("price_idr", "195000"),
        ])
        .await
        .assert_redirect_to("/admin/products");

    let created = Product::first_where(Product::slug.eq("claude-pro-crud-test"))
        .await?
        .expect("product created");

    app.get(&format!("/admin/products/{}/edit", created.id))
        .acting_as(&admin)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Admin/Products/Edit");

    app.put(&format!("/admin/products/{}", created.id))
        .acting_as(&admin)
        .form([
            ("name", "Claude Pro Updated"),
            ("slug", "claude-pro-crud-test"),
            ("category", "ai_productivity"),
            ("delivery_type", "auto"),
            ("account_type", "private"),
            ("tagline", "Tagline terbaru"),
            ("description", "Deskripsi terbaru."),
            ("terms", "Garansi 30 hari."),
            ("activation_guide", "Panduan terbaru."),
            ("is_active", "true"),
        ])
        .await
        .assert_redirect_to("/admin/products");

    let updated = Product::find_or_fail(created.id).await?;
    assert_eq!(updated.name, "Claude Pro Updated");

    app.post(&format!("/admin/products/{}/variants", created.id))
        .acting_as(&admin)
        .form([
            ("name", "3 Bulan — Private"),
            ("duration_days", "90"),
            ("warranty_days", "90"),
            ("price_idr", "550000"),
        ])
        .await
        .assert_redirect_to(&format!("/admin/products/{}/edit", created.id));

    let variant_count = ProductVariant::query()
        .filter(ProductVariant::product_id.eq(created.id))
        .count()
        .await?;
    assert_eq!(variant_count, 2);

    app.delete(&format!("/admin/products/{}", created.id))
        .acting_as(&admin)
        .await
        .assert_redirect_to("/admin/products");

    assert!(Product::find(created.id).await?.is_none());

    Ok(())
}
