# QUICKER CONTROL — SUPER ADMIN MASTER DEVELOPMENT PROMPT

Act as a Principal Full-Stack Engineer, Quick-Commerce Systems Architect, Enterprise UI/UX Designer, PostgreSQL & Supabase Specialist, Security Engineer, and QA Automation Engineer.

Your objective is to build **Quicker Control** (`quicker-control`) from scratch in a clean, independent React + TypeScript + Vite repository — connecting directly to the **existing Quicker Shared Express Backend (`quicker-backend`)** and **existing single Supabase PostgreSQL project**.

Execute implementation end-to-end (architecture, initialization, design system, auth, all supported modules, real API integration, unit/component/E2E tests, production build, and deployment config) rather than stopping at a plan.

---

## 1. ECOSYSTEM CONTEXT & NON-NEGOTIABLE BOUNDARIES

- **Ecosystem Brand:** **Quicker** (*Faster Shopping. Smarter Living.* — provisional brand name requiring trademark clearance vs. Quikr prior to public launch).
- **Four Independent Frontends:**
  1. **Quicker (`quicker-customer`)** — Customer E-Commerce Storefront
  2. **Quicker Store (`quickerstore`, `quicker-store`)** — Store Partner, Inventory, FEFO Batch & Counter POS
  3. **Quicker Partner (`quicker-partner`)** — Delivery Rider PWA
  4. **Quicker Control (`quicker-control`)** — **This application:** Private Platform Owner & Central Operations Console (**build here**)
- **Registered Active Store (Single-Store Today, Schema Multi-Store Ready):**
  - **Business Name:** `Yogeshwari Dairy Products`
  - **Store Code:** `YOGESHWARI_MAIN`
  - **Location:** `Mandi Bazar, Mangalwar Peth Road, Ambajogai, Maharashtra - 431517` (`18.7304, 76.3879`)
- **Shared Infrastructure:**
  - **Backend Base URL:** `https://yogeshwari-dairy-shop-inventory-system.onrender.com/api/v1` (Health: `/health` & `/api/health`)
  - **Database:** Existing single Supabase PostgreSQL project (`pfamoxreojbejufwhgiu.supabase.co` — public `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY` only)
- **Strict Constraints:**
  - **NEVER** create a duplicate backend server or second production database.
  - **NEVER** include `SUPABASE_SERVICE_ROLE_KEY`, database passwords, or `DELIVERY_OTP_SECRET` in frontend code, `.env.example`, Git, or logs.
  - **NEVER** invent production API endpoints or render fabricated/hardcoded dashboard KPIs when data is missing/unsupported. Clearly mark unsupported modules as awaiting Backend Extension (see Backend Gap Matrix below) without silently mocking success.
  - **NEVER** build Android APKs, AABs, or Capacitor native packages — web/responsive PWA only.
  - **NEVER** claim multi-store tenant isolation already exists — `YOGESHWARI_MAIN` is currently the single seeded store (`getStorePerformance` / `getLiveOrdersOverview` do not yet isolate multi-tenant stores across all queries).

---

## 2. VERIFIED BACKEND CAPABILITIES vs EXPLICIT GAPS

Do **NOT** call endpoints that do not exist yet. Wire directly to verified routes:

### A. Verified & Usable Endpoints (`/api/v1`)
1. **Health:** `GET /health` & `GET /api/health` -> returns `status`, `platform: "Quicker"`, `service: "quicker-backend"`, `active_store: { id: "YOGESHWARI_MAIN", name: "Yogeshwari Dairy Products" }`.
2. **Auth (`/api/v1/auth`):**
   - `POST /auth/login` (`{ email, password }` -> `{ user: { id, email, fullName, role }, token }`) — verify `user.role === 'super_admin'`! Reject any other role with `403`/Unauthorized UI.
   - `POST /auth/register` (allows `super_admin, owner, admin, store_admin`; creates staff/rider roles: `store_admin`, `store_manager`, `inventory_staff`, `packer`, `admin`, `owner`, `manager`, `cashier`, `delivery_boy` — `super_admin` CANNOT be assigned via `/auth/register`).
   - `POST /auth/forgot-password`, `GET /auth/me`, `POST /auth/logout`.
