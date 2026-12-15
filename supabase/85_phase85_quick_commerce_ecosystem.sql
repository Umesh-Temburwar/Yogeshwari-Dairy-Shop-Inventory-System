-- ============================================================================
-- YOGESHWARI DAIRY SHOP ERP & QUICK-COMMERCE ECOSYSTEM
-- PHASE 85: STORE PARTNER LIFECYCLE, RIDER DISPATCH, OTP/COD & SUPER ADMIN FOUNDATION
-- File: supabase/85_phase85_quick_commerce_ecosystem.sql
-- ============================================================================
-- SAFETY NOTICE:
-- - Additive, idempotent, backward-compatible migration for Yogeshwari Dairy Shop.
-- - Preserves all existing data, POS/FEFO logic, and single-Supabase architecture.
-- - Requires explicit operator execution against production Supabase SQL Editor.
-- ============================================================================

BEGIN;

-- ----------------------------------------------------------------------------
-- 1. STORES & DELIVERY SERVICE ZONES (Single-Store Seeded, Multi-Branch Ready)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.stores (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(200) NOT NULL,
    phone VARCHAR(25),
    email VARCHAR(255),
    address TEXT,
    city VARCHAR(100) NOT NULL DEFAULT 'Ambajogai',
    state VARCHAR(100) NOT NULL DEFAULT 'Maharashtra',
    pincode VARCHAR(15) NOT NULL DEFAULT '431517',
    latitude NUMERIC(10, 7) DEFAULT 18.7304,
    longitude NUMERIC(10, 7) DEFAULT 76.3879,
    is_open BOOLEAN NOT NULL DEFAULT TRUE,
    delivery_eta VARCHAR(80) NOT NULL DEFAULT '15-25 mins',
    service_radius_km NUMERIC(6, 2) NOT NULL DEFAULT 8.00 CHECK (service_radius_km > 0),
    min_order_amount NUMERIC(10, 2) NOT NULL DEFAULT 0.00 CHECK (min_order_amount >= 0),
    delivery_fee NUMERIC(10, 2) NOT NULL DEFAULT 30.00 CHECK (delivery_fee >= 0),
    free_delivery_above NUMERIC(10, 2) NOT NULL DEFAULT 300.00 CHECK (free_delivery_above >= 0),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.stores
    ADD COLUMN IF NOT EXISTS code VARCHAR(50),
    ADD COLUMN IF NOT EXISTS name VARCHAR(200),
    ADD COLUMN IF NOT EXISTS phone VARCHAR(25),
    ADD COLUMN IF NOT EXISTS email VARCHAR(255),
    ADD COLUMN IF NOT EXISTS address TEXT,
    ADD COLUMN IF NOT EXISTS city VARCHAR(100) DEFAULT 'Ambajogai',
    ADD COLUMN IF NOT EXISTS state VARCHAR(100) DEFAULT 'Maharashtra',
    ADD COLUMN IF NOT EXISTS pincode VARCHAR(15) DEFAULT '431517',
    ADD COLUMN IF NOT EXISTS latitude NUMERIC(10, 7) DEFAULT 18.7304,
    ADD COLUMN IF NOT EXISTS longitude NUMERIC(10, 7) DEFAULT 76.3879,
    ADD COLUMN IF NOT EXISTS is_open BOOLEAN DEFAULT TRUE,
    ADD COLUMN IF NOT EXISTS delivery_eta VARCHAR(80) DEFAULT '15-25 mins',
    ADD COLUMN IF NOT EXISTS service_radius_km NUMERIC(6, 2) DEFAULT 8.00,
    ADD COLUMN IF NOT EXISTS min_order_amount NUMERIC(10, 2) DEFAULT 0.00,
    ADD COLUMN IF NOT EXISTS delivery_fee NUMERIC(10, 2) DEFAULT 30.00,
    ADD COLUMN IF NOT EXISTS free_delivery_above NUMERIC(10, 2) DEFAULT 300.00,
    ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT TRUE;

CREATE UNIQUE INDEX IF NOT EXISTS idx_stores_code_unique
    ON public.stores (code);

INSERT INTO public.stores (
    code, name, phone, address, city, state, pincode,
    latitude, longitude, is_open, delivery_eta,
    service_radius_km, min_order_amount, delivery_fee, free_delivery_above
) VALUES (
    'YOGESHWARI_MAIN',
    'Yogeshwari Dairy Products',
    '+91 93708 69896',
    'Mandi Bazar, Mangalwar Peth Road, Ambajogai',
    'Ambajogai',
    'Maharashtra',
    '431517',
    18.7304,
    76.3879,
    TRUE,
    '15-25 mins',
    8.00,
    0.00,
    30.00,
    300.00
)
ON CONFLICT (code) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.delivery_zones (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    store_id UUID NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
    pincode VARCHAR(15) NOT NULL,
    zone_name VARCHAR(150) NOT NULL,
    delivery_fee NUMERIC(10, 2) NOT NULL DEFAULT 30.00 CHECK (delivery_fee >= 0),
    min_order_amount NUMERIC(10, 2) NOT NULL DEFAULT 0.00 CHECK (min_order_amount >= 0),
    estimated_mins VARCHAR(50) NOT NULL DEFAULT '15-25 mins',
    is_serviceable BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (store_id, pincode)
);

ALTER TABLE public.delivery_zones
    ADD COLUMN IF NOT EXISTS store_id UUID REFERENCES public.stores(id) ON DELETE CASCADE,
    ADD COLUMN IF NOT EXISTS pincode VARCHAR(15),
    ADD COLUMN IF NOT EXISTS zone_name VARCHAR(150),
    ADD COLUMN IF NOT EXISTS delivery_fee NUMERIC(10, 2) DEFAULT 30.00,
    ADD COLUMN IF NOT EXISTS min_order_amount NUMERIC(10, 2) DEFAULT 0.00,
    ADD COLUMN IF NOT EXISTS estimated_mins VARCHAR(50) DEFAULT '15-25 mins',
    ADD COLUMN IF NOT EXISTS is_serviceable BOOLEAN DEFAULT TRUE;

CREATE UNIQUE INDEX IF NOT EXISTS idx_delivery_zones_store_pincode_unique
    ON public.delivery_zones (store_id, pincode);

CREATE INDEX IF NOT EXISTS idx_delivery_zones_lookup
    ON public.delivery_zones (store_id, pincode)
    WHERE is_serviceable = TRUE;

INSERT INTO public.delivery_zones (store_id, pincode, zone_name, delivery_fee, min_order_amount, estimated_mins, is_serviceable)
SELECT id, '431517', 'Ambajogai Town & Mandi Bazar', 30.00, 0.00, '15-25 mins', TRUE
FROM public.stores
WHERE code = 'YOGESHWARI_MAIN'
ON CONFLICT (store_id, pincode) DO NOTHING;

-- ----------------------------------------------------------------------------
-- 2. DARK-STORE PICKING SHELF HINTS & STORE REFERENCES
-- ----------------------------------------------------------------------------
ALTER TABLE public.products
    ADD COLUMN IF NOT EXISTS shelf_location VARCHAR(60),
    ADD COLUMN IF NOT EXISTS bin_code VARCHAR(40);

ALTER TABLE public.profiles
    ADD COLUMN IF NOT EXISTS auth_user_id UUID,
    ADD COLUMN IF NOT EXISTS store_id UUID REFERENCES public.stores(id) ON DELETE SET NULL;

-- Expand profiles_role_check safely (preserves 'Owner' and 'Admin' while allowing quick-commerce roles)
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_role_check;
ALTER TABLE public.profiles
    ADD CONSTRAINT profiles_role_check CHECK (
        role IN (
            'Owner', 'Admin', 'Manager', 'Cashier',
            'super_admin', 'store_admin', 'store_manager',
            'inventory_staff', 'packer', 'owner', 'admin',
            'manager', 'cashier', 'delivery_boy', 'customer'
        )
    );

-- Align default city/pincode for future customer addresses with Yogeshwari Main Store (Ambajogai - 431517)
ALTER TABLE public.customer_addresses
    ALTER COLUMN city SET DEFAULT 'Ambajogai',
    ALTER COLUMN pincode SET DEFAULT '431517';

ALTER TABLE public.sales
    ADD COLUMN IF NOT EXISTS ecommerce_order_id UUID REFERENCES public.ecommerce_orders(id) ON DELETE SET NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_sales_ecommerce_order_unique
    ON public.sales (ecommerce_order_id)
    WHERE ecommerce_order_id IS NOT NULL;

ALTER TABLE public.ecommerce_order_items
    ADD COLUMN IF NOT EXISTS packed_quantity NUMERIC(12, 2) NOT NULL DEFAULT 0.00 CHECK (packed_quantity >= 0),
    ADD COLUMN IF NOT EXISTS picked_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL;

-- ----------------------------------------------------------------------------
-- 3. EXPAND E-COMMERCE ORDER LIFECYCLE, PICKING, DELIVERY OTP & COD FIELDS
-- ----------------------------------------------------------------------------
ALTER TABLE public.ecommerce_orders
    ADD COLUMN IF NOT EXISTS store_id UUID REFERENCES public.stores(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS rider_id UUID,
    ADD COLUMN IF NOT EXISTS packer_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS picking_started_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS packed_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS ready_for_pickup_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS rider_accepted_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS delivery_otp_hash TEXT,
    ADD COLUMN IF NOT EXISTS delivery_otp_encrypted TEXT,
    ADD COLUMN IF NOT EXISTS delivery_otp_expires_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS otp_attempt_count INTEGER NOT NULL DEFAULT 0 CHECK (otp_attempt_count >= 0),
    ADD COLUMN IF NOT EXISTS failed_reason TEXT,
    ADD COLUMN IF NOT EXISTS cod_collected_amount NUMERIC(12, 2) CHECK (cod_collected_amount IS NULL OR cod_collected_amount >= 0),
    ADD COLUMN IF NOT EXISTS cod_collected_at TIMESTAMPTZ;

-- Drop any existing order_status CHECK constraint dynamically (preserving backward compatibility)
DO $$
DECLARE
    con_rec RECORD;
BEGIN
    FOR con_rec IN
        SELECT c.conname
        FROM pg_constraint c
        JOIN pg_class t ON c.conrelid = t.oid
        JOIN pg_namespace n ON t.relnamespace = n.oid
        WHERE n.nspname = 'public'
          AND t.relname = 'ecommerce_orders'
          AND c.contype = 'c'
          AND pg_get_constraintdef(c.oid) ILIKE '%order_status%'
    LOOP
        EXECUTE format('ALTER TABLE public.ecommerce_orders DROP CONSTRAINT IF EXISTS %I', con_rec.conname);
    END LOOP;
END $$;

ALTER TABLE public.ecommerce_orders
    ADD CONSTRAINT chk_ecommerce_orders_status_v2 CHECK (
        order_status IN (
            'PLACED',
            'CONFIRMED',
            'PREPARING',          -- Legacy alias preserved for backward compatibility
            'PICKING',
            'PACKING',
            'READY_FOR_PICKUP',
            'RIDER_ASSIGNED',
            'OUT_FOR_DELIVERY',
            'DELIVERED',
            'FAILED_DELIVERY',
            'CANCELLED',
            'REJECTED'
        )
    );

-- Backfill store_id on existing orders/profiles to Yogeshwari Main Store
UPDATE public.ecommerce_orders
SET store_id = (SELECT id FROM public.stores WHERE code = 'YOGESHWARI_MAIN' LIMIT 1)
WHERE store_id IS NULL;

UPDATE public.profiles
SET store_id = (SELECT id FROM public.stores WHERE code = 'YOGESHWARI_MAIN' LIMIT 1)
WHERE store_id IS NULL;

CREATE INDEX IF NOT EXISTS idx_ecommerce_orders_store_status
    ON public.ecommerce_orders (store_id, order_status, created_at DESC);

-- ----------------------------------------------------------------------------
-- 4. RIDERS, LIVE LOCATIONS & COD CASH SETTLEMENTS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.riders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    profile_id UUID UNIQUE REFERENCES public.profiles(id) ON DELETE SET NULL,
    auth_user_id UUID UNIQUE,
    store_id UUID NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
    full_name VARCHAR(150) NOT NULL,
    phone VARCHAR(25) NOT NULL,
    vehicle_no VARCHAR(50),
    vehicle_type VARCHAR(50) NOT NULL DEFAULT 'Two-Wheeler',
    duty_status VARCHAR(20) NOT NULL DEFAULT 'OFFLINE' CHECK (duty_status IN ('ONLINE', 'BUSY', 'OFFLINE')),
    is_verified BOOLEAN NOT NULL DEFAULT TRUE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    current_lat NUMERIC(10, 7),
    current_lng NUMERIC(10, 7),
    last_location_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Defensive column additions if an earlier public.riders table already existed
ALTER TABLE public.riders
    ADD COLUMN IF NOT EXISTS profile_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS auth_user_id UUID,
    ADD COLUMN IF NOT EXISTS store_id UUID REFERENCES public.stores(id) ON DELETE CASCADE,
    ADD COLUMN IF NOT EXISTS full_name VARCHAR(150),
    ADD COLUMN IF NOT EXISTS phone VARCHAR(25),
    ADD COLUMN IF NOT EXISTS vehicle_no VARCHAR(50),
    ADD COLUMN IF NOT EXISTS vehicle_type VARCHAR(50) DEFAULT 'Two-Wheeler',
    ADD COLUMN IF NOT EXISTS duty_status VARCHAR(20) DEFAULT 'OFFLINE',
    ADD COLUMN IF NOT EXISTS is_verified BOOLEAN DEFAULT TRUE,
    ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT TRUE,
    ADD COLUMN IF NOT EXISTS current_lat NUMERIC(10, 7),
    ADD COLUMN IF NOT EXISTS current_lng NUMERIC(10, 7),
    ADD COLUMN IF NOT EXISTS last_location_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW(),
    ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

CREATE UNIQUE INDEX IF NOT EXISTS idx_riders_auth_user_unique
    ON public.riders (auth_user_id)
    WHERE auth_user_id IS NOT NULL;

UPDATE public.riders
SET store_id = (SELECT id FROM public.stores WHERE code = 'YOGESHWARI_MAIN' LIMIT 1)
WHERE store_id IS NULL;

-- Link ecommerce_orders.rider_id cleanly to public.riders(id) without breaking assigned_rider_id -> profiles(id)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'fk_ecommerce_orders_rider_id'
          AND conrelid = 'public.ecommerce_orders'::regclass
    ) THEN
        ALTER TABLE public.ecommerce_orders
            ADD CONSTRAINT fk_ecommerce_orders_rider_id
            FOREIGN KEY (rider_id) REFERENCES public.riders(id) ON DELETE SET NULL;
    END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_ecommerce_orders_rider_id
    ON public.ecommerce_orders (rider_id, order_status)
    WHERE rider_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_riders_store_duty
    ON public.riders (store_id, duty_status)
    WHERE is_active = TRUE;

INSERT INTO public.riders (store_id, full_name, phone, vehicle_no, vehicle_type, duty_status, is_verified, is_active)
SELECT id, 'Sunil Rao', '+91 98765 43210', 'MH-31-DY-1008', 'Two-Wheeler', 'ONLINE', TRUE, TRUE
FROM public.stores WHERE code = 'YOGESHWARI_MAIN'
AND NOT EXISTS (SELECT 1 FROM public.riders WHERE phone = '+91 98765 43210');

INSERT INTO public.riders (store_id, full_name, phone, vehicle_no, vehicle_type, duty_status, is_verified, is_active)
SELECT id, 'Ganesh Pawar', '+91 94221 88990', 'MH-44-AB-2020', 'Two-Wheeler', 'ONLINE', TRUE, TRUE
FROM public.stores WHERE code = 'YOGESHWARI_MAIN'
AND NOT EXISTS (SELECT 1 FROM public.riders WHERE phone = '+91 94221 88990');

CREATE TABLE IF NOT EXISTS public.rider_location_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    rider_id UUID NOT NULL REFERENCES public.riders(id) ON DELETE CASCADE,
    order_id UUID REFERENCES public.ecommerce_orders(id) ON DELETE CASCADE,
    latitude NUMERIC(10, 7) NOT NULL CHECK (latitude >= -90 AND latitude <= 90),
    longitude NUMERIC(10, 7) NOT NULL CHECK (longitude >= -180 AND longitude <= 180),
    speed NUMERIC(6, 2),
    recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.rider_location_logs
    ADD COLUMN IF NOT EXISTS rider_id UUID REFERENCES public.riders(id) ON DELETE CASCADE,
    ADD COLUMN IF NOT EXISTS order_id UUID REFERENCES public.ecommerce_orders(id) ON DELETE CASCADE,
    ADD COLUMN IF NOT EXISTS latitude NUMERIC(10, 7),
    ADD COLUMN IF NOT EXISTS longitude NUMERIC(10, 7),
    ADD COLUMN IF NOT EXISTS speed NUMERIC(6, 2),
    ADD COLUMN IF NOT EXISTS recorded_at TIMESTAMPTZ DEFAULT NOW();

CREATE INDEX IF NOT EXISTS idx_rider_location_order_time
    ON public.rider_location_logs (order_id, recorded_at DESC)
    WHERE order_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS public.rider_cod_settlements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    rider_id UUID NOT NULL REFERENCES public.riders(id) ON DELETE RESTRICT,
    store_id UUID NOT NULL REFERENCES public.stores(id) ON DELETE RESTRICT,
    order_ids UUID[] NOT NULL DEFAULT '{}',
    total_cash_collected NUMERIC(12, 2) NOT NULL CHECK (total_cash_collected >= 0),
    settled_amount NUMERIC(12, 2) NOT NULL CHECK (settled_amount >= 0),
    settled_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    settlement_status VARCHAR(30) NOT NULL DEFAULT 'PENDING' CHECK (settlement_status IN ('PENDING', 'SETTLED', 'DISPUTED')),
    notes TEXT,
    settled_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.rider_cod_settlements
    ADD COLUMN IF NOT EXISTS rider_id UUID REFERENCES public.riders(id) ON DELETE RESTRICT,
    ADD COLUMN IF NOT EXISTS store_id UUID REFERENCES public.stores(id) ON DELETE RESTRICT,
    ADD COLUMN IF NOT EXISTS order_ids UUID[] DEFAULT '{}',
    ADD COLUMN IF NOT EXISTS total_cash_collected NUMERIC(12, 2) DEFAULT 0,
    ADD COLUMN IF NOT EXISTS settled_amount NUMERIC(12, 2) DEFAULT 0,
    ADD COLUMN IF NOT EXISTS settled_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS settlement_status VARCHAR(30) DEFAULT 'PENDING',
    ADD COLUMN IF NOT EXISTS notes TEXT,
    ADD COLUMN IF NOT EXISTS settled_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();

CREATE INDEX IF NOT EXISTS idx_cod_settlements_rider_status
    ON public.rider_cod_settlements (rider_id, settlement_status, created_at DESC);

-- ----------------------------------------------------------------------------
-- 5. APP NOTIFICATIONS & CENTRALIZED AUDIT LOGS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.app_notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    store_id UUID REFERENCES public.stores(id) ON DELETE CASCADE,
    user_id UUID,
    target_role VARCHAR(40),
    type VARCHAR(60) NOT NULL,
    title VARCHAR(255) NOT NULL,
    body TEXT NOT NULL,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.app_notifications
    ADD COLUMN IF NOT EXISTS store_id UUID REFERENCES public.stores(id) ON DELETE CASCADE,
    ADD COLUMN IF NOT EXISTS user_id UUID,
    ADD COLUMN IF NOT EXISTS target_role VARCHAR(40),
    ADD COLUMN IF NOT EXISTS type VARCHAR(60),
    ADD COLUMN IF NOT EXISTS title VARCHAR(255),
    ADD COLUMN IF NOT EXISTS body TEXT,
    ADD COLUMN IF NOT EXISTS metadata JSONB DEFAULT '{}'::jsonb,
    ADD COLUMN IF NOT EXISTS is_read BOOLEAN DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();

CREATE INDEX IF NOT EXISTS idx_app_notifications_unread
    ON public.app_notifications (user_id, is_read, created_at DESC);

CREATE TABLE IF NOT EXISTS public.audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    store_id UUID REFERENCES public.stores(id) ON DELETE SET NULL,
    actor_id UUID,
    actor_role VARCHAR(50),
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(80) NOT NULL,
    entity_id VARCHAR(120),
    old_data JSONB,
    new_data JSONB,
    ip_address VARCHAR(64),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.audit_logs
    ADD COLUMN IF NOT EXISTS store_id UUID REFERENCES public.stores(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS actor_id UUID,
    ADD COLUMN IF NOT EXISTS actor_role VARCHAR(50),
    ADD COLUMN IF NOT EXISTS action VARCHAR(100),
    ADD COLUMN IF NOT EXISTS entity_type VARCHAR(80),
    ADD COLUMN IF NOT EXISTS entity_id VARCHAR(120),
    ADD COLUMN IF NOT EXISTS old_data JSONB,
    ADD COLUMN IF NOT EXISTS new_data JSONB,
    ADD COLUMN IF NOT EXISTS ip_address VARCHAR(64),
    ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();

CREATE INDEX IF NOT EXISTS idx_audit_logs_entity_time
    ON public.audit_logs (entity_type, entity_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_stock_reservations_active_expiry
    ON public.stock_reservations (expires_at)
    WHERE status = 'ACTIVE';

-- ----------------------------------------------------------------------------
-- 6. SECURITY HELPERS, RESERVATION EXPIRY & ORDER STATE-MACHINE RPC
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_store_operator()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SET search_path = public, pg_temp
AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.profiles
        WHERE (id = auth.uid() OR auth_user_id = auth.uid())
          AND lower(replace(role, ' ', '_')) IN (
              'super_admin', 'owner', 'admin', 'store_admin',
              'store_manager', 'manager', 'inventory_staff', 'cashier', 'packer'
          )
          AND is_active = TRUE
    );
$$;

CREATE OR REPLACE FUNCTION public.is_dairy_staff()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SET search_path = public, pg_temp
AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.profiles
        WHERE (id = auth.uid() OR auth_user_id = auth.uid())
          AND lower(replace(role, ' ', '_')) IN (
              'super_admin', 'owner', 'admin', 'store_admin',
              'store_manager', 'manager', 'inventory_staff', 'cashier', 'packer', 'delivery_boy'
          )
          AND is_active = TRUE
    );
$$;

CREATE OR REPLACE FUNCTION public.is_assigned_rider(p_assigned_profile_id UUID, p_rider_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SET search_path = public, pg_temp
AS $$
    SELECT (
        p_assigned_profile_id = auth.uid()
        OR EXISTS (
            SELECT 1 FROM public.riders r
            WHERE r.id = p_rider_id
              AND (r.profile_id = auth.uid() OR r.auth_user_id = auth.uid())
              AND r.is_active = TRUE
        )
    );
$$;

CREATE OR REPLACE FUNCTION public.fn_expire_stale_stock_reservations()
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_count INTEGER;
BEGIN
    UPDATE public.stock_reservations
    SET status = 'EXPIRED',
        updated_at = NOW()
    WHERE status = 'ACTIVE'
      AND expires_at <= NOW();

    GET DIAGNOSTICS v_count = ROW_COUNT;
    RETURN v_count;
END;
$$;

CREATE OR REPLACE FUNCTION public.fn_transition_ecommerce_order_status(
    p_order_id UUID,
    p_next_status TEXT,
    p_actor_id UUID DEFAULT NULL,
    p_actor_name TEXT DEFAULT 'Store Staff',
    p_notes TEXT DEFAULT NULL,
    p_reason TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_order RECORD;
    v_allowed BOOLEAN := FALSE;
BEGIN
    SELECT * INTO v_order
    FROM public.ecommerce_orders
    WHERE id = p_order_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Order % not found.', p_order_id;
    END IF;

    IF v_order.order_status = p_next_status THEN
        RETURN jsonb_build_object(
            'success', true,
            'order_id', v_order.id,
            'order_status', v_order.order_status,
            'is_idempotent', true
        );
    END IF;

    -- Allowed forward & operational transitions (backward-compatible with PREPARING)
    v_allowed := CASE v_order.order_status
        WHEN 'PLACED' THEN p_next_status IN ('CONFIRMED', 'PICKING', 'PREPARING', 'REJECTED', 'CANCELLED')
        WHEN 'CONFIRMED' THEN p_next_status IN ('PICKING', 'PACKING', 'PREPARING', 'READY_FOR_PICKUP', 'RIDER_ASSIGNED', 'OUT_FOR_DELIVERY', 'CANCELLED', 'REJECTED')
        WHEN 'PICKING' THEN p_next_status IN ('PACKING', 'PREPARING', 'READY_FOR_PICKUP', 'CANCELLED')
        WHEN 'PACKING' THEN p_next_status IN ('READY_FOR_PICKUP', 'PREPARING', 'RIDER_ASSIGNED', 'OUT_FOR_DELIVERY', 'CANCELLED')
        WHEN 'PREPARING' THEN p_next_status IN ('PACKING', 'READY_FOR_PICKUP', 'RIDER_ASSIGNED', 'OUT_FOR_DELIVERY', 'CANCELLED')
        WHEN 'READY_FOR_PICKUP' THEN p_next_status IN ('RIDER_ASSIGNED', 'OUT_FOR_DELIVERY', 'CANCELLED')
        WHEN 'RIDER_ASSIGNED' THEN p_next_status IN ('OUT_FOR_DELIVERY', 'READY_FOR_PICKUP', 'CANCELLED')
        WHEN 'OUT_FOR_DELIVERY' THEN p_next_status IN ('DELIVERED', 'FAILED_DELIVERY', 'CANCELLED')
        WHEN 'FAILED_DELIVERY' THEN p_next_status IN ('READY_FOR_PICKUP', 'RIDER_ASSIGNED', 'OUT_FOR_DELIVERY', 'CANCELLED')
        ELSE FALSE
    END;

    IF NOT v_allowed THEN
        RAISE EXCEPTION 'INVALID_TRANSITION: Cannot transition order % from % to %.',
            v_order.order_no, v_order.order_status, p_next_status;
    END IF;

    UPDATE public.ecommerce_orders
    SET order_status = p_next_status,
        confirmed_at = CASE WHEN p_next_status = 'CONFIRMED' AND confirmed_at IS NULL THEN NOW() ELSE confirmed_at END,
        picking_started_at = CASE WHEN p_next_status = 'PICKING' AND picking_started_at IS NULL THEN NOW() ELSE picking_started_at END,
        packed_at = CASE WHEN p_next_status IN ('PACKING', 'READY_FOR_PICKUP') AND packed_at IS NULL THEN NOW() ELSE packed_at END,
        ready_for_pickup_at = CASE WHEN p_next_status = 'READY_FOR_PICKUP' AND ready_for_pickup_at IS NULL THEN NOW() ELSE ready_for_pickup_at END,
        dispatched_at = CASE WHEN p_next_status = 'OUT_FOR_DELIVERY' AND dispatched_at IS NULL THEN NOW() ELSE dispatched_at END,
        delivered_at = CASE WHEN p_next_status = 'DELIVERED' AND delivered_at IS NULL THEN NOW() ELSE delivered_at END,
        payment_status = CASE WHEN p_next_status = 'DELIVERED' THEN 'PAID' ELSE payment_status END,
        rejection_reason = CASE WHEN p_next_status = 'REJECTED' THEN COALESCE(p_reason, rejection_reason, 'Rejected by store') ELSE rejection_reason END,
        failed_reason = CASE WHEN p_next_status = 'FAILED_DELIVERY' THEN COALESCE(p_reason, failed_reason, 'Delivery failed') ELSE failed_reason END,
        delivery_notes = COALESCE(p_notes, delivery_notes),
        updated_at = NOW()
    WHERE id = p_order_id;

    INSERT INTO public.ecommerce_order_status_history (order_id, from_status, to_status, notes, changed_by)
    VALUES (p_order_id, v_order.order_status, p_next_status, COALESCE(p_reason, p_notes), p_actor_name);

    INSERT INTO public.audit_logs (store_id, actor_id, actor_role, action, entity_type, entity_id, old_data, new_data)
    VALUES (
        v_order.store_id,
        p_actor_id,
        'staff',
        'ORDER_STATUS_TRANSITION',
        'ecommerce_orders',
        p_order_id::text,
        jsonb_build_object('order_status', v_order.order_status),
        jsonb_build_object('order_status', p_next_status, 'notes', p_notes, 'reason', p_reason)
    );

    RETURN jsonb_build_object(
        'success', true,
        'order_id', v_order.id,
        'from_status', v_order.order_status,
        'order_status', p_next_status,
        'is_idempotent', false
    );
END;
$$;

-- ----------------------------------------------------------------------------
-- 7. HARDENED ROW LEVEL SECURITY POLICIES (Remove anon SELECT PII exposure)
-- ----------------------------------------------------------------------------
ALTER TABLE public.stores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.delivery_zones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.riders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rider_location_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rider_cod_settlements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.app_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Stores & Delivery Zones: public can read active settings; store operators manage
DROP POLICY IF EXISTS "stores_public_select" ON public.stores;
CREATE POLICY "stores_public_select" ON public.stores FOR SELECT USING (is_active = TRUE);

DROP POLICY IF EXISTS "stores_operator_all" ON public.stores;
CREATE POLICY "stores_operator_all" ON public.stores FOR ALL TO authenticated
    USING (public.is_store_operator()) WITH CHECK (public.is_store_operator());

DROP POLICY IF EXISTS "delivery_zones_public_select" ON public.delivery_zones;
CREATE POLICY "delivery_zones_public_select" ON public.delivery_zones FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "delivery_zones_operator_all" ON public.delivery_zones;
CREATE POLICY "delivery_zones_operator_all" ON public.delivery_zones FOR ALL TO authenticated
    USING (public.is_store_operator()) WITH CHECK (public.is_store_operator());

-- Riders: store operators view/manage; riders view/update their own profile
DROP POLICY IF EXISTS "riders_select" ON public.riders;
CREATE POLICY "riders_select" ON public.riders FOR SELECT TO authenticated
    USING (profile_id = auth.uid() OR public.is_store_operator());

DROP POLICY IF EXISTS "riders_operator_manage" ON public.riders;
CREATE POLICY "riders_operator_manage" ON public.riders FOR ALL TO authenticated
    USING (public.is_store_operator()) WITH CHECK (public.is_store_operator());

DROP POLICY IF EXISTS "riders_self_duty_update" ON public.riders;
CREATE POLICY "riders_self_duty_update" ON public.riders FOR UPDATE TO authenticated
    USING (profile_id = auth.uid()) WITH CHECK (profile_id = auth.uid());

-- Rider Location Logs: customer of active order + assigned rider + store operators
DROP POLICY IF EXISTS "rider_location_select" ON public.rider_location_logs;
CREATE POLICY "rider_location_select" ON public.rider_location_logs FOR SELECT TO authenticated
    USING (
        public.is_store_operator()
        OR EXISTS (SELECT 1 FROM public.riders r WHERE r.id = rider_id AND r.profile_id = auth.uid())
        OR EXISTS (SELECT 1 FROM public.ecommerce_orders o WHERE o.id = order_id AND o.customer_id = auth.uid())
    );

DROP POLICY IF EXISTS "rider_location_insert" ON public.rider_location_logs;
CREATE POLICY "rider_location_insert" ON public.rider_location_logs FOR INSERT TO authenticated
    WITH CHECK (
        public.is_store_operator()
        OR EXISTS (SELECT 1 FROM public.riders r WHERE r.id = rider_id AND r.profile_id = auth.uid())
    );

-- Rider COD Settlements
DROP POLICY IF EXISTS "cod_settlements_select" ON public.rider_cod_settlements;
CREATE POLICY "cod_settlements_select" ON public.rider_cod_settlements FOR SELECT TO authenticated
    USING (
        public.is_store_operator()
        OR EXISTS (SELECT 1 FROM public.riders r WHERE r.id = rider_id AND r.profile_id = auth.uid())
    );

DROP POLICY IF EXISTS "cod_settlements_operator_manage" ON public.rider_cod_settlements;
CREATE POLICY "cod_settlements_operator_manage" ON public.rider_cod_settlements FOR ALL TO authenticated
    USING (public.is_store_operator()) WITH CHECK (public.is_store_operator());

-- Notifications & Audit Logs
DROP POLICY IF EXISTS "app_notifications_select" ON public.app_notifications;
CREATE POLICY "app_notifications_select" ON public.app_notifications FOR SELECT TO authenticated
    USING (user_id = auth.uid() OR public.is_store_operator());

DROP POLICY IF EXISTS "app_notifications_update_self" ON public.app_notifications;
CREATE POLICY "app_notifications_update_self" ON public.app_notifications FOR UPDATE TO authenticated
    USING (user_id = auth.uid() OR public.is_store_operator())
    WITH CHECK (user_id = auth.uid() OR public.is_store_operator());

DROP POLICY IF EXISTS "audit_logs_operator_select" ON public.audit_logs;
CREATE POLICY "audit_logs_operator_select" ON public.audit_logs FOR SELECT TO authenticated
    USING (public.is_store_operator());

-- Harden ecommerce_orders RLS: remove public anon read of customer phone & addresses
DROP POLICY IF EXISTS "ecommerce_orders_select" ON public.ecommerce_orders;
CREATE POLICY "ecommerce_orders_select"
    ON public.ecommerce_orders FOR SELECT TO authenticated
    USING (
        auth.uid() = customer_id
        OR public.is_assigned_rider(assigned_rider_id, rider_id)
        OR public.is_store_operator()
    );

DROP POLICY IF EXISTS "ecommerce_orders_update" ON public.ecommerce_orders;
CREATE POLICY "ecommerce_orders_update"
    ON public.ecommerce_orders FOR UPDATE TO authenticated
    USING (public.is_store_operator() OR public.is_assigned_rider(assigned_rider_id, rider_id))
    WITH CHECK (public.is_store_operator() OR public.is_assigned_rider(assigned_rider_id, rider_id));

REVOKE ALL ON FUNCTION public.is_store_operator FROM PUBLIC;
REVOKE ALL ON FUNCTION public.is_assigned_rider FROM PUBLIC;
REVOKE ALL ON FUNCTION public.fn_expire_stale_stock_reservations FROM PUBLIC;
REVOKE ALL ON FUNCTION public.fn_transition_ecommerce_order_status FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.is_store_operator TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.is_assigned_rider TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.fn_expire_stale_stock_reservations TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.fn_transition_ecommerce_order_status TO authenticated, service_role;

-- ----------------------------------------------------------------------------
-- 8. REALTIME PUBLICATIONS FOR QUICK-COMMERCE SYNC
-- ----------------------------------------------------------------------------
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
        IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND tablename = 'riders') THEN
            ALTER PUBLICATION supabase_realtime ADD TABLE public.riders;
        END IF;
        IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND tablename = 'rider_location_logs') THEN
            ALTER PUBLICATION supabase_realtime ADD TABLE public.rider_location_logs;
        END IF;
        IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND tablename = 'delivery_zones') THEN
            ALTER PUBLICATION supabase_realtime ADD TABLE public.delivery_zones;
        END IF;
        IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND tablename = 'app_notifications') THEN
            ALTER PUBLICATION supabase_realtime ADD TABLE public.app_notifications;
        END IF;
    END IF;
EXCEPTION
    WHEN OTHERS THEN NULL;
END $$;

COMMIT;
