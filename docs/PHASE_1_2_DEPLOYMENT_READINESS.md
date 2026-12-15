# Phase 1.2 — Quicker Store Rebranding & Controlled Deployment Readiness

**Ecosystem Brand:** **Quicker** (*Faster Shopping. Smarter Living.*)
**Applications:** `Quicker` (`quicker-customer`) • `Quicker Store` (`quickerstore`, `quicker-store`) • `Quicker Partner` (`quicker-partner`) • `Quicker Control` (`quicker-control`) • `Quicker Backend` (`quicker-backend`)
**Registered Active Store:** `Yogeshwari Dairy Products` (**Store ID:** `YOGESHWARI_MAIN`, single active store)
**Git Branch:** `feat/quick-commerce-store-partner` *(not merged to `main`, not pushed)*

---

## 1. Quicker Store Rebranding Changes

Separated **platform software branding** (`Quicker Store` • `Store Partner Platform` • `Inventory, POS and Quick-Commerce Store Management`) cleanly from **active store business branding** (`Yogeshwari Dairy Products` • `YOGESHWARI_MAIN`), while strictly preserving `Yogeshwari Dairy Products` across GST invoices, POS receipts, UPI QR, sales ledgers, database table names, store codes, auth emails, and Android `appId` (`com.yogeshwari.dairyinventory`):

- **Original Vector Logo & Favicon:** Created emerald/white geometric speed-bag SVG in [quicker-store-icon.svg](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/public/quicker-store-icon.svg) and React wordmark/icon component [QuickerStoreLogo.tsx](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/src/components/Common/QuickerStoreLogo.tsx).
- **Dynamic Active Store Loader:** Added [storeProfileService.ts](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/src/services/storeProfileService.ts) (`useActiveStoreProfile`) loading business details dynamically from `public.stores` (`code = 'YOGESHWARI_MAIN'`) with `localStorage` caching and offline fallback.
- **Updated Application Touchpoints:**
  - [branding.ts](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/src/config/branding.ts)
  - [Navbar.tsx](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/src/components/Navbar.tsx) (Dashboard/App header)
  - [Sidebar.tsx](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/src/components/Sidebar.tsx)
  - [LoginPage.tsx](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/src/components/Auth/LoginPage.tsx)
  - [SplashScreen.tsx](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/src/components/Common/SplashScreen.tsx)
  - [SettingsPage.tsx](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/src/components/Settings/SettingsPage.tsx) (added *About Platform & Active Store* section + APK label)
  - [index.html](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/index.html) & [manifest.json](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/public/manifest.json)
  - [android/app/src/main/res/values/strings.xml](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/android/app/src/main/res/values/strings.xml) (`app_name = "Quicker Store"`, `package_name` preserved as `com.yogeshwari.dairyinventory`)
  - [capacitor.config.ts](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/capacitor.config.ts)
  - [server/src/index.ts](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/server/src/index.ts) (`/health` reports `platform: "Quicker"`, `service: "quicker-backend"`, `active_store: YOGESHWARI_MAIN`)
  - [README.md](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/README.md) & `docs/` (`FOUR_APP_ARCHITECTURE.md`, `CUSTOMER_ECOMMERCE_INTEGRATION.md`, `RIDER_INTEGRATION.md`, `SUPER_ADMIN_INTEGRATION.md`, `DEPLOYMENT_GUIDE.md`, `openapi.json`)

---

## 2. Customer Delivery OTP Encryption & Privacy Verification

- **Dual Cryptographic Storage (`ecommerce_orders`):**
  - `delivery_otp_hash`: HMAC-SHA256 (`orderId:otp` keyed with `DELIVERY_OTP_SECRET`), verified in constant time inside `/api/v1/rider/orders/:id/complete-delivery` with `5` max attempts and `15 req / 5 min` rate limiting.
  - `delivery_otp_encrypted`: AES-256-GCM ciphertext (`orderId` bound via GCM AAD) added in [orderLifecycle.ts](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/server/src/utils/orderLifecycle.ts) and [85_phase85_quick_commerce_ecosystem.sql](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/supabase/85_phase85_quick_commerce_ecosystem.sql).
- **Zero Hash or Cross-Role Exposure:**
  - `sanitizeOrderRecord()` strips `delivery_otp_hash` and `delivery_otp_encrypted` on every response.
  - `getOrderById()` decrypts and returns `delivery_otp` **only** to the authenticated customer owner (`customer_id === req.user.id`, `actorRole !== 'delivery_boy'`) during active dispatch (`RIDER_ASSIGNED` | `OUT_FOR_DELIVERY`). Assigned riders, other customers (`403 FORBIDDEN`), and terminal orders never receive `delivery_otp`.

---

## 3. Database Migration & PostgreSQL Audit Status

