# Quicker Control (`quicker-control`) — Super Admin Platform API Foundation (`/api/v1/super-admin`)

**Ecosystem:** Quicker • **Target Repository:** `quicker-control` -> connects to `quicker-backend`
**Active Store:** Yogeshwari Dairy Products (`YOGESHWARI_MAIN` — single active store)

Strictly guarded by `authMiddleware` + `requireRole('super_admin')`. Store owners, managers, cashiers, riders, and customers receive `403 FORBIDDEN`.

> Note: No Super Admin UI is built inside this Store Partner repository; these endpoints provide the secure backend contract for the separate Super Admin Portal.

## Endpoints

| Method & Path | Purpose |
| :--- | :--- |
| `GET /api/v1/super-admin/stores` | List registered Yogeshwari store/branch records |
| `PATCH /api/v1/super-admin/stores/:id/status` | Override `is_open`, `is_active`, `delivery_eta`, radius, delivery fees |
| `GET /api/v1/super-admin/stores/:id/performance` | Order counts, active queue, and delivered revenue |
| `GET /api/v1/super-admin/orders/live` | Live queue across all statuses (supports `?status=...`) |
| `GET /api/v1/super-admin/analytics/revenue` | Combined POS (`sales`) + E-Commerce (`ecommerce_orders`) revenue |
| `GET /api/v1/super-admin/analytics/inventory` | Aggregate product counts, low/out-of-stock metrics, and stock valuation |
| `GET /api/v1/super-admin/riders` | Full rider roster and duty status |
| `PATCH /api/v1/super-admin/riders/:id/status` | Activate/suspend/verify riders or update duty status |
| `POST /api/v1/super-admin/riders/:id/settle-cod` | Record settled cash in `public.rider_cod_settlements` |
| `GET /api/v1/super-admin/customers` | Customer order count & spend summary |
| `GET /api/v1/super-admin/settings/global` | Fetch store-wide operational settings |
| `PATCH /api/v1/super-admin/settings/global` | Update store open/closed, message, delivery ETA |
| `GET /api/v1/super-admin/audit-logs` | Paginated mutation trail from `public.audit_logs` |
