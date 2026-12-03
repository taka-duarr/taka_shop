use laravel::auth::{Authenticate, RedirectIfAuthenticated};
use laravel::http::middleware::PreventRequestForgery;
use laravel::prelude::*;

use crate::http::handlers::{
    admin, admin_product_variants, admin_products, auth, cart, checkout, dashboard, orders,
    storefront, warranty_claims,
};

pub fn routes(route: &mut Router) {
    route.get("/", storefront::index);
    route.get("/products/{product:slug}", storefront::show);
    route.get("/track", storefront::track);

    route.middleware(RedirectIfAuthenticated).group(|route| {
        route.get("/login", auth::show_login);
        route.post("/login", auth::login);
        route.get("/register", auth::show_register);
        route.post("/register", auth::register);
    });

    route.middleware(Authenticate).group(|route| {
        route.post("/logout", auth::logout);

        route.get("/dashboard", dashboard::show);
        route.get("/cart", cart::index);
        route.post("/cart/items", cart::store);
        route.delete("/cart/items/{variant_id}", cart::destroy);
        route.post("/checkout", checkout::store);

        route.get("/orders/{order:invoice_number}", orders::show);
        route.post("/orders/{order:invoice_number}/pay", orders::pay);
        route.post("/warranty-claims", warranty_claims::store);

        route.prefix("/admin").group(|route| {
            route.get("/", admin::dashboard);
            route.get("/products", admin_products::index);
            route.get("/products/create", admin_products::create_form);
            route.post("/products", admin_products::store);
            route.get("/products/{product:id}/edit", admin_products::edit);
            route.put("/products/{product:id}", admin_products::update_product);
            route.delete("/products/{product:id}", admin_products::destroy);
            route.post(
                "/products/{product:id}/variants",
                admin_product_variants::store,
            );
            route.put(
                "/variants/{product_variant}",
                admin_product_variants::update_variant,
            );
            route.delete(
                "/variants/{product_variant}",
                admin_product_variants::destroy,
            );
            route.get("/stocks", admin::stocks);
            route.post("/stocks/bulk", admin::bulk_import_stocks);
            route.get("/orders", admin::orders);
            route.post("/orders/{order:invoice_number}/confirm", admin::confirm_order);
            route.get("/warranties", admin::warranties);
            route.post("/warranties/{warranty_claim}/resolve", admin::resolve_warranty);
            route.get("/coupons", admin::coupons);
            route.post("/coupons", admin::store_coupon);
        });
    });

    route
        .fallback(async || laravel::abort(404))
        .without_middleware::<PreventRequestForgery>();
}
