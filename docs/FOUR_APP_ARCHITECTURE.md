# Yogeshwari Dairy Quick-Commerce Four-App Architecture

## System Overview

The **Yogeshwari Dairy Shop** ecosystem uses a **single Supabase PostgreSQL database** and a **shared Express API gateway (`server/`)** serving four independently deployed applications:

```mermaid
flowchart LR
    C["1. Customer E-Commerce App"] -->|REST + JWT| API["Shared Express Backend (/api/v1)"]
    S["2. Store Partner / Inventory & POS App"] -->|REST + JWT| API
    R["3. Delivery Rider App"] -->|REST + JWT| API
    A["4. Super Admin Control Portal"] -->|REST + JWT| API

    C -->|Scoped Read/Realtime| DB[("Single Supabase PostgreSQL + Auth + Realtime")]
    S -->|Counter POS + Orders Realtime| DB
    API -->|Service Role / Validated RPCs| DB
```

## Clear Application Boundaries

| Application | Primary Users | Owned Workflows | Explicitly Excluded |
| :--- | :--- | :--- | :--- |
| **1. Customer App** | Shoppers | Catalogue browsing, cart reservation (`5 min` TTL), checkout, order tracking, cancellation | Staff POS, cost prices, rider fleet |
| **2. Store Partner App** (this repo) | Owner, Store Admin, Manager, Cashier, Inventory Staff, Packer | POS billing (`fn_complete_sale_atomic`), FEFO batches, barcode stock-in, Udhar Khata, order accept/pick/pack/dispatch, live rider assignment | Global Super Admin cross-portal controls, Rider personal earnings app |
| **3. Delivery Rider App** | `delivery_boy` | Online/offline duty toggle, assigned deliveries, pickup confirmation, GPS pings, OTP-verified delivery completion & COD capture | Unassigned order PII, store inventory edits |
| **4. Super Admin Portal** | `super_admin` | Store status/zone override, rider cash settlements, revenue/inventory analytics, customer summary, global settings, `audit_logs` | Counter POS billing |