3. **Exclusive Super Admin Endpoints (`authMiddleware` + `requireRole('super_admin')`):**
   - `GET /super-admin/stores` — store list (`YOGESHWARI_MAIN`, falls back to in-memory store status if Phase 85 SQL is not yet applied)
   - `PATCH /super-admin/stores/:id/status` — `{ is_open?, is_active?, delivery_eta?, service_radius_km?, delivery_fee?, free_delivery_above? }` (requires `stores` UUID after Phase 85 SQL)
   - `GET /super-admin/stores/:id/performance` — `{ store_id, total_orders, delivered_orders, active_orders, total_revenue }`
   - `GET /super-admin/orders/live?status=` — latest 100 orders (`id, order_no, customer_name, order_status, payment_method, total_amount, delivery_partner_name, created_at`)
   - `GET /super-admin/analytics/revenue` — `{ pos_revenue, ecommerce_revenue, combined_sample_revenue }`
   - `GET /super-admin/analytics/inventory` — `{ total_products, low_stock_products, out_of_stock_products, estimated_stock_value }` (from `v_product_stock`)
   - `GET /super-admin/riders` — riders roster from `public.riders`
   - `PATCH /super-admin/riders/:id/status` — `{ is_active?, is_verified?, duty_status?: 'ONLINE'|'BUSY'|'OFFLINE' }`
   - `POST /super-admin/riders/:id/settle-cod` — `{ order_ids: uuid[], settled_amount: number, notes? }` (inserts into `public.rider_cod_settlements` with `SETTLED` status)
   - `GET /super-admin/customers` — top-200-order summary (`{ customer_name, customer_phone, order_count, total_spend }`) — **mask phone numbers in UI (`•••••XXXX`)!**
   - `GET /super-admin/settings/global`, `PATCH /super-admin/settings/global` (`{ is_open?, delivery_time?, message?, reopen_time?, free_delivery_threshold?, default_delivery_fee? }`)
   - `GET /super-admin/audit-logs?limit=100` — newest `public.audit_logs` records
4. **Shared Store/Catalogue/Inventory Endpoints Accessible to `super_admin` (via `ROLE_IMPLICATIONS.super_admin` in `rbacMiddleware.ts`):**
   - **Order Operations (`/ecommerce/admin/*`):**
     - `GET /ecommerce/admin/orders?status=` (returns items + sanitized order without `delivery_otp_hash`/`delivery_otp_encrypted`)
     - `GET /ecommerce/orders/:id` (for `super_admin`/`isStaff`: returns `items` + `status_history` without exposing `delivery_otp`)
     - `GET /ecommerce/admin/orders/:id/picking-list`
     - `PATCH /ecommerce/admin/orders/:id/status` (validates state machine transitions across all 12 states; **CRITICAL WARNING:** do NOT use `PATCH .../status` with `'CANCELLED'` expecting FEFO batch restoration until backend extension wires `fn_cancel_ecommerce_order_atomic` for admin cancellations!)
     - `POST /ecommerce/admin/orders/:id/assign-rider` (`{ rider_id?, rider_name, rider_phone, rider_vehicle?, notes? }` — generates hashed + encrypted OTP; returns `delivery_otp_preview` which must NOT be shown broadly in UI logs)
     - `GET /ecommerce/delivery-zones`, `PUT /ecommerce/admin/delivery-zones`
     - `PATCH /ecommerce/admin/store-status`
   - **Products, Stock, Categories, Brands, Units, Suppliers:**
     - `GET /products?search=&category_id=&brand_id=&low_stock=&is_active=&page=&limit=`, `GET/POST/PUT/DELETE /products*`
     - `GET /stock/overview`, `GET /stock/expiry` (`v_batch_expiry_status` FEFO expiry days)
     - `GET/POST/PUT/DELETE /categories*`, `GET/POST/PUT/DELETE /brands*`, `GET/POST/PUT/DELETE /units*`, `GET/POST/PUT/DELETE /suppliers*`

