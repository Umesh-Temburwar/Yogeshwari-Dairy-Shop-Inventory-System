# Phase 1.2 & 1.3 — Quicker Store Rebranding, Database Verification & Deployment Readiness

**Ecosystem Brand:** **Quicker** (*Faster Shopping. Smarter Living.*)  
**Applications:** `Quicker` (`quicker-customer`) • `Quicker Store` (`quickerstore`, `quicker-store`) • `Quicker Partner` (`quicker-partner`) • `Quicker Control` (`quicker-control`) • `Quicker Backend` (`quicker-backend`)  
**Registered Active Store:** `Yogeshwari Dairy Products` (**Store Code:** `YOGESHWARI_MAIN`, single active store, `Ambajogai - 431517`)  
**Git Branch:** `feat/quick-commerce-store-partner` *(do NOT merge to `main`, push, or run production SQL without explicit approval)*

---

## 1. Verified Branding & Active Business Separation

1. **Original SVG Logo & Favicon Verified:**
   - [quicker-store-icon.svg](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/public/quicker-store-icon.svg) — emerald/white geometric shopping-bag + speed-bolt vector mark (`viewBox="0 0 64 64"`), wired as primary `<link rel="icon">` and `apple-touch-icon` in [index.html](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/index.html) and [manifest.json](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/public/manifest.json).
   - [QuickerStoreLogo.tsx](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/src/components/Common/QuickerStoreLogo.tsx) — inline SVG + dynamic `PLATFORM_BRANDING.appName` / `PLATFORM_BRANDING.appSubtitle` (`Store Partner Platform`) wordmark used across [Navbar.tsx](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/src/components/Navbar.tsx), [Sidebar.tsx](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/src/components/Sidebar.tsx), [LoginPage.tsx](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/src/components/Auth/LoginPage.tsx), [SplashScreen.tsx](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/src/components/Common/SplashScreen.tsx), and [SettingsPage.tsx](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/src/components/Settings/SettingsPage.tsx).
2. **Dynamic Business Branding Verified:**
   - [storeProfileService.ts](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/src/services/storeProfileService.ts) (`useActiveStoreProfile` / `fetchActiveStoreProfile`) dynamically fetches active store metadata (`name, phone, email, address, city, state, pincode, delivery_eta, is_open`) from `public.stores` (`code = 'YOGESHWARI_MAIN'`), caches in `localStorage`, and gracefully falls back to `DEFAULT_ACTIVE_STORE_PROFILE` offline or prior to running Phase 85 SQL.
3. **Preserved Store Records & Identities Verified:**
   - **Registered Store Name:** `Yogeshwari Dairy Products` preserved on A4 PDF reports/invoices ([exportUtils.ts](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/src/lib/exportUtils.ts), `ProfitReport.tsx`, `DamageTracker.tsx`), POS cash receipts & WhatsApp slips (`EcommerceOrdersView.tsx`), seeded `public.stores` row (`YOGESHWARI_MAIN`), and existing auth/staff accounts.
   - **Android Identity Preserved:** [capacitor.config.ts](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/capacitor.config.ts) & [strings.xml](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/android/app/src/main/res/values/strings.xml) set display name `appName = "Quicker Store"` while keeping `appId` / `package_name = "com.yogeshwari.dairyinventory"`.
4. **Sticky Scroll Layout UI Verification Fix:**
   - Resolved scroll-behind gap above sticky search/filter bars across [App.tsx](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/src/App.tsx), [ProductList.tsx](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/src/components/Inventory/ProductList.tsx), and [BillingCounter.tsx](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/src/components/POS/BillingCounter.tsx).

---

## 2. Database Migration Verification (`supabase/85_*`)

### Tracked Files
- Forward migration: [85_phase85_quick_commerce_ecosystem.sql](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/supabase/85_phase85_quick_commerce_ecosystem.sql) (`720` lines, tracked in Git)
- Rollback migration: [85_phase85_quick_commerce_ecosystem_rollback.sql](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/supabase/85_phase85_quick_commerce_ecosystem_rollback.sql) (`83` lines, tracked in Git)

