# Quicker Control — Verified Shared Backend API Contract

**Base URL (Production):** `https://yogeshwari-dairy-shop-inventory-system.onrender.com/api/v1`  
**Local Dev Default:** `http://localhost:5000/api/v1`  
**Health Check:** `GET /health` or `GET /api/health`  
**Auth Header:** `Authorization: Bearer <supabase_jwt>`  
**Success Envelope:** `{ "success": true, "message": "...", "data": ... }`  
**Error Envelope:** `{ "success": false, "error": { "code": "...", "message": "...", "details"?: ... } }`

---

## 1. System & Authentication Endpoints (`/api/v1/auth` & `/health`)

| Method & Path | Auth / Role | Request Schema | Response Data (`data`) | Status |
| :--- | :--- | :--- | :--- | :--- |
| `GET /health` | Public | — | `{ status: 'healthy', platform: 'Quicker', service: 'quicker-backend', active_store: { id: 'YOGESHWARI_MAIN', name: 'Yogeshwari Dairy Products' }, environment, uptime }` | Verified |
| `POST /auth/login` | Public | `{ email, password }` | `{ user: { id, email, fullName, role }, token }` (Enforce `user.role === 'super_admin'` in Control UI!) | Verified |
| `POST /auth/register` | `super_admin`, `owner`, `admin`, `store_admin` | `{ email, password, fullName, role }` (`role` cannot be `'super_admin'`) | `{ user, token }` | Verified |
| `POST /auth/forgot-password` | Public | `{ email }` | `{ message }` (Supabase Auth recovery email) | Verified |
| `GET /auth/me` | Authenticated | — | Current authenticated `{ id, email, role, fullName }` | Verified |
| `POST /auth/logout` | Authenticated | — | `{ success: true }` | Verified |

---

## 2. Exclusive Super Admin Endpoints (`/api/v1/super-admin/*`)
*Guarded by `authMiddleware` + `requireRole('super_admin')` (`superAdminRoutes.ts`). All other roles receive `403 FORBIDDEN`.*

| # | Method & Path | Query / Body Schema | Sanitized Response `data` Shape | DB Dependency |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `GET /super-admin/stores` | — | `Store[]` (`id?, code, name, city, pincode, is_open, delivery_eta, is_active, service_radius_km, delivery_fee, free_delivery_above`) | Phase 85 (`stores`; falls back to `YOGESHWARI_MAIN` config) |
| 2 | `PATCH /super-admin/stores/:id/status` | `{ is_open?, is_active?, delivery_eta?, service_radius_km?, delivery_fee?, free_delivery_above? }` | Updated `Store` row (`404 STORE_NOT_FOUND` pre-Phase-85) | Phase 85 (`stores`, writes `audit_logs`) |
| 3 | `GET /super-admin/stores/:id/performance` | — | `{ store_id, total_orders, delivered_orders, active_orders, total_revenue }` *(Single-store sample max 500 rows)* | Phase 78 + Phase 85 |
| 4 | `GET /super-admin/orders/live` | `?status=ALL\|PLACED\|...` | `Array<{ id, order_no, customer_name, order_status, payment_method, total_amount, delivery_partner_name, created_at }>` (max 100) | Phase 78 |
| 5 | `GET /super-admin/analytics/revenue` | — | `{ pos_revenue, ecommerce_revenue, combined_sample_revenue }` *(top 500 `COMPLETED` sales + 500 `DELIVERED` online orders)* | Existing (`sales`) + Phase 78 |
| 6 | `GET /super-admin/analytics/inventory` | — | `{ total_products, low_stock_products, out_of_stock_products, estimated_stock_value }` | Existing (`v_product_stock`) |
| 7 | `GET /super-admin/riders` | — | `Rider[]` (`id, profile_id, store_id, full_name, phone, vehicle_no, vehicle_type, duty_status, is_verified, is_active, current_lat, current_lng, last_location_at`) | Phase 85 (`riders`) |
| 8 | `PATCH /super-admin/riders/:id/status` | `{ is_active?, is_verified?, duty_status?: 'ONLINE'\|'BUSY'\|'OFFLINE' }` | Updated `Rider` row | Phase 85 (`riders`) |
| 9 | `POST /super-admin/riders/:id/settle-cod` | `{ order_ids: uuid[] (min 1), settled_amount: number (>=0), notes?: string }` (`201 Created`) | Inserted `rider_cod_settlements` row (`settlement_status: 'SETTLED'`) | Phase 85 (`riders`, `rider_cod_settlements`) |
| 10 | `GET /super-admin/customers` | — | `Array<{ customer_name, customer_phone, order_count, total_spend }>` (derived from last 200 orders) | Phase 78 (`ecommerce_orders`) |
| 11 | `GET /super-admin/settings/global` | — | `{ store_status: { is_open, message, reopen_time, delivery_time, updated_at } }` | `store_settings` / `profiles` |
| 12 | `PATCH /super-admin/settings/global` | `{ is_open?, delivery_time?, message?, reopen_time?, free_delivery_threshold?, default_delivery_fee? }` | Updated `store_status` object | `profiles` / `stores` |
| 13 | `GET /super-admin/audit-logs` | `?limit=100` (clamped `1..200`) | `AuditLog[]` (`id, store_id, actor_id, actor_role, action, entity_type, entity_id, old_data, new_data, created_at`) | Phase 85 (`audit_logs`) |