### B. Features Requiring Backend Extension (Render Empty/Pending-Capability Card — NEVER Fake Data)
- **Staff Directory & Role Editing (`public.profiles` listing/toggle):** Backend lacks `GET /super-admin/staff`, `PATCH /super-admin/staff/:id/role`, `PATCH /super-admin/staff/:id/status` (`POST /auth/register` can create staff today; staff listing/editing awaits extension).
- **Coupons & Promotions CRUD:** `public.promotional_banners` exists in SQL (`83_phase83`) without Express REST CRUD; Coupon/Promo-code engine tables & APIs do not exist yet.
- **Date-Range Filtered Finance, Expenses, Refunds & Customer Account Suspension:** Backend analytics currently lacks date-range (`from`/`to`) queries, Cash/UPI/COD payment-mode breakdown, Expenses/Profit aggregation, Settlement history listing (`GET /riders/:id/settlements`), and `app_notifications` endpoints.
- **Server-Side Orders Pagination & Auto-Dispatch:** `GET /super-admin/orders/live` returns top 100 without `page`/`limit`/`search`; automatic distance-based dispatch is not implemented backend-side (use real manual rider assignment only!).

---

## 3. ROLE PERMISSIONS, ORDER LIFECYCLE & AUTHENTICATION

- **Role Matrix:**
  - `super_admin` -> Exclusive access to `/api/v1/super-admin/*` + inherits `owner`, `admin`, `store_admin`, `store_manager`, `manager`, `inventory_staff`, `cashier`, `packer`.
  - Store/Staff/Rider/Customer (`owner`, `admin`, `store_admin`, `manager`, `cashier`, `packer`, `delivery_boy`, `customer`) -> Backend returns `403 FORBIDDEN` on all `/super-admin/*` routes.
  - **Super Admin Provisioning:** No public signup route; admin accounts are promoted manually in Supabase SQL (`UPDATE public.profiles SET role = 'super_admin' WHERE email = '...';`).
- **12-State Order Lifecycle (`chk_ecommerce_orders_status_v2` & `orderLifecycle.ts`):**
  `PLACED` -> `CONFIRMED` -> `PICKING` -> `PACKING` (legacy alias `PREPARING` preserved) -> `READY_FOR_PICKUP` -> `RIDER_ASSIGNED` -> `OUT_FOR_DELIVERY` -> `DELIVERED` | `FAILED_DELIVERY` | `CANCELLED` | `REJECTED`.
  - Terminal statuses: `DELIVERED`, `CANCELLED`, `REJECTED` (cannot transition further; live GPS tracking stops immediately).
  - Active OTP Delivery: HMAC-SHA256 hash + AES-256-GCM ciphertext stored on `ecommerce_orders`; verified rate-limited in Rider endpoint. Super Admin UI must NEVER display or log OTP hashes.

---

## 4. DATABASE & REALTIME DEPENDENCIES

- **Single Production DB Tables Used:**
  `stores`, `delivery_zones`, `profiles`, `products`, `product_barcodes`, `categories`, `brands`, `units`, `suppliers`, `batches`, `stock_reservations`, `sales`, `ecommerce_orders`, `ecommerce_order_items`, `ecommerce_order_status_history`, `riders`, `rider_location_logs`, `rider_cod_settlements`, `app_notifications`, `audit_logs`, `v_product_stock`, `v_batch_expiry_status`, `v_ecommerce_products`.
- **Phase 85 Migration Dependency:**
  `stores`, `delivery_zones`, `riders`, `rider_location_logs`, `rider_cod_settlements`, `app_notifications`, and `audit_logs` require `supabase/85_phase85_quick_commerce_ecosystem.sql` applied on Supabase. Frontend queries must handle `404 STORE_NOT_FOUND` / empty `riders` / empty `audit_logs` gracefully before Phase 85 runs!
- **Scoped Supabase Realtime Channels (cleanup on unmount & logout):**
  - `ecommerce_orders` -> invalidate `orders` / `live-orders` / `revenue`
  - `riders` -> invalidate `riders` / `fleet-map`
  - `stores` (`code=eq.YOGESHWARI_MAIN`) -> invalidate `stores` & `global-settings`
  - Keep polling fallback conservative (`>= 30s`) and debounce invalidations to minimize Supabase egress.

---

## 5. RECOMMENDED TECH STACK & INITIALIZATION

Initialize independent project `quicker-control` with strict TypeScript:

```bash
npm create vite@latest quicker-control -- --template react-ts
cd quicker-control
npm install react-router-dom @tanstack/react-query @tanstack/react-table zustand react-hook-form zod @hookform/resolvers recharts leaflet @types/leaflet lucide-react @supabase/supabase-js date-fns sonner
npm install -D tailwindcss @tailwindcss/vite vitest @testing-library/react @testing-library/jest-dom jsdom eslint prettier
```

*(Optionally add Radix UI primitives / shadcn-style accessible components under `src/components/ui/` — Dialog, DropdownMenu, Switch, Tabs, Tooltip — styled with Tailwind CSS.)*

Configure `vite.config.ts` with vendor chunk splitting (`vendor-react`, `vendor-data`, `vendor-charts`, `vendor-map`), Tailwind v3/v4, strict `tsconfig.json` (`"strict": true`, `"noUnusedLocals": true`), and `vitest.config.ts` (`environment: 'jsdom'`).

---

## 6. ENTERPRISE DESIGN SYSTEM (`Quicker Control`)

- **Color Tokens:**
  - Light Surfaces: `#F8FAFC` (app bg), `#FFFFFF` (cards/surfaces), `#E2E8F0` (borders), `#0F172A` (primary ink)
  - Dark Sidebar & Dark Mode Surfaces: `#0F172A` / `#111827` (sidebar & dark cards), `#1E293B` (dark borders), `#F1F5F9` (dark primary ink)
  - Primary Accent (Restrained Emerald): `#059669` (`emerald-600`) & `#047857` (`emerald-700`) for primary CTAs & active indicators
  - Semantic Statuses: `emerald` (`ONLINE`/`DELIVERED`/`OPEN`), `amber` (`LOW`/`PENDING`/`BUSY`/`PACKING`), `rose` (`CANCELLED`/`OUT_OF_STOCK`/`FAILED_DELIVERY`/`CLOSED`), `blue`/`cyan` (`OUT_FOR_DELIVERY`/`RIDER_ASSIGNED`)
- **Typography:** `Inter` / `Plus Jakarta Sans` UI + `JetBrains Mono` / monospace for Order IDs, Store codes (`YOGESHWARI_MAIN`), GST/amounts (`tabular-nums`).
- **Layout:** Collapsible left sidebar (`256px` expanded / `72px` icon rail desktop, slide-over drawer mobile), sticky `56px` top navbar with Command Search (`Ctrl+K`), Store Open/Closed quick pill, Realtime status pill, Notification trigger, and Profile menu.
- **Branding:** Original geometric 4-quadrant SVG logo (`quicker-control-icon.svg`), favicon, web app manifest, safe static-only `sw.js` (strictly bypass `/api/`, `/rest/v1/`, `/auth/v1/`).

---

## 7. FEATURE-BASED ARCHITECTURE (`src/`)

```text
src/
  config/           # env.ts (strict Zod env parse), branding.ts
  types/            # control.ts (strict DTOs matching backend)
  services/         # apiClient.ts (Bearer JWT + typed error wrapper), endpoints/*
  lib/              # supabase.ts (anon public client only), csv.ts (sanitized CSV export)
  store/            # useAuthStore.ts, useUiStore.ts (sidebar, theme, date filter)
  hooks/            # useControlRealtime.ts, useDebounce.ts, useCommandPalette.ts
  components/
    ui/             # Button, Card, Badge, Modal/Dialog, Skeleton, DataTable, EmptyState
    layout/         # AppShell, Sidebar, TopNavbar, CommandPalette, Breadcrumbs
  features/
    auth/           # LoginPage, ProtectedRoute (enforces role==='super_admin')
    dashboard/      # Executive KPI cards, Recharts revenue & order charts
    live-ops/       # Live queue columns, delayed-order alerts (>30m), quick assign
    orders/         # TanStack Table + status filter + OrderDetailDrawer + RiderDispatchModal
    stores/         # Store directory, Open/Closed override, ETA/fees editor, Ambajogai DeliveryZones
    riders/         # Rider roster, verify/active toggles, current drop workload
    fleet-map/      # Leaflet map: Store pin + active Rider GPS pins + stale-GPS indicator
    customers/      # Customer summary table with masked phones + honest backend gap note
    catalogue/      # Server-paginated /products, /categories, /brands, /units
    inventory/      # /stock/overview & /stock/expiry (FEFO expiring batch table)
    promotions/     # Pending backend extension banner + Phase 83 banner guidance
    finance/        # /analytics/revenue + CSV export (expenses/date-filter extension note)
    settlements/    # Idempotent COD settlement modal -> POST /super-admin/riders/:id/settle-cod
    staff/          # /auth/register staff onboarding form + Role Permission Matrix
    audit-logs/     # /super-admin/audit-logs searchable viewer
    settings/       # /super-admin/settings/global + Store config
    health/         # /health status + Supabase realtime heartbeat
  __tests__/        # Vitest + RTL unit & integration tests
```

