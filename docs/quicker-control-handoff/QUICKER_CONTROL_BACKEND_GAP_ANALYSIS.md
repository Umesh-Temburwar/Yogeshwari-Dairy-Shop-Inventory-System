# Quicker Control — Backend Gap Analysis

Do **not** invent endpoints or fake metrics in `Quicker Control`. Below are every verified backend/database gap discovered during source inspection of `server/src/` and `supabase/`.

---

## 1. Critical Operational & Security Gaps in Current Backend

1. **Admin Order Cancellation Does Not Restore FEFO Stock (`CRITICAL`):**
   - `POST /api/v1/ecommerce/orders/:id/cancel` calls `fn_cancel_ecommerce_order_atomic` (restores `ecommerce_order_item_allocations` batches cleanly).
   - **However**, `PATCH /api/v1/ecommerce/admin/orders/:id/status` with `status = 'CANCELLED'` calls `fn_transition_ecommerce_order_status` (or updates status directly) and does **NOT** restore batch allocations!
   - **Fix Needed:** Add `POST /api/v1/super-admin/orders/:id/cancel` (or route `'CANCELLED'` inside admin status updates cleanly to `fn_cancel_ecommerce_order_atomic` + refund status recording).
2. **Store Isolation Gaps in Multi-Store Reporting (`HIGH` for future multi-store):**
   - `superAdminService.getStorePerformance(storeId)` queries `ecommerce_orders` (`limit 500`) **without** `.eq('store_id', storeId)`. `getLiveOrdersOverview` also has no `store_id` filter.
   - Safe while `YOGESHWARI_MAIN` is the single store, but must be scoped before onboarding a second business.
3. **Unpaginated Admin Queries (`HIGH`):**
   - `getLiveOrdersOverview()` caps at `100` rows with no `page`/`limit`/`search`/`dateFrom`/`dateTo`/`total`.
   - `listCustomersSummary()` scans top `200` orders only (no full directory, search, `id`, `is_active`, or drilldown).
   - `getRevenueAnalytics()` scans only `500` rows of `sales` & `ecommerce_orders` (`combined_sample_revenue`), lacking date filters and exact SQL SUM aggregation.

---

## 2. Missing Endpoints Needed for Full 20-Module Parity

1. **Settlements Read & Reconciliation APIs:**
   - Missing `GET /api/v1/super-admin/settlements` and per-rider unsettled `cod_collected_amount` list; missing settlement dispute/approval status mutation and idempotency key on `settle-cod`.
2. **Staff & Profile Management APIs (`public.profiles`):**
   - Missing `GET /api/v1/super-admin/staff`, `PATCH /api/v1/super-admin/staff/:id/role` (excluding `super_admin` escalation without privileged check), `PATCH /api/v1/super-admin/staff/:id/status`.
3. **Customer Governance APIs:**
   - Missing `GET /api/v1/super-admin/customers/:id`, `PATCH /api/v1/super-admin/customers/:id/status` (suspend/reactivate), paginated search.
4. **Rider Onboarding Endpoint:**
   - Missing `POST /api/v1/super-admin/riders` to link an existing `delivery_boy` profile to a store & vehicle cleanly.
5. **Promotional Banners & Coupons APIs:**
   - Missing Express REST endpoints for `public.promotional_banners` (`83_phase83`) and missing DB migration + APIs for coupon codes/discount campaigns.
6. **Inventory Movements & Rich Financial Breakdown:**
   - Missing `GET /api/v1/stock/movements` (`stock_movements` history + discrepancy flags) and date-filtered revenue/payment-split/expenses/profit/refund/category/rider analytics endpoints.
7. **Notifications & Filtered Audit Logs:**
   - Missing `GET /api/v1/super-admin/notifications` & `PATCH /notifications/:id/read`; audit log filtering by `action`, `actor_id`, `entity_type`, and date bounds.
8. **Pending Phase 85 SQL Migration:**
   - All `stores`, `delivery_zones`, `riders`, `rider_location_logs`, `rider_cod_settlements`, `app_notifications`, `audit_logs` endpoints depend on executing `supabase/85_phase85_quick_commerce_ecosystem.sql`.
