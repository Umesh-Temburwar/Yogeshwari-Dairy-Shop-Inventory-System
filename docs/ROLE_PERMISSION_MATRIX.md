# Role & Permission Matrix (Backward-Compatible)

Enforced by [authMiddleware.ts](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/server/src/middleware/authMiddleware.ts), [rbacMiddleware.ts](file:///d:/Projects/Yogeshwari%20Dairy%20Shop%20Inventory%20System/server/src/middleware/rbacMiddleware.ts), and PostgreSQL RLS policies.

| Role | Effective Equivalences | Products & FEFO Batches | Store Orders & Packing | Assign Rider | Rider App (`/rider/*`) | Super Admin (`/super-admin/*`) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `super_admin` | Platform + Store Full | Full | Full | Yes | Read/Support (via Super Admin APIs) | **Yes (Exclusive)** |
| `owner` / `store_admin` / `admin` | Store Full | Full | Full | Yes | No (`requireRole('delivery_boy')`) | **No (403)** |
| `store_manager` / `manager` | Manager + Inventory + Cashier + Packer | Create/Update | Full | Yes | No | No |
| `cashier` | Cashier + Packer | Read | View/Update/Pack | Yes | No | No |
| `inventory_staff` | Inventory + Packer | Read/Stock | Packing List & Progress | No | No | No |
| `packer` | Packer | Read (Stock/Shelf) | Picking/Packing/Status | No | No | No |
| `delivery_boy` | Rider Only | **No (403)** | Assigned orders only | **No (403)** | **Yes (Assigned orders only)** | **No (403)** |
| `customer` | Shopper Only | Public Catalog Only | Own orders only | **No (403)** | **No (403)** | **No (403)** |
