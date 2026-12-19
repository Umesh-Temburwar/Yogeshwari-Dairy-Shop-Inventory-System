-- ============================================================================
-- ROLLBACK SCRIPT FOR PHASE 85: QUICK-COMMERCE ECOSYSTEM
-- File: supabase/85_phase85_quick_commerce_ecosystem_rollback.sql
-- ============================================================================
-- Safely reverts Phase 85 additive objects if rollback is ever required.
-- Does NOT drop core ecommerce_orders, products, batches, or sales data.
-- ============================================================================

BEGIN;

-- 1. Restore pre-Phase-85 RLS policies on ecommerce_orders (removes dependency on is_assigned_rider & is_store_operator)
DROP POLICY IF EXISTS "ecommerce_orders_select" ON public.ecommerce_orders;
CREATE POLICY "ecommerce_orders_select"
    ON public.ecommerce_orders FOR SELECT
    USING (
        auth.uid() = customer_id
        OR public.is_dairy_staff()
        OR auth.uid() = assigned_rider_id
        OR auth.role() = 'anon'
    );

DROP POLICY IF EXISTS "ecommerce_orders_update" ON public.ecommerce_orders;
CREATE POLICY "ecommerce_orders_update"
    ON public.ecommerce_orders FOR UPDATE
    USING (
        public.is_dairy_staff()
        OR auth.uid() = assigned_rider_id
    )
    WITH CHECK (
        public.is_dairy_staff()
        OR auth.uid() = assigned_rider_id
    );

-- 2. Drop Phase 85 tables first (removes policies referencing is_store_operator)
DROP TABLE IF EXISTS public.audit_logs CASCADE;
DROP TABLE IF EXISTS public.app_notifications CASCADE;
DROP TABLE IF EXISTS public.rider_cod_settlements CASCADE;
DROP TABLE IF EXISTS public.rider_location_logs CASCADE;

ALTER TABLE public.ecommerce_orders DROP CONSTRAINT IF EXISTS fk_ecommerce_orders_rider_id;
DROP TABLE IF EXISTS public.riders CASCADE;
DROP TABLE IF EXISTS public.delivery_zones CASCADE;

-- 3. Drop Phase 85 helper functions cleanly
DROP FUNCTION IF EXISTS public.fn_transition_ecommerce_order_status(UUID, TEXT, UUID, TEXT, TEXT, TEXT);
DROP FUNCTION IF EXISTS public.fn_expire_stale_stock_reservations();
DROP FUNCTION IF EXISTS public.is_assigned_rider(UUID, UUID) CASCADE;
DROP FUNCTION IF EXISTS public.is_store_operator() CASCADE;

ALTER TABLE public.ecommerce_orders DROP CONSTRAINT IF EXISTS chk_ecommerce_orders_status_v2;
ALTER TABLE public.ecommerce_orders
    DROP COLUMN IF EXISTS store_id,
    DROP COLUMN IF EXISTS rider_id,
    DROP COLUMN IF EXISTS packer_id,
    DROP COLUMN IF EXISTS picking_started_at,
    DROP COLUMN IF EXISTS packed_at,
    DROP COLUMN IF EXISTS ready_for_pickup_at,
    DROP COLUMN IF EXISTS rider_accepted_at,
    DROP COLUMN IF EXISTS delivery_otp_hash,
    DROP COLUMN IF EXISTS delivery_otp_encrypted,
    DROP COLUMN IF EXISTS delivery_otp_expires_at,
    DROP COLUMN IF EXISTS otp_attempt_count,
    DROP COLUMN IF EXISTS failed_reason,
    DROP COLUMN IF EXISTS cod_collected_amount,
    DROP COLUMN IF EXISTS cod_collected_at;

ALTER TABLE public.ecommerce_order_items
    DROP COLUMN IF EXISTS packed_quantity,
    DROP COLUMN IF EXISTS picked_by;

ALTER TABLE public.sales
    DROP COLUMN IF EXISTS ecommerce_order_id;

ALTER TABLE public.profiles
    DROP COLUMN IF EXISTS store_id;

ALTER TABLE public.products
    DROP COLUMN IF EXISTS shelf_location,
    DROP COLUMN IF EXISTS bin_code;

DROP TABLE IF EXISTS public.stores CASCADE;

COMMIT;
