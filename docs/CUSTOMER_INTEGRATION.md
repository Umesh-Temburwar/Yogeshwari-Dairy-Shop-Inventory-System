# Customer Integration (`quicker-customer`)

Primary integration handoff details live in [CUSTOMER_ECOMMERCE_INTEGRATION.md](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/docs/CUSTOMER_ECOMMERCE_INTEGRATION.md) and [openapi.json](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/docs/openapi.json).

- **Local Workspace:** `D:\Projects\Yogeshwari-Dairy-Ecommerce` (branch `feat/quicker-customer-integration`, commit `b748cf7`)
- **Backend Endpoints:** `/api/v1/ecommerce/{products,categories,store-status,delivery-zones,cart/validate,auth/*,addresses*,orders*}`
- **Security Controls:** Customer self-registration hardcodes `role = 'customer'`; SMS OTP fallback demo tokens disabled; `/orders/:id` returns AES-256-GCM decrypted `delivery_otp` strictly to the authenticated order owner while `RIDER_ASSIGNED` or `OUT_FOR_DELIVERY`.
- **Realtime Scope:** `stores` filtered by `code=eq.YOGESHWARI_MAIN`; `ecommerce_orders` filtered by `id=eq.<orderId>`; `rider_location_logs` filtered by `order_id=eq.<orderId>` active only while `OUT_FOR_DELIVERY`.
