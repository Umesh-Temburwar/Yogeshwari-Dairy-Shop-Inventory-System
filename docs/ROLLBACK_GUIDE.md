# Rollback Guide

1. **Frontend / Backend Code Rollback:** Revert Render (`quicker-backend`) and Vercel (`quicker-store`, `quicker-customer`) deployments to the pre-cutover `main` commits (`fd6258d` for Store/Backend, `105ea07` for Customer).
2. **Database Additive Rollback (`Phase 85`):** Execute [85_phase85_quick_commerce_ecosystem_rollback.sql](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/supabase/85_phase85_quick_commerce_ecosystem_rollback.sql) in Supabase SQL Editor. Restores Phase 79 RLS policies on `ecommerce_orders` and drops Phase 85 additive tables/columns without removing `ecommerce_orders`, `batches`, `products`, or `sales` rows.
3. **Full Recovery (If Production Transactions Occurred After Cutover):** Do **NOT** blindly drop populated Phase 85 tables; use Supabase Dashboard PITR / `pg_restore` onto an isolated staging instance to preserve new order/COD records before merging back.
