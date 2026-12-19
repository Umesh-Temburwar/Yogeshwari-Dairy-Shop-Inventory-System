# Quicker Control — Authoritative Database Context

**Engine:** Single Supabase PostgreSQL project (`pfamoxreojbejufwhgiu.supabase.co`).  
**Warning:** Never connect `Quicker Control` using a `service_role` credential. All client calls route through Express (`/api/v1/*`) or authenticated public-anon scoped Supabase Realtime channels.

---

## 1. Core Database Tables & Relationships

### Store & Delivery Foundation (Phase 85: `85_phase85_quick_commerce_ecosystem.sql`)
- **`public.stores`**: `id UUID PK`, `code VARCHAR(50) UNIQUE` (`'YOGESHWARI_MAIN'`), `name VARCHAR(200)` (`'Yogeshwari Dairy Products'`), `phone`, `email`, `address`, `city` (`'Ambajogai'`), `state`, `pincode` (`'431517'`), `latitude`, `longitude`, `is_open BOOLEAN`, `delivery_eta VARCHAR(80)`, `service_radius_km NUMERIC(6,2)`, `min_order_amount`, `delivery_fee`, `free_delivery_above`, `is_active`.
  - **RLS:** `stores_public_select` (read `is_active = TRUE`), `stores_operator_all` (`is_store_operator()`).
- **`public.delivery_zones`**: `id UUID PK`, `store_id FK -> stores(id)`, `pincode`, `zone_name`, `delivery_fee`, `min_order_amount`, `estimated_mins`, `is_serviceable`, `UNIQUE(store_id, pincode)`.
  - **Realtime:** Enabled in Phase 85.

### Identity & Roles (`profiles`)
- **`public.profiles`**: `id UUID PK`, `auth_user_id UUID`, `store_id FK -> stores(id)`, `email`, `full_name`, `phone`, `role TEXT`, `is_active BOOLEAN`, `default_redirect_view`, `ecommerce_delivery_time`.
- **`profiles_role_check` Values:** `'Owner'`, `'Admin'`, `'Manager'`, `'Cashier'`, `'super_admin'`, `'store_admin'`, `'store_manager'`, `'inventory_staff'`, `'packer'`, `'owner'`, `'admin'`, `'manager'`, `'cashier'`, `'delivery_boy'`, `'customer'`.

### Catalogue & Authoritative FEFO Inventory
- **`public.products`**: `id UUID PK`, `name`, `sku`, `barcode`, `category`, `category_id FK`, `brand`, `brand_id`, `unit`, `purchase_price`, `selling_price`, `min_stock`, `max_stock`, `stock_quantity`, `is_ecommerce_active`, `ecommerce_mrp`, `max_order_quantity`, `pack_size`, `shelf_location`, `bin_code`, `image_url`, `is_active`.
- **`public.categories`**: `id UUID PK`, `name UNIQUE`, `image_url`, `is_active`, Realtime enabled (`81_phase81`).
- **`public.brands`** & **`public.units`** & **`public.suppliers`** & **`public.product_barcodes`**.
- **`public.promotional_banners`** (`83_phase83`): `id UUID PK`, `title`, `subtitle`, `image_url`, `link_type` (`'CATEGORY'|'BRAND'|'PRODUCT'|'EXTERNAL'|'NONE'`), `link_target`, `display_order`, `is_active`, Realtime enabled. *(No coupon tables exist yet.)*
- **`public.batches`**: `id UUID PK`, `product_id FK`, `batch_no`, `mfg_date`, `expiry_date`, `qty_received`, `qty_remaining`. FEFO orders deduct earliest `expiry_date >= CURRENT_DATE`.
- **`public.stock_reservations`** (`78_phase78`): `id`, `cart_session_id`, `user_id`, `product_id`, `quantity`, `status IN ('ACTIVE','COMMITTED','RELEASED','EXPIRED')`, `expires_at`.
- **Views:** `public.v_product_stock` (inventory metrics), `public.v_batch_expiry_status` (expiry dashboard), `public.v_ecommerce_products` (unexpired batches minus active reservations).

