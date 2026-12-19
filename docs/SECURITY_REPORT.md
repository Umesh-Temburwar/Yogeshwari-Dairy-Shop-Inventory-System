# Security Hardening Report

## Verified Controls Across All Four Applications
1. **Service-Role Key Isolation:** `SUPABASE_SERVICE_ROLE_KEY` exists exclusively inside server-side `quicker-backend` (`server/`) — never referenced or bundled in `quicker-store`, `quicker-customer`, `quicker-partner`, or `quicker-control`.
2. **Production Dev-Auth Gate (`ALLOW_DEV_AUTH=false`):** Both `authMiddleware.ts` (`authController.ts`) and `ecommerceService.ts` (`customerRegister`, `customerLogin`) strictly block `dev-token-*` and `@dairy.local` bypasses when `NODE_ENV=production` unless `ALLOW_DEV_AUTH=true`.
3. **Fail-Closed Order Placement:** `createEcommerceOrder()` fails closed cleanly when `isSupabaseConfigured()` is `true` and `fn_create_ecommerce_order_atomic` raises `INSUFFICIENT_STOCK` / error (no silent in-memory mock fallback).
4. **Role-Based Access & Ownership Isolation:**
   - `quicker-customer`: locked to `customer`; `/orders/:id` enforces `customer_id === req.user.id`.
   - `quicker-partner`: strictly requires `delivery_boy`; `/rider/orders/:id/*` enforces assignment ownership.
   - `quicker-control`: strictly requires `super_admin`; customer phones masked (`•••••XXXX`) in directory table; no public Super Admin signup route.
5. **Delivery OTP Security:** HMAC-SHA256 (`delivery_otp_hash`) with rate limiter (`15 req / 5 min`, `5` max attempts) + AES-256-GCM (`delivery_otp_encrypted`) bound with `orderId` AAD. `sanitizeOrderRecord()` strips hashes & ciphertexts from every payload.
6. **PWA Service Workers:** All `sw.js` files cache static/image assets only and explicitly bypass `/api/`, `/rest/v1/`, `/auth/v1/`, `/realtime/v1/`, and payment URLs.

## Open Security Prerequisites
- Run Phase 85 SQL in isolated Supabase staging, then production (drops `auth.role() = 'anon'` `SELECT` on `ecommerce_orders`).
- Set random `DELIVERY_OTP_SECRET` (`openssl rand -hex 32`) and `ALLOW_DEV_AUTH=false` in Render before go-live.
