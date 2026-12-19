# Quicker Control — Enterprise UI/UX Design Specification

## 1. Visual Identity & Color System
- **Original Identity:** **Quicker Control** (*Super Admin & Central Operations*) — clean geometric 4-quadrant SVG emblem (`emerald-500`, `slate-800`, `emerald-600`). Do not reuse Blinkit/Zepto/Swiggy assets.
- **Palette:**
  - **Light Mode:** Background `#F8FAFC` (`slate-50`), Card Surface `#FFFFFF`, Borders `#E2E8F0` (`slate-200`), Primary Text `#0F172A` (`slate-900`), Muted Text `#64748B` (`slate-500`)
  - **Dark Sidebar / Dark Mode:** Shell `#0F172A` / `#111827`, Elevated Dark Cards `#1E293B`, Borders `#334155`, Primary Dark Text `#F8FAFC`
  - **Restrained Accent:** Primary `#059669` (`emerald-600`), Hover `#047857` (`emerald-700`)
  - **Semantic Status Pills:**
    - `DELIVERED` / `ONLINE` / `OPEN` / `SETTLED`: `emerald-50` bg + `emerald-700` text + `emerald-200` border
    - `PLACED` / `BUSY` / `LOW_STOCK` / `PACKING`: `amber-50` bg + `amber-800` text + `amber-200` border
    - `CANCELLED` / `REJECTED` / `FAILED_DELIVERY` / `OUT_OF_STOCK` / `CLOSED`: `rose-50` bg + `rose-700` text + `rose-200` border
    - `RIDER_ASSIGNED` / `OUT_FOR_DELIVERY`: `sky-50` bg + `sky-700` text + `sky-200` border

## 2. Typography, Spacing & Components
- **Fonts:** `Inter` / `Plus Jakarta Sans` UI body (`13px`–`14px` tables, `20px`–`24px` KPI metrics with `tabular-nums`); monospace (`JetBrains Mono`) for `#YD-ORD-*` IDs, `YOGESHWARI_MAIN`, and masked phones.
- **Shell Geometry:**
  - Left Sidebar: `256px` expanded / `72px` collapsed icon rail on desktop (`>= 1024px`), accessible slide-over drawer below `1024px`.
  - Sticky Top Bar (`56px` height): Drawer/Collapse toggle, Breadcrumb (`Section / Page`), Global Command Palette (`Ctrl+K`) button, Realtime live indicator, Store Open/Closed status pill, Notification bell, Theme toggle, Profile menu.
- **Data Tables (`@tanstack/react-table`):** Sticky column headers, sortable columns, column filters, explicit page controls, skeleton loaders during fetch, explicit Empty States and Error Retry cards.
- **Prohibited UI Patterns:** No decorative oversized hero gradients, no horizontal page overflow at `360px` or `1280px`, no clickable dead links (unsupported extension modules display a clear *"Backend Extension Pending"* notice).