### E-Commerce Orders, Riders, Telemetry & Settlements
- **`public.ecommerce_orders`**: `id UUID PK`, `order_no UNIQUE`, `customer_id FK -> auth.users`, `customer_name`, `customer_phone`, `customer_email`, `delivery_address JSONB`, `store_id FK -> stores(id)`, `assigned_rider_id FK -> profiles(id)`, `rider_id FK -> riders(id)`, `packer_id FK -> profiles(id)`, `order_status`, `payment_method` (`COD`, `ONLINE_UPI`, `RAZORPAY`, `WALLET`), `payment_status` (`PENDING`, `PAID`, `FAILED`, `REFUNDED`), `subtotal`, `delivery_fee`, `discount_amount`, `total_amount`, `idempotency_key UNIQUE`, `delivery_otp_hash`, `delivery_otp_encrypted`, `delivery_otp_expires_at`, `otp_attempt_count`, `cod_collected_amount`, `cod_collected_at`, timestamps (`confirmed_at`, `picking_started_at`, `packed_at`, `ready_for_pickup_at`, `rider_accepted_at`, `dispatched_at`, `delivered_at`, `cancelled_at`).
  - **Constraint (`chk_ecommerce_orders_status_v2`):** `'PLACED'`, `'CONFIRMED'`, `'PREPARING'`, `'PICKING'`, `'PACKING'`, `'READY_FOR_PICKUP'`, `'RIDER_ASSIGNED'`, `'OUT_FOR_DELIVERY'`, `'DELIVERED'`, `'FAILED_DELIVERY'`, `'CANCELLED'`, `'REJECTED'`.
  - **RLS (`85_phase85`):** `TO authenticated` ONLY (`customer_id = auth.uid() OR is_assigned_rider(...) OR is_store_operator()`); anonymous `SELECT` is dropped!
  - **Realtime:** Enabled (`REPLICA IDENTITY FULL`).
- **`public.ecommerce_order_items`** & **`public.ecommerce_order_item_allocations`** & **`public.ecommerce_order_status_history`**.
- **`public.customer_addresses`**: `user_id`, `recipient_name`, `phone`, `address_line1`, `city`, `pincode`, `latitude`, `longitude`, `delivery_instructions`.
- **`public.riders`**: `id UUID PK`, `profile_id UNIQUE FK`, `auth_user_id UNIQUE`, `store_id FK -> stores(id)`, `full_name`, `phone`, `vehicle_no`, `vehicle_type`, `duty_status IN ('ONLINE','BUSY','OFFLINE')`, `is_verified`, `is_active`, `current_lat`, `current_lng`, `last_location_at`. Seeded with 2 initial riders (`Sunil Rao`, `Ganesh Pawar`). Realtime enabled.
- **`public.rider_location_logs`**: `id`, `rider_id FK`, `order_id FK`, `latitude`, `longitude`, `speed`, `recorded_at`. Realtime enabled.
- **`public.rider_cod_settlements`**: `id`, `rider_id FK`, `store_id FK`, `order_ids UUID[]`, `total_cash_collected`, `settled_amount`, `settled_by FK`, `settlement_status IN ('PENDING','SETTLED','DISPUTED')`, `notes`, `settled_at`.
- **`public.app_notifications`** & **`public.audit_logs`**: Realtime enabled on `app_notifications`; `audit_logs` restricted to `is_store_operator()` SELECT only.

---

## 2. Authoritative PostgreSQL RPC Functions
- `fn_complete_sale_atomic` (Counter POS FEFO deduction)
- `fn_create_ecommerce_order_atomic` (Concurrency `FOR UPDATE` locks + FEFO batch deduction + allocation audit)
- `fn_cancel_ecommerce_order_atomic` (Owner/staff check + idempotent exact batch restoration)
- `fn_transition_ecommerce_order_status` (Row-lock state machine validation + audit log insertion)
- `fn_expire_stale_stock_reservations` (Expires active 5-min cart locks)
- Security Helpers: `is_store_operator()`, `is_dairy_staff()`, `is_assigned_rider(UUID, UUID)` (`SET search_path = public, pg_temp`)

**Migration Status:** `supabase/85_phase85_quick_commerce_ecosystem.sql` is statically verified against Phases 68/78/79/81–83, but **NOT yet executed against live PostgreSQL** (pending staging verification + approval).
