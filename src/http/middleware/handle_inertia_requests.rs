use laravel::inertia::{self, Props, props};
use laravel::prelude::*;
use serde_json::json;

use crate::actions::orders::CartEntry;
use crate::models::User;

pub struct HandleInertiaRequests;

impl inertia::Middleware for HandleInertiaRequests {
    async fn share(&self, request: &Request) -> laravel::Result<Props> {
        let user: Option<User> = request.user().await?;
        let session = request.session().ok().cloned();

        Ok(props! {
            name => laravel::config().app.name.clone(),
            auth => json!({ "user": user }),
            status => session.as_ref().and_then(|s| s.get::<String>("status")),
            cartCount => inertia::lazy(async move || {
                let count: u32 = session
                    .and_then(|s| s.get::<Vec<CartEntry>>("cart"))
                    .unwrap_or_default()
                    .iter()
                    .map(|e| e.quantity)
                    .sum();
                count
            }),
        })
    }

    fn configure(&self, config: inertia::Config) -> inertia::Config {
        config.encrypt_history(true)
    }

    fn error_page(&self) -> Option<&str> {
        Some("Error")
    }
}
