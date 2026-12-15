# Database Migration Report (Phase 85)

- **Forward Script:** [85_phase85_quick_commerce_ecosystem.sql](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/supabase/85_phase85_quick_commerce_ecosystem.sql)
- **Rollback Script:** [85_phase85_quick_commerce_ecosystem_rollback.sql](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/supabase/85_phase85_quick_commerce_ecosystem_rollback.sql)
- **Execution Status:** **BLOCKED locally** (no `psql`, `pg_dump`, `docker`, or `podman` on workstation; production untouched pending approval).
- **Static Audit Fixes Applied:**
  1. Defensive `ADD COLUMN IF NOT EXISTS` added across `stores`, `delivery_zones`, `profiles`, `riders`, `rider_location_logs`, `rider_cod_settlements`, `app_notifications`, `audit_logs` (`80e5781`).
  2. Rollback order fixed (`a779e6c`) to restore Phase 79 RLS policies (`ecommerce_orders_select`, `ecommerce_orders_update`) prior to dropping helper functions `is_assigned_rider()` / `is_store_operator()`.
  3. Removed `auth.role() = 'anon'` from `ecommerce_orders_select` and `ecommerce_orders_update`.
- **Mandatory Next Step:** Run Phase 85 + rollback inside an isolated Supabase staging branch first before production execution.