### Example Request & Response (`POST /super-admin/riders/:id/settle-cod`)
```json
// Request
{
  "order_ids": ["3c71b184-26e8-4cf5-9e0a-7c9487791b01"],
  "settled_amount": 340,
  "notes": "Morning shift COD cash deposited at counter"
}

// Response (HTTP 201)
{
  "success": true,
  "message": "Rider COD cash settlement recorded",
  "data": {
    "id": "9a01f2d0-8c34-4a51-b9ef-3a01f9c2d111",
    "rider_id": "00000000-0000-0000-0000-000000000301",
    "total_cash_collected": 340,
    "settled_amount": 340,
    "settlement_status": "SETTLED",
    "settled_at": "2026-12-16T01:40:00.000Z"
  }
}
```

---

## 3. Store, Catalogue & Operations Endpoints Usable by `super_admin`

| Domain | Endpoints | Params / Validation | Notes |
| :--- | :--- | :--- | :--- |
| **Admin Orders** (`/ecommerce/admin`) | `GET /orders?status=`, `GET /orders/:id/picking-list`, `PATCH /orders/:id/status`, `POST /orders/:id/assign-rider`, `GET /riders`, `PUT /delivery-zones`, `PATCH /store-status`, plus `GET /ecommerce/orders/:id` & `GET /ecommerce/delivery-zones` | `status` in 12 lifecycle states; `assign-rider` validates rider availability | `updateOrderStatus('CANCELLED')` does NOT yet restore FEFO allocations (see Gap Analysis) |
| **Products** (`/products`) | `GET /?search=&category_id=&brand_id=&low_stock=&is_active=&page=&limit=`, `GET /:id`, `POST /`, `PUT /:id`, `DELETE /:id` | `productQuerySchema`: server-paginated `{ items, total, page, limit, totalPages }` | Backed by `v_product_stock` |
| **Stock & FEFO** (`/stock`) | `GET /overview`, `GET /expiry?productId=` | Read-only stock summary (`totalProducts, activeProducts, lowStockCount, outOfStockCount, totalStockQuantity, totalStockValue`) + FEFO batch list | Backed by `v_product_stock` & `v_batch_expiry_status` |
| **Taxonomy & Suppliers** | `GET/POST/PUT/DELETE /categories*`, `/brands*`, `/units*`, `/suppliers*` | Standard Zod validation (`name`, optional `image_url` on categories/brands) | Verified routes |