### Environment Blocker for Live PostgreSQL Execution
- **Honest Verification Status:** **Live / isolated PostgreSQL execution has NOT been run yet.**
- **Local Blocker:** `psql`, `pg_dump`, `docker`, and `podman` are not installed on this Windows workstation (`supabase --version` = `3.1.0`, `supabase status` fails because Docker/Podman is missing and `linked_project` is `null`). Live production database modifications are also withheld pending your explicit approval.
- **In-Memory Backend Suite vs Live SQL:** The Express backend Vitest suite (`63 / 63` passing) runs with mock/in-memory stores (`NODE_ENV=test`) and verifies API validation, role guards, idempotency replay handling, AES-256-GCM + HMAC-SHA256 OTP encryption/verification, and state-machine logic — **it does NOT substitute for executing Phase 85 against real PostgreSQL.**

### Static Schema & SQL Fixes Already Applied
Cross-checked [85_phase85_quick_commerce_ecosystem.sql](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/supabase/85_phase85_quick_commerce_ecosystem.sql) line-by-line against [78_phase78_ecommerce_orders_and_stock_reservations.sql](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/supabase/78_phase78_ecommerce_orders_and_stock_reservations.sql) and [79_phase79_customer_addresses_and_delivery_dispatch.sql](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/supabase/79_phase79_customer_addresses_and_delivery_dispatch.sql):
1. Added defensive `ALTER TABLE ... ADD COLUMN IF NOT EXISTS` guards (`80e5781`) across `stores`, `delivery_zones`, `profiles` (`auth_user_id`, `store_id`), `riders` (`auth_user_id`, `profile_id`, `store_id`, etc.), `rider_location_logs`, `rider_cod_settlements`, `app_notifications`, and `audit_logs` to prevent `42703 column does not exist` errors when earlier table versions pre-exist.
2. Updated [85_phase85_quick_commerce_ecosystem_rollback.sql](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/supabase/85_phase85_quick_commerce_ecosystem_rollback.sql) (`a779e6c`) to restore Phase 79 RLS policies (`ecommerce_orders_select`, `ecommerce_orders_update`) and drop Phase 85 tables **before** dropping `is_assigned_rider()` and `is_store_operator()`, eliminating `2BP01 cannot drop function because policy depends on it`.
3. Verified additive compatibility:
   - Preserves `PREPARING` alongside 11 quick-commerce statuses (`chk_ecommerce_orders_status_v2`).
   - Preserves `Owner`, `Admin`, `Manager`, `Cashier` alongside quick-commerce staff/rider/customer roles (`profiles_role_check`).
   - Preserves `fn_create_ecommerce_order_atomic` (`FOR UPDATE` row locks, unexpired FEFO batch checks `expiry_date >= CURRENT_DATE`, active 5-min `stock_reservations`) and `fn_cancel_ecommerce_order_atomic` (`auth.uid() = customer_id OR is_dairy_staff()`, idempotent batch restoration).
   - Removes `auth.role() = 'anon'` from `ecommerce_orders_select` and `ecommerce_orders_update`.
   - Adds `riders`, `rider_location_logs`, `delivery_zones`, and `app_notifications` to `supabase_realtime`.

### Mandatory Isolated Staging Verification Checklist (Run Before Production)
Execute [85_phase85_quick_commerce_ecosystem.sql](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/supabase/85_phase85_quick_commerce_ecosystem.sql) inside a **Supabase Preview Branch / Staging DB** and run these verification queries:

```sql
-- A) Seeded Store & Delivery Zone check
SELECT code, name, city, pincode, is_open, delivery_eta FROM public.stores WHERE code = 'YOGESHWARI_MAIN';
SELECT pincode, zone_name, delivery_fee, is_serviceable FROM public.delivery_zones;

-- B) Existing data & status preservation check
SELECT order_status, COUNT(*) FROM public.ecommerce_orders GROUP BY order_status;
SELECT role, COUNT(*) FROM public.profiles GROUP BY role;

-- C) Realtime publication check
SELECT tablename FROM pg_publication_tables
WHERE pubname = 'supabase_realtime'
  AND tablename IN ('ecommerce_orders','riders','rider_location_logs','delivery_zones','app_notifications');
```

