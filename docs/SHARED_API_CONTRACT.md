# Shared Express Backend API Contract (`/api/v1`)

Machine-readable OpenAPI 3.0.3 specification: [openapi.json](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/docs/openapi.json).

## Standard Response Envelope & Error Codes

- **Success:** `{ "success": true, "message": "...", "data": ... }`
- **Error:** `{ "success": false, "error": { "code": "...", "message": "...", "details": ... } }`
- **Common Error Codes:** `UNAUTHORIZED` (401), `INVALID_TOKEN` (401), `FORBIDDEN` (403), `ACCOUNT_SUSPENDED` (403), `NOT_FOUND` (404), `RIDER_CONFLICT` (409), `INVALID_STATUS_TRANSITION` (400), `INSUFFICIENT_STOCK` (400), `STORE_CLOSED` (400), `INVALID_DELIVERY_OTP` (400), `ORDER_TRACKING_ENDED` (400), `OTP_ATTEMPTS_EXCEEDED` (429), `OTP_RATE_LIMITED` (429), `TOO_MANY_REQUESTS` (429).

## Implemented Endpoints Summary

| Group | Method & Path | Auth / Role | Status |
| :--- | :--- | :--- | :--- |
| **Auth** | `POST /auth/login`, `POST /auth/forgot-password` | Public (`@dairy.local` disabled in prod) | Implemented |
| **Auth** | `POST /auth/register` | `super_admin, owner, admin, store_admin` | Implemented |
| **Auth** | `GET /auth/me`, `POST /auth/logout` | Any authenticated user | Implemented |
| **Inventory** | `GET/POST/PUT/DELETE /products*`, `GET /stock/overview`, `/stock/expiry`, `/categories*`, `/brands*`, `/units*`, `/suppliers*` | Staff roles (per route RBAC) | Implemented |
| **E-Commerce Public** | `GET /ecommerce/products`, `/products/:id`, `/categories`, `/store-status`, `/delivery-zones`, `POST /cart/validate` | Public | Implemented |
| **E-Commerce Customer** | `/ecommerce/auth/*`, `/addresses*`, `GET/POST /orders*`, `POST /orders/:id/cancel` | `customer` (ownership enforced) | Implemented |
| **Store Partner Orders** | `GET /ecommerce/admin/orders`, `GET /picking-list`, `PATCH /packing-progress`, `PATCH /status`, `POST /assign-rider`, `GET /riders`, `PUT /delivery-zones`, `PATCH /store-status` | Store Staff (`delivery_boy` scoped strictly to own deliveries on `GET /orders` & `PATCH /status`) | Implemented |
| **Rider App** | `GET /rider/profile`, `PATCH /duty-status`, `GET /orders`, `POST /orders/:id/{accept,reject,pickup,location,complete-delivery,fail-delivery}`, `GET /{earnings,cod-balance}` | `delivery_boy` (assigned order ownership enforced) | Implemented |
| **Super Admin Portal** | `GET/PATCH /super-admin/stores*`, `GET /orders/live`, `GET /analytics/{revenue,inventory}`, `GET/PATCH /riders*`, `POST /riders/:id/settle-cod`, `GET /customers`, `GET/PATCH /settings/global`, `GET /audit-logs` | `super_admin` exclusively (`403` for all other roles) | Implemented |

## Explicitly Pending / Out-of-Scope (Separate Future Work)

- Online Payment Gateway Webhook (`POST /ecommerce/payments/webhook`) — deferred until Razorpay/UPI merchant credentials are approved.
- Rider Push Token Registration (`POST /rider/device-token`) — to be added during standalone Rider App Phase.
- Dedicated Customer OTP SMS/WhatsApp Relay Webhook — Store/Assignment returns `delivery_otp_preview` cleanly today.
