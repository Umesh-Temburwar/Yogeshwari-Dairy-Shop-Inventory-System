# Quicker — Master Ecosystem Architecture

**Brand:** Quicker (*Faster Shopping. Smarter Living.*) • **Provisional Status:** Domain & trademark availability check (vs. Quikr) required before commercial launch.  
**Active Fulfilling Store:** Yogeshwari Dairy Products (`YOGESHWARI_MAIN`, Ambajogai - `431517`)

## Four Independent Frontends + Single Shared Backend + Single Supabase DB

```mermaid
flowchart TB
  C["Quicker Customer<br/>(quicker-customer :5173)"] --> API
  S["Quicker Store<br/>(quicker-store :5174)"] --> API
  P["Quicker Partner<br/>(quicker-partner :5175)"] --> API
  A["Quicker Control<br/>(quicker-control :5176)"] --> API
  API["Quicker Backend<br/>Express API /api/v1 (:5000)"] --> DB[("Single Supabase PostgreSQL<br/>& Realtime Engine")]
  C -. Scoped Realtime .-> DB
  S -. Scoped Realtime .-> DB
  P -. Scoped Realtime .-> DB
  A -. Scoped Realtime .-> DB
```

| Application | Local Workspace | Port | Primary API Prefixes |
| :--- | :--- | :--- | :--- |
| **Quicker Customer** | `D:\Projects\Yogeshwari-Dairy-Ecommerce` | `5173` | `/api/v1/ecommerce/*` |
| **Quicker Store** | `D:\Projects\Yogeshwari Dairy Shop Inventory System` | `5174` | `/api/v1/ecommerce/admin/*`, `/products`, `/stock`, `/auth` |
| **Quicker Partner** | `D:\Projects\quicker-partner` | `5175` | `/api/v1/rider/*`, `/api/v1/auth/login` |
| **Quicker Control** | `D:\Projects\quicker-control` | `5176` | `/api/v1/super-admin/*`, `/api/v1/ecommerce/admin/*` |
| **Quicker Backend** | `D:\Projects\Yogeshwari Dairy Shop Inventory System\server` | `5000` | `/api/v1/*`, `/health` |
