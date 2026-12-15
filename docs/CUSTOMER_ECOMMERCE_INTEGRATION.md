# Quicker (`quicker-customer`) — Customer Shopping App Integration Handoff

**Ecosystem:** Quicker (*Faster Shopping. Smarter Living.*) • **Active Store:** Yogeshwari Dairy Products (`YOGESHWARI_MAIN`, Ambajogai `431517`)  
**Target Repository:** `quicker-customer` -> connects to `quicker-backend`  
**Production Backend Base URL:** `https://yogeshwari-dairy-shop-inventory-system.onrender.com/api/v1`  
**Store Partner App URL:** `https://yogeshwari-dairy-shop.vercel.app`  
**OpenAPI Specification:** [openapi.json](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/docs/openapi.json)

---

## 1. Prerequisites Before Live Cutover

1. Apply [85_phase85_quick_commerce_ecosystem.sql](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/supabase/85_phase85_quick_commerce_ecosystem.sql) to Supabase so `stores`, `delivery_zones`, `delivery_otp_encrypted`, and the 12-state order lifecycle (`chk_ecommerce_orders_status_v2`) are active.
2. Configure and deploy updated `server/` to Render with `DELIVERY_OTP_SECRET`, `ALLOW_DEV_AUTH=false`, and `CUSTOMER_APP_URL` (set only after `quicker-customer` has its real URL).
3. Ensure Customers sign in via `/api/v1/ecommerce/auth/login` or Supabase Auth (required once Phase 85 removes anonymous `SELECT` on `ecommerce_orders`).

---

## 2. Authentication Flow

- **Registration:** `POST /api/v1/ecommerce/auth/register` creates a customer identity (`role = 'customer'`).
- **Login:** `POST /api/v1/ecommerce/auth/login` (or Supabase Auth `signInWithPassword`) yields a JWT access token.
- **Session Header:** Pass `Authorization: Bearer <jwt>` on all `/addresses*` and `/orders*` calls.
- **Profile Verification:** `GET /api/v1/ecommerce/auth/me`.
- **Ownership Isolation:** `ecommerce_orders_select` RLS and `/api/v1/ecommerce/orders/:id` enforce `customer_id === req.user.id` (`403 FORBIDDEN` on cross-customer access). Anonymous guests can browse catalog/categories/store status/zones, but must authenticate to read/manage orders.

---

## 3. Implemented Customer Endpoints (`/api/v1/ecommerce`)

### Public Catalog & Store Configuration
- `GET /products?search=&category_id=&brand_id=&in_stock_only=&sort=&page=&limit=` — queries sanitized `v_ecommerce_products` (unexpired FEFO batches minus active 5-min reservations).
- `GET /products/:id` — single product availability, MRP, and selling price.
- `GET /categories` — categories with custom `image_url`.
- `GET /store-status` — `{ is_open, message, reopen_time, delivery_time, updated_at }`.
- `GET /delivery-zones` — serviceable pincodes (`431517`), delivery fee, min order, ETA.
- `POST /cart/validate` — authoritative pricing, active batch availability check, and delivery fee (`₹30` standard, free `>= ₹300`).

### Authenticated Customer Endpoints (`Bearer <token>`)
- `GET /auth/me`
- `GET /addresses`, `GET /addresses/:id`, `POST /addresses`, `PUT /addresses/:id`, `DELETE /addresses/:id`
- `POST /orders` — supply a client-generated UUID `idempotency_key`; executes `fn_create_ecommerce_order_atomic` (row locks `FOR UPDATE` on `products` & earliest-expiring `batches`, rejects expired stock & partial allocations, prevents concurrent oversell).
- `GET /orders` — customer order history (newest first).
- `GET /orders/:id` — owner-scoped order detail + items + status history + `delivery_otp` (during active dispatch only).
- `POST /orders/:id/cancel` — idempotent cancellation calling `fn_cancel_ecommerce_order_atomic` to restore exact allocated batches back to `public.batches` and `public.products.stock_quantity`.

---

## 4. 12-State Order Lifecycle & Display Mapping

