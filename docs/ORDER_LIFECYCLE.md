# Quick-Commerce Order Lifecycle & State Machine

Implemented in [orderLifecycle.ts](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/server/src/utils/orderLifecycle.ts) and [85_phase85_quick_commerce_ecosystem.sql](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/supabase/85_phase85_quick_commerce_ecosystem.sql).

```mermaid
stateDiagram-v2
    [*] --> PLACED : Checkout RPC (FEFO batch deducted)
    PLACED --> CONFIRMED : Store Accept
    PLACED --> PICKING : Fast-track Pick
    PLACED --> REJECTED : Store Reject (Stock/Busy)
    PLACED --> CANCELLED : Customer/Staff Cancel (Restore batches)

    CONFIRMED --> PICKING : Start Picking
    CONFIRMED --> PACKING : Direct Pack
    CONFIRMED --> PREPARING : Legacy Alias
    CONFIRMED --> READY_FOR_PICKUP : Quick Pack Complete
    CONFIRMED --> CANCELLED

    PICKING --> PACKING
    PICKING --> READY_FOR_PICKUP
    PICKING --> CANCELLED

    PACKING --> READY_FOR_PICKUP
    PREPARING --> READY_FOR_PICKUP
    PREPARING --> RIDER_ASSIGNED
    PREPARING --> OUT_FOR_DELIVERY

    READY_FOR_PICKUP --> RIDER_ASSIGNED : Assign Rider + Issue OTP
    READY_FOR_PICKUP --> OUT_FOR_DELIVERY
    READY_FOR_PICKUP --> CANCELLED

    RIDER_ASSIGNED --> OUT_FOR_DELIVERY : Rider Pickup
    RIDER_ASSIGNED --> READY_FOR_PICKUP : Rider Rejects Assignment
    RIDER_ASSIGNED --> CANCELLED

    OUT_FOR_DELIVERY --> DELIVERED : Server-verified Delivery OTP + COD Capture
    OUT_FOR_DELIVERY --> FAILED_DELIVERY : Customer Unreachable / Address Issue
    OUT_FOR_DELIVERY --> CANCELLED

    FAILED_DELIVERY --> RIDER_ASSIGNED : Re-Assign Rider
    FAILED_DELIVERY --> OUT_FOR_DELIVERY : Retry Attempt
    FAILED_DELIVERY --> CANCELLED
```

## Stock Consistency Guarantees

- **POS Counter Billing** (`fn_complete_sale_atomic`) and **Online Checkout** (`fn_create_ecommerce_order_atomic`) both deduct unexpired `public.batches` (`expiry_date >= CURRENT_DATE`) in strict `FEFO` order (`ORDER BY expiry_date ASC`).
- **Active Cart Reservations** (`stock_reservations`, 5-minute TTL) prevent overselling during concurrent checkouts; `fn_expire_stale_stock_reservations()` marks expired holds `EXPIRED`.
- **Idempotent Cancellation** (`fn_cancel_ecommerce_order_atomic`) restores exact `ecommerce_order_item_allocations` back to `batches.qty_remaining` and prevents double restoration.
- **No Duplicate Sale Deduction**: Delivering an online order records a revenue ledger entry (`convertOnlineOrderToCompletedSale` with `ecommerce_order_id` unique index) without deducting stock a second time.
