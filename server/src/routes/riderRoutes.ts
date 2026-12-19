import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import * as riderController from '../controllers/riderController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/rbacMiddleware.js';
import { validateBody } from '../middleware/validate.js';
import {
  riderDutyStatusSchema,
  riderLocationSchema,
  riderRejectAssignmentSchema,
  riderCompleteDeliverySchema,
  riderFailDeliverySchema,
} from '../schemas/riderSchemas.js';

const router = Router();

const otpVerificationLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 15,
  message: {
    success: false,
    error: {
      code: 'OTP_RATE_LIMITED',
      message: 'Too many OTP verification attempts. Please wait 5 minutes.',
    },
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Rider endpoints strictly scoped to delivery_boy (and store admins for support/testing)
router.use(authMiddleware);

router.get('/profile', requireRole('delivery_boy'), riderController.getProfile);
router.patch(
  '/duty-status',
  requireRole('delivery_boy'),
  validateBody(riderDutyStatusSchema),
  riderController.updateDutyStatus
);
router.get('/orders', requireRole('delivery_boy'), riderController.listAssignedOrders);
router.post('/orders/:id/accept', requireRole('delivery_boy'), riderController.acceptAssignment);
router.post(
  '/orders/:id/reject',
  requireRole('delivery_boy'),
  validateBody(riderRejectAssignmentSchema),
  riderController.rejectAssignment
);
router.post('/orders/:id/pickup', requireRole('delivery_boy'), riderController.pickupOrder);
router.post(
  '/orders/:id/location',
  requireRole('delivery_boy'),
  validateBody(riderLocationSchema),
  riderController.updateLocation
);
router.post(
  '/orders/:id/complete-delivery',
  requireRole('delivery_boy'),
  otpVerificationLimiter,
  validateBody(riderCompleteDeliverySchema),
  riderController.completeDelivery
);
router.post(
  '/orders/:id/fail-delivery',
  requireRole('delivery_boy'),
  validateBody(riderFailDeliverySchema),
  riderController.failDelivery
);
router.get('/earnings', requireRole('delivery_boy'), riderController.getEarningsAndCod);
router.get('/cod-balance', requireRole('delivery_boy'), riderController.getEarningsAndCod);

export default router;