| Backend Status | Recommended Customer UI Label | Notes |
| :--- | :--- | :--- |
| `PLACED` | Order Placed | Customer can cancel |
| `CONFIRMED` | Accepted by Store | Store accepted order |
| `PICKING` / `PACKING` / `PREPARING` | Being Packed Fresh | `PREPARING` preserved for backward compatibility |
| `READY_FOR_PICKUP` | Packed & Waiting for Rider | Shelf ready |
| `RIDER_ASSIGNED` | Rider Assigned | `delivery_otp` now available via `GET /orders/:id` |
| `OUT_FOR_DELIVERY` | On the Way | Show `delivery_partner_name`/`phone`, `delivery_otp`, & live map |
| `DELIVERED` | Delivered | Terminal |
| `FAILED_DELIVERY` | Delivery Attempt Failed | Store can reassign rider |
| `CANCELLED` / `REJECTED` | Cancelled / Rejected | Terminal (stock restored) |

---

## 5. Stock Validation & Concurrent Checkout Protection

1. `v_ecommerce_products` exposes `available_stock = MAX(0, unexpired_batches_sum - active_5min_reservations_sum)` — expired batches (`expiry_date < CURRENT_DATE`) are always excluded.
2. Call `POST /api/v1/ecommerce/cart/validate` before rendering payment options.
3. `POST /api/v1/ecommerce/orders` forwards `idempotency_key` to `fn_create_ecommerce_order_atomic`; duplicate taps replay the original `order_no` cleanly without deducting stock twice, while racing customers get `INSUFFICIENT_STOCK` (`400`) if the last unit is gone.

---

## 6. Rider Tracking & Supabase Realtime Subscriptions

Always subscribe with tight row/table filters and **unsubscribe cleanly on unmount**:

| Channel / Table | Filter | Purpose in Customer App |
| :--- | :--- | :--- |
| `public.ecommerce_orders` | `filter: 'id=eq.' + orderId` (or `customer_id=eq.` + uid) | Live order status transitions (`PLACED` -> `DELIVERED`) |
| `public.rider_location_logs` | `filter: 'order_id=eq.' + orderId` | Live GPS map pins only while `OUT_FOR_DELIVERY` (unsubscribe once `DELIVERED` / `CANCELLED` / `FAILED_DELIVERY`) |
| `public.stores` | `filter: 'code=eq.YOGESHWARI_MAIN'` | Store Open/Closed & ETA updates |
| `public.categories`, `public.brands`, `public.promotional_banners` | Global catalog refresh | Real-time category photos, brand shelves & up to 5 top banner posters |

---

## 7. Secure Delivery OTP Flow

1. When Store Partner assigns a rider (`POST /api/v1/ecommerce/admin/orders/:id/assign-rider`), the backend generates a 4-digit OTP and stores:
   - `delivery_otp_hash`: keyed HMAC-SHA256 (`orderId:otp` with `DELIVERY_OTP_SECRET`)
   - `delivery_otp_encrypted`: AES-256-GCM ciphertext authenticated with `orderId` AAD
2. `GET /api/v1/ecommerce/orders/:id` decrypts and returns `delivery_otp` **only** to the authenticated customer owner (`customer_id === req.user.id`, `role !== 'delivery_boy'`) while status is `RIDER_ASSIGNED` or `OUT_FOR_DELIVERY`.
3. `delivery_otp_hash` and `delivery_otp_encrypted` are stripped from every API payload and never exposed to riders or other users.

---

## 8. Customer App Environment Configuration (`.env`)

```env
VITE_API_BASE_URL=https://yogeshwari-dairy-shop-inventory-system.onrender.com/api/v1
VITE_SUPABASE_URL=https://pfamoxreojbejufwhgiu.supabase.co
VITE_SUPABASE_ANON_KEY=<supabase-anon-key>
VITE_ACTIVE_STORE_CODE=YOGESHWARI_MAIN
```

Configure `CUSTOMER_APP_URL` in Render **only** once the Customer Vercel/custom URL is deployed (never commit service-role keys into `quicker-customer`).

## Future Enhancements (Separate Phase)

- Online UPI/Razorpay payment webhook verification (`POST /ecommerce/payments/webhook`).
- Automated SMS/WhatsApp Delivery OTP relay webhook alongside the authenticated `GET /orders/:id` OTP display.
