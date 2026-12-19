# Store Partner Integration (`quicker-store`)

- **Local Workspace:** `D:\Projects\Yogeshwari Dairy Shop Inventory System` (branch `feat/quick-commerce-store-partner`)
- **Platform Brand vs Registered Shop:** Software UI uses `Quicker Store` (`quickerstore`); `Yogeshwari Dairy Products` (`YOGESHWARI_MAIN`) is loaded dynamically via `useActiveStoreProfile()` and preserved on A4 PDF invoices (`exportUtils.ts`), POS receipts, WhatsApp slips, and Android package ID (`com.yogeshwari.dairyinventory`).
- **Store Partner Features Preserved & Upgraded:**
  - POS counter billing with atomic FEFO batch deduction (`BillingCounter.tsx`)
  - Stock intake, barcode scanner with audio beep, Batch/Expiry alerts, Reorder needs (`ProductList.tsx`, `ExpiryDashboard.tsx`)
  - Online Orders lifecycle panel (`EcommerceOrdersView.tsx`): counter speaker alarm chime, store open/closed switch, delivery ETA editor, up to 5 storefront posters, FEFO picking checklist, `AssignRiderModal`, `DeliveryNavigationModal`, and status transitions via `/api/v1/ecommerce/admin/*`.
  - Udhar Khata, Expenses, Purchases, Returns, Damages, Profit Analytics & A4 PDF/CSV exports.
