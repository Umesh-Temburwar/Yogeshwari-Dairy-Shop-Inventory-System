import { Router } from 'express';
import * as superAdminController from '../controllers/superAdminController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/rbacMiddleware.js';
import { validateBody } from '../middleware/validate.js';
import {
  updateStoreControlSchema,
  updateRiderAdminStatusSchema,
  settleRiderCodSchema,
  updateGlobalSettingsSchema,
} from '../schemas/superAdminSchemas.js';

const router = Router();

// Strictly reserved for Super Admin Control Panel
router.use(authMiddleware, requireRole('super_admin'));

router.get('/stores', superAdminController.listStores);
router.patch(
  '/stores/:id/status',
  validateBody(updateStoreControlSchema),
  superAdminController.updateStoreControl
);
router.get('/stores/:id/performance', superAdminController.getStorePerformance);

router.get('/orders/live', superAdminController.getLiveOrders);
router.get('/analytics/revenue', superAdminController.getRevenueAnalytics);
router.get('/analytics/inventory', superAdminController.getInventoryAnalytics);

router.get('/riders', superAdminController.listRiders);
router.patch(
  '/riders/:id/status',
  validateBody(updateRiderAdminStatusSchema),
  superAdminController.updateRiderStatus
);
router.post(
  '/riders/:id/settle-cod',
  validateBody(settleRiderCodSchema),
  superAdminController.settleRiderCod
);

router.get('/customers', superAdminController.listCustomers);
router.get('/settings/global', superAdminController.getGlobalSettings);
router.patch(
  '/settings/global',
  validateBody(updateGlobalSettingsSchema),
  superAdminController.updateGlobalSettings
);
router.get('/audit-logs', superAdminController.getAuditLogs);

export default router;
