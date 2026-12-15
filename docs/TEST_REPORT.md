# Test & Verification Report

**Branch:** `feat/quick-commerce-store-partner`
**Test Isolation:** `isSupabaseConfigured()` automatically isolates `NODE_ENV=test` (overridable via `USE_LIVE_SUPABASE_IN_TESTS=true`) so automated tests never touch the live production database or depend on live store open/closed hours.

## Summary of Executed Checks

| Check | Command | Outcome | Details |
| :--- | :--- | :--- | :--- |
| Root Frontend TypeCheck | `npx tsc -b --noEmit` | **Passed** (`0` errors) | Store Partner React + TypeScript cleanly checked |
| Backend TypeCheck | `npx --prefix server tsc --noEmit` | **Passed** (`0` errors) | Express routes, middleware, services, and schemas verified |
| Lint | `npm run lint` (`oxlint`) | **Passed** (`0` errors) | `433` pre-existing non-security warnings across 248 files (`0` errors) |
| Backend Vitest Suite | `npm --prefix server run test` | **63 / 63 Passed** (`5/5` files) | `0` failed, `0` skipped, `0` weakened assertions |
| Root Production Build | `npm run build` (`vite build`) | **Passed** (`2.72s`) | Output emitted to `dist/` |
| Server Production Build | `npm --prefix server run build` | **Passed** (`tsc`) | Output emitted to `server/dist/` |
| Customer Client Build | `npm run client:build` | **Passed** (`3.90s`) | `tsc -b && vite build` emitted `client/dist/` |

## Vitest Suite Breakdown

- `src/__tests__/security.test.ts` (**3/3 passed**): Salted SHA-256 master passcode verification.
- `src/__tests__/fefo.test.ts` (**8/8 passed**): Expiry status classification & strict FEFO batch allocation excluding expired/zero batches.
- `src/__tests__/catalogue_and_barcode.test.ts` (**12/12 passed**): Barcode, catalog search, and stock valuation checks.
- `src/__tests__/ecommerce.test.ts` (**26/26 passed**):
  - Public catalog sanitization (cost price, supplier, margin stripped).
  - Customer registration `role='customer'` enforcement & `403` on staff/admin routes.
  - Cart validation (`Rs 30` fee below `Rs 300`, `Rs 0` at/above `Rs 300`).
  - **Duplicate checkout with same idempotency key** (`201` replay with identical `order_no` & no double order creation).
  - **Customer A cannot cancel Customer B order** (`403 FORBIDDEN`) + repeated cancellation idempotency.
  - Staff order lifecycle (`PLACED -> CONFIRMED -> PREPARING -> OUT_FOR_DELIVERY -> DELIVERED`), address GPS validation & ownership isolation, rider assignment & scoped listing.
- `src/__tests__/quick_commerce.test.ts` (**14/14 passed**):
  - Granular quick-commerce transitions (`PICKING`, `PACKING`, `READY_FOR_PICKUP`, `RIDER_ASSIGNED`, `FAILED_DELIVERY`) and rejection of invalid skips (`400 INVALID_STATUS_TRANSITION`).
  - HMAC-SHA256 Delivery OTP generation, AES-256-GCM customer-only OTP encryption/decryption (without `delivery_otp_hash` or `delivery_otp_encrypted` exposure), attempt lockouts (`MAX_DELIVERY_OTP_ATTEMPTS = 5`), and rider/unauthorized-user OTP exclusion.
  - Quicker Platform `/health` metadata verification (`platform: "Quicker"`, `service: "quicker-backend"`, `active_store.id: "YOGESHWARI_MAIN"`).
  - Backward-compatible RBAC aliases + strict `super_admin` `403` isolation.
  - Strict rider isolation (`403 FORBIDDEN` across riders), GPS tracking termination after `DELIVERED` (`400 ORDER_TRACKING_ENDED`), concurrent rider conflict rejection (`409 RIDER_CONFLICT`), cross-customer `getOrderById` `403` block, and stock deduction -> idempotent single stock restoration on cancel.
