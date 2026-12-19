# Ecosystem Environment Setup

Never commit real `.env` / `.env.local` files or service-role keys.

| App | Required Variables (Placeholders in Each Repo's `.env.example`) |
| :--- | :--- |
| **Quicker Backend** (`server/`) | `PORT=5000`, `NODE_ENV`, `ALLOW_DEV_AUTH=false`, `DELIVERY_OTP_SECRET`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `CLIENT_URL=https://yogeshwari-dairy-shop.vercel.app`, `CUSTOMER_APP_URL` / `RIDER_APP_URL` / `SUPER_ADMIN_APP_URL` (leave blank until live) |
| **Quicker Store** | `VITE_API_BASE_URL`, `VITE_BACKEND_URL`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_ENABLE_GUEST_MODE=false`, `VITE_ENABLE_REGISTRATION=false` |
| **Quicker Customer** | `VITE_USE_MOCK_API=false`, `VITE_API_BASE_URL`, `VITE_BACKEND_URL`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_ACTIVE_STORE_CODE=YOGESHWARI_MAIN` |
| **Quicker Partner** | `VITE_API_BASE_URL`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_ACTIVE_STORE_NAME=Yogeshwari Dairy Products`, `VITE_GPS_INTERVAL_MS=10000` |
| **Quicker Control** | `VITE_API_BASE_URL`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` |
