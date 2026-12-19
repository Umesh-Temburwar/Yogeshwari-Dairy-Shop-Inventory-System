# Copy-Paste Backend Extension Prompt (For Inventory / Backend Workspace ONLY)

Run this prompt inside `D:\Projects\Yogeshwari Dairy Shop Inventory System` (`feat/quick-commerce-store-partner` or a dedicated backend feature branch) to add the missing Super Admin APIs identified in `QUICKER_CONTROL_BACKEND_GAP_ANALYSIS.md` without creating any duplicate backend or breaking Quicker Store/Customer/Partner.

---

```markdown
Act as a Senior Node.js, TypeScript, Express, and PostgreSQL/Supabase Backend Engineer.

Extend the existing `server/` Express backend (`quicker-backend`) in `D:\Projects\Yogeshwari Dairy Shop Inventory System` to close the identified Super Admin API gaps for `Quicker Control`, preserving 100% backward compatibility with existing tests (`63/63` Vitest) and live endpoints.

## Required Extensions

1. **Safe Admin Order Cancellation & Stock Restoration (`CRITICAL`):**
   - Add `POST /api/v1/super-admin/orders/:id/cancel` (and handle `'CANCELLED'` safely inside `ecommerceService.updateOrderStatus`) so authorized staff/super-admin cancellations invoke `fn_cancel_ecommerce_order_atomic`, restoring allocated FEFO batches cleanly and logging an `audit_logs` record.

2. **Server-Side Paginated & Store-Scoped Super Admin Queries:**
   - Upgrade `GET /api/v1/super-admin/orders/live` to accept `?page=1&limit=25&status=&search=&store_id=&from=&to=` returning `{ items, total, page, limit, totalPages }`.
   - Fix `superAdminService.getStorePerformance(storeId)` to filter `ecommerce_orders` by `.eq('store_id', storeId)` cleanly.
   - Add `POST /api/v1/super-admin/stores` (Zod validated, unique `code`) to support future multi-store creation cleanly.

3. **Date-Range Finance, Payment Split, Expenses & Analytics APIs:**
   - Extend `GET /api/v1/super-admin/analytics/revenue` (accept optional `from`, `to`, `store_id`) to return:
     - `today_revenue`, `pos_revenue`, `ecommerce_revenue`, `total_revenue`
     - `payment_breakdown` (`cash`, `online_upi`, `cod`, `udhar`)
     - `delivery_fee_total`, `refund_total`, `expenses_total`, `gross_profit`
     - `daily_series` array for trend charts.
   - Add `GET /api/v1/super-admin/analytics/performance` returning top categories/products and rider delivery metrics.

4. **Customer Governance, Staff Directory & Rider Onboarding:**
   - Upgrade `GET /api/v1/super-admin/customers` with `?page=&limit=&search=`, returning `id`, `customer_name`, masked/full authorized phone, `order_count`, `total_spend`, `is_active`.
   - Add `GET /api/v1/super-admin/customers/:id` (with customer order history) and `PATCH /api/v1/super-admin/customers/:id/status` (`{ is_active }`, audited).
   - Add `GET /api/v1/super-admin/staff`, `PATCH /api/v1/super-admin/staff/:id/role`, and `PATCH /api/v1/super-admin/staff/:id/status` (forbid assigning or mutating `super_admin` via API).
   - Add `POST /api/v1/super-admin/riders` (Zod validated) to onboard/link rider profiles cleanly.

5. **COD Settlements History, Reconciliation & Notifications:**
   - Add `GET /api/v1/super-admin/settlements` (filterable by `rider_id`, `settlement_status`), `GET /api/v1/super-admin/riders/:id/cod-summary`, and idempotent settlement guards in `POST /super-admin/riders/:id/settle-cod` (check orders are `DELIVERED` + `COD` + not already settled).
   - Add `GET /api/v1/super-admin/notifications` & `PATCH /api/v1/super-admin/notifications/:id/read`.

6. **Promotional Banners & Additive Coupons Migration (`Phase 86` SQL):**
   - Expose `GET/POST/PUT/DELETE /api/v1/super-admin/banners` over existing `public.promotional_banners`.
   - Create an additive, reversible `supabase/86_phase86_coupons_and_campaigns.sql` (`coupons`, `coupon_redemptions`, RLS) + `/api/v1/super-admin/coupons` CRUD + `/api/v1/ecommerce/cart/apply-coupon` validation.

7. **Inventory Movements & DB Health Check:**
   - Add `GET /api/v1/stock/movements` (`public.stock_movements`, paginated).
   - Enhance `/health` with safe non-credentialed DB connectivity status (`connected: boolean`, `latencyMs`).

## Verification Requirements
- Keep all `/api/v1/super-admin/*` routes protected by `authMiddleware` + `requireRole('super_admin')`.
- Add Vitest + Supertest integration tests for every new route & authorization guard.
- Update `docs/openapi.json`, `docs/SHARED_API_CONTRACT.md`, and `docs/quicker-control-handoff/`.
- Run `npx --prefix server tsc --noEmit`, `npm --prefix server run test`, and `npm --prefix server run build` — verify zero failures.
```
