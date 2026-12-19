# Quicker — Master Implementation Plan

| Phase | Scope | Target Repo |
| :--- | :--- | :--- |
| **Phase 1–1.2** | Store Partner upgrade, 12-state order lifecycle, Rider & Super Admin backend APIs, Quicker Store rebrand, encrypted delivery OTP | `Yogeshwari Dairy Shop Inventory System` (`feat/quick-commerce-store-partner`) |
| **Phase 1.3–1.6** | Static DB & security audit, customer dev-auth/RPC fail-closed hardening, sticky scroll layout fix, backup/deploy readiness | `Yogeshwari Dairy Shop Inventory System` |
| **Phase 2** | Rebrand & upgrade Customer storefront (`Quicker`), backend JWT auth, 12-state tracking + Delivery OTP + Leaflet rider pin, safe PWA | `Yogeshwari-Dairy-Ecommerce` (`feat/quicker-customer-integration`) |
| **Phase 3** | Build `Quicker Partner` standalone Rider PWA (duty toggle, accept/reject/pickup, throttled GPS, OTP+COD handover, earnings, settlements) | `quicker-partner` |
| **Phase 4** | Build `Quicker Control` standalone Super Admin portal (overview, TanStack Table orders, fleet map, masked customers, COD settlements, audit logs) | `quicker-control` |
| **Phases 5–12** | Scoped realtime integration, security hardening, `quicker-ecosystem` workspace, cross-app verification & delivery reports | `quicker-ecosystem` + `docs/` |