Also verify in staging SQL / REST calls:
1. **POS & FEFO Compatibility:** Complete a counter sale via POS (`fn_complete_sale_atomic`) and confirm earliest-expiring batch deducts cleanly and `v_ecommerce_products.available_stock` reflects remaining stock minus active reservations.
2. **Concurrent Checkout & Atomic Stock Reservation:** Dispatch two parallel `fn_create_ecommerce_order_atomic` calls for a product with `1` remaining unit -> confirm first succeeds and second aborts with `INSUFFICIENT_STOCK` (`products.stock_quantity >= 0`).
3. **Order Cancellation & Restoration:** Call `fn_cancel_ecommerce_order_atomic` once (restores exact batch lot in `public.batches` and increments `products.stock_quantity`) and call a second time -> confirm `is_duplicate = true` and stock does NOT double-restore.
4. **Customer Order Isolation & Anon Removal (RLS):**
   ```sql
   SET LOCAL role = anon;
   SELECT COUNT(*) FROM public.ecommerce_orders; -- Expect 0 rows / RLS block

   SET LOCAL role = authenticated;
   SET LOCAL request.jwt.claims = '{"sub":"<CUSTOMER_A_UUID>","role":"authenticated"}';
   SELECT id FROM public.ecommerce_orders WHERE customer_id = '<CUSTOMER_B_UUID>'; -- Expect 0 rows
   ```
5. **Rider Assignment & Location RLS:** Confirm `delivery_boy` sees only orders where `is_assigned_rider(assigned_rider_id, rider_id)` is true and `DELIVERED` / `CANCELLED` orders reject rider GPS pings (`ORDER_TRACKING_ENDED`).
6. **Delivery OTP Security:** Assign rider via `POST /api/v1/ecommerce/admin/orders/:id/assign-rider`, inspect DB row (`delivery_otp_hash` and `delivery_otp_encrypted` populated), confirm `GET /api/v1/ecommerce/orders/:id` returns `delivery_otp` ONLY for Customer Owner while `RIDER_ASSIGNED`/`OUT_FOR_DELIVERY`, and verify `POST /api/v1/rider/orders/:id/complete-delivery` transitions order to `DELIVERED`.
7. **Dry-Run Rollback Test (Staging Only):** Run [85_phase85_quick_commerce_ecosystem_rollback.sql](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/supabase/85_phase85_quick_commerce_ecosystem_rollback.sql), confirm zero errors and existing orders remain intact, then re-apply Phase 85 forward script.

---

## 3. Production Database Backup Procedure (Before Live SQL)

**Do NOT run Phase 85 against production (`pfamoxreojbejufwhgiu.supabase.co`) until both steps below are completed:**

1. **Supabase Dashboard Manual Backup:**
   - Open Supabase Project Dashboard (`pfamoxreojbejufwhgiu`) -> **Database -> Backups**.
   - Confirm recent PITR / scheduled snapshot exists or trigger a manual backup before the maintenance window.
2. **Full Logical Snapshot (`pg_dump` from workstation or CI runner with Postgres client tools):**
   ```bash
   # Export schema + data using the Session Pooler / Direct DB connection string (keep backup file OUTSIDE Git!)
   pg_dump --format=custom --no-owner --no-privileges \
     --dbname="postgresql://postgres.<PROJECT_REF>:<DB_PASSWORD>@aws-0-<REGION>.pooler.supabase.com:5432/postgres" \
     --file="yogeshwari_pre_phase85_$(date +%Y%m%d_%H%M%S).dump"

   # Verify archive integrity before proceeding:
   pg_restore --list "yogeshwari_pre_phase85_*.dump" | head -n 30
   ```
3. **Optional Pre-Migration Sanity Backup Query (SQL Editor):** Note exact row counts of `products`, `batches`, `sales`, `profiles`, `ecommerce_orders` before executing Phase 85 so post-migration counts can be cross-checked immediately.

---

## 4. Render Environment Variables (`quicker-backend`)

Inspected [server/src/config/env.ts](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/server/src/config/env.ts), [server/src/index.ts](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/server/src/index.ts), and [server/.env.example](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/server/.env.example):

