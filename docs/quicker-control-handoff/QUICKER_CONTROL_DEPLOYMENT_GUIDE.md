# Quicker Control — Independent Deployment & Integration Guide

## 1. Local Setup in New Antigravity Workspace (`quicker-control`)
1. Copy the handoff prompt & docs into your new `quicker-control` workspace.
2. Scaffold Vite + React + Strict TypeScript + Tailwind + dependencies (`QUICKER_CONTROL_MASTER_PROMPT.md` §5).
3. Create `.env.example` (never commit `.env.local`):
   ```env
   VITE_API_BASE_URL=https://yogeshwari-dairy-shop-inventory-system.onrender.com/api/v1
   VITE_SUPABASE_URL=https://pfamoxreojbejufwhgiu.supabase.co
   VITE_SUPABASE_ANON_KEY=<your-public-supabase-anon-key>
   VITE_APP_NAME=Quicker Control
   ```
4. For local integration against the existing backend on your machine: set `VITE_API_BASE_URL=http://localhost:5000/api/v1`.

## 2. GitHub & Vercel Deployment (Independent Frontend)
1. Initialize dedicated Git repository `quicker-control` (`git init`, branch `main` / feature branches).
2. Add `vercel.json` with SPA fallback rewrite:
   ```json
   {
     "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
   }
   ```
3. Import `quicker-control` into Vercel:
   - Framework Preset: `Vite`
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Add `VITE_API_BASE_URL`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` in Vercel Environment Variables.
4. **Do NOT deploy a second backend or second Supabase DB.**

## 3. Coordinate Backend & Supabase Before Production Go-Live
1. **Supabase (`pfamoxreojbejufwhgiu`):** Backup DB, verify & apply `supabase/85_phase85_quick_commerce_ecosystem.sql` (required for `stores`, `riders`, `rider_cod_settlements`, `audit_logs`, `app_notifications`), and add Vercel preview/production URLs under Supabase **Auth -> URL Configuration -> Redirect URLs**.
2. **Render (`quicker-backend`):** Once `quicker-control` has its real Vercel URL, set `SUPER_ADMIN_APP_URL=https://<your-quicker-control-domain>` (plus `ALLOW_DEV_AUTH=false` & `DELIVERY_OTP_SECRET`) in Render Environment Variables so production CORS (`server/src/index.ts`) explicitly trusts it.

## 4. Post-Deployment Smoke Tests
1. Confirm unauthenticated `https://<control-url>/overview` redirects cleanly to `/login`.
2. Sign in with an unauthorized `customer` or `owner` account -> confirm access is rejected cleanly and `GET /api/v1/super-admin/stores` returns `403`.
3. Sign in with a verified `super_admin` account -> confirm `/health` connected, Overview KPIs render real counts (zero fake fallbacks), Store status (`YOGESHWARI_MAIN`), Riders, Audit Logs, and Orders load cleanly.
