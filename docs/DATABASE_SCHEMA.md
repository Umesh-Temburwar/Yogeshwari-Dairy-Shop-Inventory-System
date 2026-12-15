# Quicker — Database Schema Overview (Single Authoritative Supabase DB)

## Core Retained Tables (Pre-Phase 85)
- `products`, `product_barcodes`, `batches`, `stock_movements`, `sales`, `sale_items`, `purchases`, `expenses`, `customers`, `udhar_ledger`
- `categories`, `brands`, `units`, `promotional_banners`, `profiles`
- `customer_addresses`, `ecommerce_orders`, `ecommerce_order_items`, `ecommerce_order_item_allocations`, `ecommerce_order_status_history`, `stock_reservations`
- `v_ecommerce_products` (unexpired batches minus active 5-min reservations)

## Phase 85 Quick-Commerce Extensions (`supabase/85_phase85_quick_commerce_ecosystem.sql`)
- `stores` (seeded single store `YOGESHWARI_MAIN` — *Yogeshwari Dairy Products*, Ambajogai `431517`)
- `delivery_zones` (seeded `431517` zone with ₹30 delivery fee, ₹0 min order, `15-25 mins` ETA)
- `riders` (linked to `profiles`, `duty_status` `'ONLINE'|'BUSY'|'OFFLINE'`, `current_lat`/`lng`, active/verified toggles)
- `rider_location_logs` (active-delivery GPS telemetry trail)
- `rider_cod_settlements` (idempotent COD cash handover settlements)
- `app_notifications`, `audit_logs`
- `ecommerce_orders` additive columns: `store_id`, `rider_id`, `packer_id`, `picking_started_at`, `packed_at`, `ready_for_pickup_at`, `rider_accepted_at`, `delivery_otp_hash`, `delivery_otp_encrypted`, `delivery_otp_expires_at`, `otp_attempt_count`, `failed_reason`, `cod_collected_amount`, `cod_collected_at`
- Constraints: `chk_ecommerce_orders_status_v2` (12 states incl. legacy `PREPARING`), `profiles_role_check` (legacy `Owner`/`Admin` + granular roles)