| Variable | Render Value / Instruction | Notes |
| :--- | :--- | :--- |
| `NODE_ENV` | `production` | Required |
| `PORT` | `5000` (or Render default) | Required |
| `ALLOW_DEV_AUTH` | **`false`** | Mandatory: blocks `dev-token-*` and `@dairy.local` dev bypasses in production |
| `DELIVERY_OTP_SECRET` | Generate locally with `openssl rand -hex 32` | Used for both HMAC-SHA256 verification and AES-256-GCM customer OTP encryption; never commit to Git |
| `CLIENT_URL` | `https://yogeshwari-dairy-shop.vercel.app` | Existing live Store Partner frontend URL |
| `APP_URL` | `https://yogeshwari-dairy-shop.vercel.app` | Matches `ENV.CLIENT_URL` fallback |
| `CUSTOMER_APP_URL` | *(Leave unset until `quicker-customer` is deployed)* | Do NOT configure fake/unverified URLs |
| `RIDER_APP_URL` | *(Leave unset until `quicker-partner` is deployed)* | Not yet developed/deployed |
| `SUPER_ADMIN_APP_URL` | *(Leave unset until `quicker-control` is deployed)* | Not yet developed/deployed |
| `CORS_ORIGINS` | *(Leave empty or comma-separated verified origins)* | `server/src/index.ts` already allows `CLIENT_URL`, `capacitor://localhost`, `https://localhost`, and `*.vercel.app` |
| `SUPABASE_URL` | *(Preserve existing live value)* | Server-side config |
| `SUPABASE_ANON_KEY` | *(Preserve existing live value)* | Server-side config |
| `SUPABASE_SERVICE_ROLE_KEY` | *(Preserve existing live secret — NEVER expose to any frontend bundle)* | Server-side only |

---

## 5. Safe Deployment Sequence & Post-Deployment Smoke Tests

Execute strictly in this order after staging SQL passes and user approval is granted:

1. **Step 1 — Backup Live Supabase DB** (Section 3 above).
2. **Step 2 — Run Live Supabase Migration (`85_phase85_quick_commerce_ecosystem.sql`):**
   - Run once in Supabase SQL Editor and run the verification counts (`stores`, `delivery_zones`, `ecommerce_orders`, `profiles`).
3. **Step 3 — Update Render Environment & Deploy Shared Backend (`server/` -> `quicker-backend`):**
   - Set `ALLOW_DEV_AUTH=false` and `DELIVERY_OTP_SECRET` in Render.
   - Approve & merge/deploy `feat/quick-commerce-store-partner` -> `main`.
4. **Step 4 — Deploy Store Partner Frontend (`src/` -> `https://yogeshwari-dairy-shop.vercel.app`):**
   - Verify `VITE_API_BASE_URL=https://yogeshwari-dairy-shop-inventory-system.onrender.com/api/v1`, `VITE_ENABLE_GUEST_MODE=false`, `VITE_ENABLE_REGISTRATION=false`.
5. **Step 5 — Existing Customer Compatibility Check:**
   - Ensure the legacy customer client does not attempt unauthenticated direct `supabase.from('ecommerce_orders').select(...)` calls after Phase 85 drops `anon` SELECT; migrate customer reads/orders onto `/api/v1/ecommerce/*` with Bearer JWT.
6. **Step 6 — Post-Deployment Smoke Tests:**
   - `GET https://yogeshwari-dairy-shop-inventory-system.onrender.com/health` -> expects `200`, `platform: "Quicker"`, `active_store.id: "YOGESHWARI_MAIN"`.
   - `GET https://yogeshwari-dairy-shop-inventory-system.onrender.com/api/v1/ecommerce/products` -> expects `200`, sanitized items, zero internal cost fields.
   - `GET https://yogeshwari-dairy-shop-inventory-system.onrender.com/api/v1/ecommerce/delivery-zones` -> expects pincode `431517`.
   - Confirm `dev-token-*` Authorization header returns `401` (verifies `ALLOW_DEV_AUTH=false`).
   - Log into `Quicker Store` (`https://yogeshwari-dairy-shop.vercel.app`), verify header shows `Quicker Store` + `Active Store: Yogeshwari Dairy Products`, open POS/Inventory, place a test counter bill & test online order cycle (`Accept -> Pack -> Assign Rider -> Deliver`) and confirm invoices preserve `Yogeshwari Dairy Products`.
