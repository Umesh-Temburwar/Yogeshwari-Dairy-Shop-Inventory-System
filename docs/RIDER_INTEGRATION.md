# Quicker Partner (`quicker-partner`) — Delivery Rider Integration Specification (`/api/v1/rider`)

**Ecosystem:** Quicker • **Target Repository:** `quicker-partner` -> connects to `quicker-backend`
**Active Store:** Yogeshwari Dairy Products (`YOGESHWARI_MAIN`)

All endpoints require `Authorization: Bearer <supabase_jwt>` with role `delivery_boy`. Every order operation validates `order.assigned_rider_id` (or linked `riders.id` / phone) on the server and rejects unassigned access with `403 FORBIDDEN`.

## Endpoints

| Method & Path | Purpose | Validation / Security |
| :--- | :--- | :--- |
| `GET /api/v1/rider/profile` | Fetch rider profile & verification state | Reads `public.riders` by `auth.uid()` |
| `PATCH /api/v1/rider/duty-status` | Toggle `ONLINE` / `BUSY` / `OFFLINE` | Zod validated `duty_status` |
| `GET /api/v1/rider/orders` | List orders assigned to the authenticated rider | Filters by `assigned_rider_id`, strips `delivery_otp_hash` |
| `POST /api/v1/rider/orders/:id/accept` | Record rider acceptance timestamp (`rider_accepted_at`) | Ownership verified |
| `POST /api/v1/rider/orders/:id/reject` | Release order back to `READY_FOR_PICKUP` with reason | Requires `reason` (min 3 chars) |
| `POST /api/v1/rider/orders/:id/pickup` | Transition `RIDER_ASSIGNED` / `READY_FOR_PICKUP` -> `OUT_FOR_DELIVERY` | Enforces state machine & logs status history |
| `POST /api/v1/rider/orders/:id/location` | Record live GPS coordinates (`latitude`, `longitude`, `speed`) | Inserts `rider_location_logs` + updates `riders.current_lat/lng` |
| `POST /api/v1/rider/orders/:id/complete-delivery` | Verify 4-6 digit customer OTP, capture COD amount, mark `DELIVERED` | Rate-limited (15 req / 5 min) + `MAX_DELIVERY_OTP_ATTEMPTS = 5` + timing-safe HMAC-SHA256 |
| `POST /api/v1/rider/orders/:id/fail-delivery` | Transition `OUT_FOR_DELIVERY` -> `FAILED_DELIVERY` | Requires `reason` (min 5 chars) |
| `GET /api/v1/rider/earnings` | Delivery drop count, base payout estimate, COD collected vs settled | Computed server-side |
| `GET /api/v1/rider/cod-balance` | Alias returning COD balance pending store settlement | Computed server-side |
