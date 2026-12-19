# Local Development Guide (`quicker-ecosystem`)

Run from `D:\Projects\quicker-ecosystem`:

1. **Initial Setup & Env Template Check:**
   ```powershell
   npm run setup
   ```
   Populate real non-production/dev Supabase URL & Anon Key into each created `.env.local` (and `server/.env`).
2. **Start All Five Services Together (`5000`, `5173`, `5174`, `5175`, `5176`):**
   ```powershell
   npm run dev
   ```
3. **Check Status / Stop Cleanly:**
   ```powershell
   npm run status
   npm run stop
   ```
4. **Verify Typechecks, Tests & Production Builds:**
   ```powershell
   npm run verify:all
   ```
