# Quicker (`quicker-customer`) — Customer Shopping App Integration Handoff

**Ecosystem:** Quicker (*Faster Shopping. Smarter Living.*) • **Active Store:** Yogeshwari Dairy Products (`YOGESHWARI_MAIN`)
**Target Repository:** `quicker-customer` -> connects to `quicker-backend` (`/api/v1/ecommerce`)

## Prerequisites Before Customer Integration

1. Apply [85_phase85_quick_commerce_ecosystem.sql](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/supabase/85_phase85_quick_commerce_ecosystem.sql) to Supabase so `delivery_zones`, `stores`, and the 12-state order lifecycle are active.
2. Deploy updated `server/` to Render with `CUSTOMER_APP_URL` and `DELIVERY_OTP_SECRET` configured.
3. Ensure Customers authenticate via `/api/v1/ecommerce/auth/login` or Supabase Auth (required once Phase 85 removes anonymous `SELECT` on `ecommerce_orders`).

## Implemented Endpoints for Customer App (`/api/v1/ecommerce`)

- **Public Catalog & Config (No Auth Required):**
  - `GET /products?search=&category_id=&brand_id=&in_stock_only=&sort=&page=&limit=` — reads sanitized `v_ecommerce_products` (unexpired FEFO batches minus active 5-min reservations).
  - `GET /products/:id` — public product availability & pricing.
  - `GET /categories` — categories with custom `image_url`.
  - `GET /store-status` — `{ is_open, message, reopen_time, delivery_time, updated_at }`.
  - `GET /delivery-zones` — serviceable pincodes (`431517`), delivery fee, min order, ETA.
  - `POST /cart/validate` — authoritative pricing & Rs 30 / free >= Rs 300 fee calculation.
- **Authenticated Customer Flows (`Authorization: Bearer <token>`, Role: `customer`):**
  - `POST /auth/register`, `POST /auth/login`, `GET /auth/me`
  - `GET /addresses`, `POST /addresses`, `PUT /addresses/:id`, `DELETE /addresses/:id`
  - `POST /orders` (idempotent via `idempotency_key` UUID; atomic FEFO deduction via `fn_create_ecommerce_order_atomic`)
  - `GET /orders`, `GET /orders/:id` (strictly owner-scoped `403` on cross-customer read; never returns `delivery_otp_hash`)
  - `POST /orders/:id/cancel` (idempotent cancellation + batch stock restoration via `fn_cancel_ecommerce_order_atomic`)

## Order Status Display Mapping for Customer Timeline

Map granular dark-store statuses smoothly alongside legacy `PREPARING`:
- `PLACED` -> Order Placed
- `CONFIRMED` -> Accepted by Store
- `PICKING` / `PACKING` / `PREPARING` -> Being Packed Fresh
- `READY_FOR_PICKUP` / `RIDER_ASSIGNED` -> Rider Assigned & Ready
- `OUT_FOR_DELIVERY` -> On the Way (subscribe to `rider_location_logs` via Supabase Realtime for `order_id`)
- `DELIVERED` -> Delivered
- `FAILED_DELIVERY` -> Delivery Attempt Failed (Store reassigning)
- `CANCELLED` / `REJECTED` -> Cancelled / Rejected

## Secure Customer Delivery OTP Handling

- When a rider is assigned (`RIDER_ASSIGNED` / `OUT_FOR_DELIVERY`), `quicker-backend` stores both a keyed HMAC-SHA256 `delivery_otp_hash` (for rate-limited verification) and an AES-256-GCM `delivery_otp_encrypted` payload bound to `orderId`.
- `GET /api/v1/ecommerce/orders/:id` automatically decrypts and returns `delivery_otp` (e.g. `"4829"`) **only** to the verified customer owner (`customer_id === req.user.id`) while the order is `RIDER_ASSIGNED` or `OUT_FOR_DELIVERY`.
- `delivery_otp_hash` and `delivery_otp_encrypted` are **never** returned by any endpoint, and `delivery_boy` / other users **never** see `delivery_otp`.

## Future / Pending Customer App Enhancements

- Customer SMS/WhatsApp OTP notification dispatch (today `GET /orders/:id` delivers the OTP securely in the customer tracking API response).
- Online UPI Payment Gateway Webhook verification (currently supports `COD` and `UPI`/`ONLINE` payment reference capture).
