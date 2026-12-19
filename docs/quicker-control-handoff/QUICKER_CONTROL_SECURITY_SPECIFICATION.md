# Quicker Control — Security Architecture & Privacy Specification

## 1. Authentication & Role Enforcement
- **Login Mechanism:** `POST /api/v1/auth/login` (verified via Supabase Auth `signInWithPassword` in `quicker-backend`) returns a short-lived Supabase JWT access token + `user.role`.
- **Mandatory Double Guard:**
  1. **Frontend Gate (`ProtectedRoute`):** Rejects any user where `normalizeRole(user.role) !== 'super_admin'` or account is inactive (`403` Unauthorized page with immediate sign-out).
  2. **Backend Gate:** Every `/api/v1/super-admin/*` route enforces `authMiddleware` + `requireRole('super_admin')` (`rbacMiddleware.ts` — `owner`, `admin`, `store_admin`, `manager`, `cashier`, `delivery_boy`, `customer` receive `403 FORBIDDEN`).
- **Admin Provisioning Security:**
  - Public signup for `super_admin` is **prohibited** (`/auth/register` rejects `super_admin` in Zod `registerSchema`).
  - Accounts are promoted exclusively via controlled SQL Editor access (`UPDATE public.profiles SET role = 'super_admin' WHERE email = '...';`).
  - Optional MFA relies on enabling Supabase Auth TOTP/MFA in Supabase project settings.

## 2. Frontend Credential & Data Privacy Rules
- **NEVER Bundle Privileged Secrets:** No `SUPABASE_SERVICE_ROLE_KEY`, DB connection strings, or `DELIVERY_OTP_SECRET` in `quicker-control` env vars or code. Only `VITE_API_BASE_URL`, `VITE_SUPABASE_URL`, and `VITE_SUPABASE_ANON_KEY` are permitted.
- **Customer PII Minimization:**
  - Mask customer phones by default in Customers tables (`•••••XXXX`) unless an explicit authorized reveal toggle logs/handles support lookup.
  - Fleet Map renders Yogeshwari Store (`18.7304, 76.3879`) and active riders (`riders.current_lat/lng`) — **never** bulk historical customer home coordinates.
- **Delivery OTP Confidentiality:** Super Admin does not receive `delivery_otp_hash`, `delivery_otp_encrypted`, or plaintext customer `delivery_otp`.
- **Service Worker & Cache Isolation:** Static/image assets only; `/api/`, `/auth/v1/`, `/rest/v1/`, and `/realtime/v1/` are strictly `network-only`.
- **Dev Auth Blocked in Production:** Render production requires `ALLOW_DEV_AUTH=false`; `dev-token-*` headers must always return `401` in production.