7. **Rollback Procedure (If Deployment Fails):**
   - Revert Render & Vercel to prior `main` commit (`fd6258d` or pre-merge tag).
   - Run [85_phase85_quick_commerce_ecosystem_rollback.sql](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/supabase/85_phase85_quick_commerce_ecosystem_rollback.sql) in Supabase SQL Editor (restores Phase 79 RLS policies and drops Phase 85 additive objects without touching `ecommerce_orders`, `batches`, `products`, or `sales` rows).
   - If needed, restore from the pre-Phase-85 `.dump` / Supabase backup.

---

## 6. Customer Application (`quicker-customer`) Handoff

Full specification updated in [CUSTOMER_ECOMMERCE_INTEGRATION.md](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/docs/CUSTOMER_ECOMMERCE_INTEGRATION.md) and [openapi.json](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/docs/openapi.json):

- **Backend Base URL:** `https://yogeshwari-dairy-shop-inventory-system.onrender.com/api/v1`
- **Auth Flow:** `/ecommerce/auth/register` & `/ecommerce/auth/login` (or Supabase Auth) -> `Authorization: Bearer <jwt>` on `/auth/me`, `/addresses*`, `/orders*`, and `/orders/:id/cancel`.
- **Catalog & Stock Validation:** `/ecommerce/products`, `/products/:id`, `/categories`, `/store-status`, `/delivery-zones`, `POST /cart/validate`.
- **12-State Order Lifecycle + OTP + Live Tracking:** Map `PLACED` -> `CONFIRMED` -> `PICKING` / `PACKING` (or `PREPARING`) -> `READY_FOR_PICKUP` -> `RIDER_ASSIGNED` -> `OUT_FOR_DELIVERY` -> `DELIVERED` / `FAILED_DELIVERY` / `CANCELLED` / `REJECTED`; display decrypted `delivery_otp` from `GET /orders/:id`; subscribe to `rider_location_logs` via Supabase Realtime filtered by `order_id` only while `OUT_FOR_DELIVERY`.

---

## 7. Latest Verification Runs & Remaining Blockers

| Check / Tool Command | Latest Result | Scope |
| :--- | :--- | :--- |
| `npx tsc -b --noEmit` | **Passed (`0` errors)** | Quicker Store frontend (`src/`) |
| `npx --prefix server tsc --noEmit` | **Passed (`0` errors)** | Shared backend (`server/`) |
| `npm run lint` (`oxlint`) | **Passed (`0` errors)** | `433` pre-existing non-blocking warnings across `251` files |
| `npm --prefix server run test` (`vitest`) | **Passed (`63 / 63` tests)** | `5` test files (mock/in-memory store adapter) |
| `npm run build` | **Passed (`2.54s`)** | Vite production build (`3598` modules) |
| `npm --prefix server run build` | **Passed** | Express TypeScript build (`server/dist/`) |
| `npm run client:build` | **Passed (`3.25s`)** | Legacy customer client build (`1755` modules) |

### Remaining Manual Actions / Blockers Before Go-Live
1. **Isolated PostgreSQL Migration Run (Blocker locally):** No `psql`, `pg_dump`, `docker`, or `podman` exists on this Windows host. Execute `supabase/85_phase85_quick_commerce_ecosystem.sql` on a Supabase staging branch first to validate live SQL execution, RLS, concurrency, and rollback.
2. **Approval for Production Operations:** Explicitly approve production Supabase backup + Phase 85 SQL execution, setting Render env vars (`DELIVERY_OTP_SECRET`, `ALLOW_DEV_AUTH=false`), and merging/pushing `feat/quick-commerce-store-partner` -> `main`.
3. **Commercial Trademark Check:** Confirm domain and trademark clearance for **Quicker** (vs. **Quikr**) before public launch.