- **Tracked in Git:** Both [85_phase85_quick_commerce_ecosystem.sql](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/supabase/85_phase85_quick_commerce_ecosystem.sql) and [85_phase85_quick_commerce_ecosystem_rollback.sql](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/supabase/85_phase85_quick_commerce_ecosystem_rollback.sql) are force-tracked in Git (while `supabase/*` dumps remain ignored by `.gitignore`).
- **Verification Scope (Important Honesty Note):**
  - **In-memory / Express Supertest checks (`63/63`)** verified API authorization, OTP encryption/verification, state transitions, and mock reservation/cancellation flows (`isSupabaseConfigured() === false` in `NODE_ENV=test`).
  - **Actual live/local PostgreSQL execution** was **NOT** run locally because `psql` and Docker are not installed on this machine, and live database writes are strictly withheld pending your explicit approval. SQL behavior was verified statically by auditing `68_phase68`, `78_phase78`, `79_phase79`, and `85_phase85` (`FOR UPDATE` row locking in `fn_complete_sale_atomic`, `fn_create_ecommerce_order_atomic`, `fn_cancel_ecommerce_order_atomic`, `fn_transition_ecommerce_order_status`, plus RLS predicates).

### Exact Migration Backup, Staging Test & Verification Steps

1. **Backup Live Production DB:** Supabase Dashboard -> Database -> Backups (create manual snapshot or `pg_dump --schema=public`).
2. **Test in Isolated Staging DB / Supabase Branch:** Run `supabase/85_phase85_quick_commerce_ecosystem.sql`, then verify:
   - Tables & columns: `SELECT code, name, is_open FROM public.stores WHERE code = 'YOGESHWARI_MAIN';`
   - Constraint compatibility: verify existing `'PREPARING'` orders remain intact and `'PICKING'`, `'PACKING'`, `'READY_FOR_PICKUP'`, `'RIDER_ASSIGNED'`, `'FAILED_DELIVERY'` are accepted.
   - Concurrency & FEFO test: place concurrent checkout for last remaining unit -> confirm second fails `INSUFFICIENT_STOCK`; cancel first -> confirm batch stock restores once; assign rider -> confirm `delivery_otp_hash` & `delivery_otp_encrypted` populate cleanly.
   - RLS verification (`SET LOCAL role = authenticated; SET LOCAL request.jwt.claims = ...`): confirm Customer A cannot read/cancel Customer B orders, Rider 1 cannot read/update Rider 2 orders, and `anon` cannot select `ecommerce_orders`.
3. **Execute Production SQL (only after staging passes & you approve):** Paste & run `85_phase85_quick_commerce_ecosystem.sql` in Production SQL Editor.
4. **Rollback Procedure (if needed):** Execute [85_phase85_quick_commerce_ecosystem_rollback.sql](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/supabase/85_phase85_quick_commerce_ecosystem_rollback.sql) and redeploy prior backend commit (`main`).

---

## 4. Render Environment Setup & Deployment Sequence

Refer to [DEPLOYMENT_GUIDE.md](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/docs/DEPLOYMENT_GUIDE.md) and [server/.env.example](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/server/.env.example):
- Keep existing `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `PORT`.
- Set `NODE_ENV=production`, **`ALLOW_DEV_AUTH=false`**, and `DELIVERY_OTP_SECRET=<openssl rand -hex 32>`.
- Keep `CLIENT_URL=https://yogeshwari-dairy-shop.vercel.app`. Leave `CUSTOMER_APP_URL`, `RIDER_APP_URL`, and `SUPER_ADMIN_APP_URL` blank until those repositories (`quicker-customer`, `quicker-partner`, `quicker-control`) are actually deployed (no fake URLs added).
- **Compatibility verified:** Preserves `PREPARING`, `Owner`/`Admin` profiles, `fn_complete_sale_atomic`, FEFO batches, and existing customer registration (`role = 'customer'`). Store staff must authenticate via Supabase Auth (Google/Email) or use Express routes once `anon` `SELECT` on `ecommerce_orders` is removed.

---

## 5. Final Verification Suite Results (Post-Final-Edit)

| Verification Command | Result | Details |
| :--- | :--- | :--- |
| `npx tsc -b --noEmit` | **Passed (`0` errors)** | Store Partner frontend |
| `npx --prefix server tsc --noEmit` | **Passed (`0` errors)** | Shared Express backend (`quicker-backend`) |
| `npm run lint` (`oxlint`) | **Passed (`0` errors)** | `433` pre-existing non-security warnings across `251` files |
| `npm --prefix server run test` | **Passed (`63 / 63` tests)** | All 5 Vitest files (`security`, `fefo`, `catalogue_and_barcode`, `ecommerce`, `quick_commerce`) |
| `npm run build` | **Passed (`2.52s`)** | Inventory / Store Partner production bundle |
| `npm --prefix server run build` | **Passed** | Express `dist/` emitted |
| `npm run client:build` | **Passed (`3.39s`)** | Legacy customer client bundle verified |

---

## 6. Remaining Blockers & Prerequisites

- **Manual Action Before Launch:**
  1. Execute [85_phase85_quick_commerce_ecosystem.sql](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/supabase/85_phase85_quick_commerce_ecosystem.sql) in an isolated Supabase branch/staging environment to validate live PostgreSQL execution, then run on production after backup + approval.
  2. Configure `DELIVERY_OTP_SECRET` and `ALLOW_DEV_AUTH=false` in Render.
  3. Verify commercial trademark & domain availability for **Quicker** (vs. **Quikr**) prior to public launch.
- **Customer App (`quicker-customer`) Integration Ready Once Steps 1–2 Complete:** Consume `/api/v1/ecommerce/*`, map the 12 order states, and display `delivery_otp` from `GET /api/v1/ecommerce/orders/:id`.
