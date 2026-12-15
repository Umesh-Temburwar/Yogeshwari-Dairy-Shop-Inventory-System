# Database Backup & Restore Procedure

See [PHASE_1_2_DEPLOYMENT_READINESS.md](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/docs/PHASE_1_2_DEPLOYMENT_READINESS.md) Sections 2–3 and [ROLLBACK_GUIDE.md](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/docs/ROLLBACK_GUIDE.md).

## 1. Pre-Migration Backup (Required Before Production SQL)
1. Create a manual backup snapshot in **Supabase Dashboard -> Database -> Backups**.
2. Export logical custom backup from a host with PostgreSQL tools installed (never commit `.dump` files):
   ```bash
   pg_dump --format=custom --no-owner --no-privileges \
     --dbname="postgresql://postgres.<PROJECT_REF>:<DB_PASSWORD>@aws-0-<REGION>.pooler.supabase.com:5432/postgres" \
     --file="yogeshwari_pre_phase85.dump"
   pg_restore --list yogeshwari_pre_phase85.dump | head -n 30
   ```

## 2. Restore / Rollback Order
- If additive Phase 85 rollback is required before live orders depend on new tables: execute [85_phase85_quick_commerce_ecosystem_rollback.sql](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/supabase/85_phase85_quick_commerce_ecosystem_rollback.sql).
- If full database point-in-time recovery is needed after production writes: restore via Supabase Dashboard PITR / `pg_restore` onto staging first.
