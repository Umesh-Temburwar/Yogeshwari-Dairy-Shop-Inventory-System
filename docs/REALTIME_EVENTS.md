# Scoped Realtime Events & Egress Control

All four Quicker frontends subscribe strictly to scoped Supabase Realtime channels and clean up subscriptions on unmount/terminal transition:

| App | Table | Scoped Filter / Lifecycle | Cleanup Guarantee |
| :--- | :--- | :--- | :--- |
| **Quicker Customer** | `stores` | `code=eq.YOGESHWARI_MAIN` | `supabase.removeChannel` on unmount |
| **Quicker Customer** | `ecommerce_orders` | `id=eq.<orderId>` | Stops polling & unsubscribes on `delivered` / `cancelled` |
| **Quicker Customer** | `rider_location_logs` | `order_id=eq.<orderId>` (only while `OUT_FOR_DELIVERY` / `RIDER_ASSIGNED`) | Immediately stops & clears pin on terminal state |
| **Quicker Partner** | `ecommerce_orders` | `assigned_rider_id=eq.<riderId>` | Unsubscribes on unmount / logout |
| **Quicker Control** | `ecommerce_orders`, `riders`, `stores` | Active only when `role === 'super_admin'` | Unsubscribes immediately on logout |
| **Quicker Store** | `ecommerce_orders`, `products`, `categories`, `brands`, `promotional_banners` | Counter realtime manager | Cleaned on sign-out / unmount |

## Browser Limitations
- Web/PWA GPS (`Quicker Partner`) pauses automatically if a mobile OS suspends background tabs or locks the screen.
- Web push requires explicit HTTPS browser notification permission (`Notification.permission === 'granted'`); counter audio chimes require user interaction on Chromium autoplay policies.