---

## 8. NAVIGATION SIDEBAR (All Implemented, Zero Dead Links)

Match the hierarchical sections cleanly:
- **OVERVIEW:** Dashboard (`/overview`), Live Operations (`/live-operations`)
- **COMMERCE:** Orders (`/orders`), Customers (`/customers`), Product Catalogue (`/catalogue`), Categories & Brands (`/taxonomy`), Promotions (`/promotions` — honest capability status banner until backend coupon/banner CRUD ships)
- **STORE OPERATIONS:** Stores (`/stores`), Inventory (`/inventory`), Expiry & Alerts (`/expiry-alerts`), Delivery Zones (`/delivery-zones`)
- **DELIVERY OPERATIONS:** Delivery Partners (`/riders`), Live Fleet Map (`/fleet-map`), Dispatch Queue (`/dispatch`)
- **FINANCE:** Revenue & Finance (`/finance`), COD Settlements (`/settlements`)
- **ADMINISTRATION:** Staff & Permissions (`/staff`), Audit Logs (`/audit-logs`), System Health (`/system-health`), Settings (`/settings`)

---

## 9. IMPLEMENTATION SEQUENCE, TESTING & ACCEPTANCE CRITERIA

Build in 6 clean stages:
1. Initialize Vite + React + Strict TS + Tailwind + Router + TanStack Query + TanStack Table + Zustand + Recharts + Leaflet + SVG branding + `.env.example`.
2. Implement `apiClient.ts` + `useAuthStore` + `ProtectedRoute` (`super_admin` strict check, `401`/`403` interceptor clearing expired sessions).
3. Implement `AppShell` (light/dark toggle, collapsible sidebar, command palette, breadcrumbs, Sonner toasts) + Dashboard & Live Operations.
4. Implement Orders (`@tanstack/react-table` + detail drawer + status transitions + concurrent-safe manual rider dispatch modal), Stores & Delivery Zones (`431517`), Catalogue & FEFO Expiry Monitoring (`/stock/overview`, `/stock/expiry`).
5. Implement Delivery Partners, Live Leaflet Fleet Map (`18.7304, 76.3879` store + real `rider.current_lat`/`lng`, stale badge if `> 5 mins`, zero fake coordinates), Masked Customers, Settlements (`POST /super-admin/riders/:id/settle-cod`), Staff Provisioning (`POST /auth/register`), Audit Logs, Settings & `/health`.
6. Write Vitest + RTL tests covering:
   - Role guard rejecting `owner`, `admin`, `cashier`, `delivery_boy`, `customer`
   - Executive KPI rendering from API + empty states
   - Orders table filtering, status transition call, and manual rider dispatch (`409 RIDER_CONFLICT` handling)
   - Store open/close & delivery fee validation (Zod)
   - COD settlement idempotent submission & double-click lock
   - Customer phone masking (`•••••XXXX`)
   - Scoped Supabase Realtime cleanup on unmount/logout
7. Create Playwright E2E smoke test covering mobile (`390px`) & desktop (`1280px`) responsive layout, zero `pageerror`, and unauthenticated redirect to `/login`.

### Definition of Done
- `npx tsc --noEmit` exits `0`
- `npm run lint` exits `0`
- `npm test` passes all automated tests cleanly without skipped assertions
- `npm run build` succeeds and static `vite preview` renders in headless browser with zero console/page errors
- `.env.example`, `README.md`, `vercel.json` (SPA rewrite), and `SECURITY.md` are complete with zero exposed secrets.
