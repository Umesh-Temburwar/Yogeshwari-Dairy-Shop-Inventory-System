import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../index.js';
import * as ecommerceService from '../services/ecommerceService.js';
import {
  isValidOrderTransition,
  assertValidOrderTransition,
  generateDeliveryOtp,
  hashDeliveryOtp,
  verifyDeliveryOtpHash,
  MAX_DELIVERY_OTP_ATTEMPTS,
} from '../utils/orderLifecycle.js';
import { hasAnyRole } from '../middleware/rbacMiddleware.js';

describe('Quick-Commerce Store Partner, Rider & Super Admin Suite', { timeout: 20000 }, () => {
  describe('1. Order Lifecycle State Machine & Delivery OTP Security', () => {
    it('allows full quick-commerce forward lifecycle and idempotent replays', () => {
      expect(isValidOrderTransition('PLACED', 'CONFIRMED')).toBe(true);
      expect(isValidOrderTransition('CONFIRMED', 'PICKING')).toBe(true);
      expect(isValidOrderTransition('PICKING', 'PACKING')).toBe(true);
      expect(isValidOrderTransition('PACKING', 'READY_FOR_PICKUP')).toBe(true);
      expect(isValidOrderTransition('READY_FOR_PICKUP', 'RIDER_ASSIGNED')).toBe(true);
      expect(isValidOrderTransition('RIDER_ASSIGNED', 'OUT_FOR_DELIVERY')).toBe(true);
      expect(isValidOrderTransition('OUT_FOR_DELIVERY', 'DELIVERED')).toBe(true);
      expect(isValidOrderTransition('OUT_FOR_DELIVERY', 'FAILED_DELIVERY')).toBe(true);
      expect(isValidOrderTransition('FAILED_DELIVERY', 'RIDER_ASSIGNED')).toBe(true);
      // Legacy backward compatibility
      expect(isValidOrderTransition('CONFIRMED', 'PREPARING')).toBe(true);
      expect(isValidOrderTransition('PREPARING', 'OUT_FOR_DELIVERY')).toBe(true);
      // Idempotency
      expect(isValidOrderTransition('PACKING', 'PACKING')).toBe(true);
    });

    it('rejects invalid backward or terminal state jumps', () => {
      expect(isValidOrderTransition('PLACED', 'DELIVERED')).toBe(false);
      expect(isValidOrderTransition('DELIVERED', 'PLACED')).toBe(false);
      expect(isValidOrderTransition('CANCELLED', 'CONFIRMED')).toBe(false);
      expect(() => assertValidOrderTransition('PLACED', 'DELIVERED', 'ORD-1')).toThrow();
    });

    it('generates 4-digit OTP and validates HMAC-SHA256 hash in constant time', () => {
      const orderId = '00000000-0000-4000-8000-000000001001';
      const otp = generateDeliveryOtp();
      expect(otp).toMatch(/^\d{4}$/);

      const hash = hashDeliveryOtp(orderId, otp);
      expect(verifyDeliveryOtpHash(orderId, otp, hash)).toBe(true);
      expect(verifyDeliveryOtpHash(orderId, '0000', hash)).toBe(otp === '0000');
      expect(verifyDeliveryOtpHash('other-order', otp, hash)).toBe(false);
      expect(verifyDeliveryOtpHash(orderId, 'abcd', hash)).toBe(false);
    });
  });

  describe('2. Backward-Compatible RBAC & Super Admin Isolation', () => {
    it('maps legacy roles to granular store roles while isolating rider and super_admin', () => {
      expect(hasAnyRole('owner', ['store_admin', 'packer'])).toBe(true);
      expect(hasAnyRole('admin', ['manager', 'cashier'])).toBe(true);
      expect(hasAnyRole('packer', ['packer'])).toBe(true);
      expect(hasAnyRole('packer', ['admin'])).toBe(false);
      expect(hasAnyRole('delivery_boy', ['delivery_boy'])).toBe(true);
      expect(hasAnyRole('delivery_boy', ['cashier'])).toBe(false);
      expect(hasAnyRole('owner', ['super_admin'])).toBe(false);
      expect(hasAnyRole('super_admin', ['super_admin'])).toBe(true);
    });

    it('rejects store admin, rider, and customer from /api/v1/super-admin/* with 403', async () => {
      const tokens = ['dev-token-admin', 'dev-token-owner', 'dev-token-delivery_boy', 'dev-token-customer'];
      for (const token of tokens) {
        const res = await request(app)
          .get('/api/v1/super-admin/analytics/revenue')
          .set('Authorization', `Bearer ${token}`);
        expect(res.status).toBe(403);
      }
    });

    it('allows super_admin access to /api/v1/super-admin/stores', async () => {
      const res = await request(app)
        .get('/api/v1/super-admin/stores')
        .set('Authorization', 'Bearer dev-token-super_admin');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });
  });

  describe('3. Store Partner Picking, Packing & State Transitions', () => {
    it('transitions mock order through CONFIRMED -> PICKING -> PACKING -> READY_FOR_PICKUP and blocks invalid skip', async () => {
      const orderId = 'qc-store-lifecycle-001';
      ecommerceService.seedMockOrder({
        id: orderId,
        order_no: 'YD-ORD-QC-001',
        customer_id: '00000000-0000-0000-0000-000000000001',
        customer_name: 'Ramesh Patil',
        customer_phone: '9822334455',
        order_status: 'PLACED',
        payment_method: 'COD',
        payment_status: 'PENDING',
        total_amount: 180,
        items: [{ id: 'item-1', product_id: 'prod-1', product_name: 'Cow Milk 1L', quantity: 2, unit_price: 60, total_price: 120 }],
      });

      const packerToken = 'dev-token-packer';

      // Invalid skip PLACED -> DELIVERED must fail cleanly with 400
      const invalidRes = await request(app)
        .patch(`/api/v1/ecommerce/admin/orders/${orderId}/status`)
        .set('Authorization', `Bearer ${packerToken}`)
        .send({ status: 'DELIVERED' });
      expect(invalidRes.status).toBe(400);
      expect(invalidRes.body.error.code).toBe('INVALID_STATUS_TRANSITION');

      // Accept -> Confirm
      const confirmRes = await request(app)
        .patch(`/api/v1/ecommerce/admin/orders/${orderId}/status`)
        .set('Authorization', `Bearer ${packerToken}`)
        .send({ status: 'CONFIRMED' });
      expect(confirmRes.status).toBe(200);
      expect(confirmRes.body.data.order_status).toBe('CONFIRMED');

      // Packing Progress -> READY_FOR_PICKUP
      const packRes = await request(app)
        .patch(`/api/v1/ecommerce/admin/orders/${orderId}/packing-progress`)
        .set('Authorization', `Bearer ${packerToken}`)
        .send({ scanned_map: { 'item-1': 2 }, all_verified: true });
      expect(packRes.status).toBe(200);
      expect(packRes.body.data.order_status).toBe('READY_FOR_PICKUP');
    });

    it('returns store riders & delivery zones cleanly', async () => {
      const resRiders = await request(app)
        .get('/api/v1/ecommerce/admin/riders')
        .set('Authorization', 'Bearer dev-token-cashier');
      expect(resRiders.status).toBe(200);
      expect(Array.isArray(resRiders.body.data)).toBe(true);

      const resZones = await request(app).get('/api/v1/ecommerce/delivery-zones');
      expect(resZones.status).toBe(200);
      expect(Array.isArray(resZones.body.data)).toBe(true);
    });
  });

  describe('4. Rider App Isolation, Assignment, Pickup, OTP Delivery & COD Capture', () => {
    const orderId = 'qc-rider-flow-001';
    const rider1Token = 'dev-token-delivery_boy'; // ID ending in ...0021
    const rider2Token = 'dev-token-delivery_boy-2'; // ID ending in ...0022
    const adminToken = 'dev-token-admin';
    let capturedOtp = '';

    it('assigns rider, generates Delivery OTP, and hides OTP hash from responses', async () => {
      ecommerceService.seedMockOrder({
        id: orderId,
        order_no: 'YD-ORD-RIDER-001',
        customer_id: '00000000-0000-0000-0000-000000000001',
        customer_name: 'Sunita Deshmukh',
        customer_phone: '9422118899',
        order_status: 'READY_FOR_PICKUP',
        payment_method: 'COD',
        payment_status: 'PENDING',
        total_amount: 340,
        items: [],
      });

      const assignRes = await request(app)
        .post(`/api/v1/ecommerce/admin/orders/${orderId}/assign-rider`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          rider_id: '00000000-0000-0000-0000-000000000021',
          rider_name: 'Sunil Rao',
          rider_phone: '9876543210',
          rider_vehicle: 'MH-31-DY-1008',
        });

      expect(assignRes.status).toBe(200);
      expect(assignRes.body.data.order_status).toBe('RIDER_ASSIGNED');
      expect(assignRes.body.data.delivery_otp_preview).toMatch(/^\d{4}$/);
      expect(assignRes.body.data).not.toHaveProperty('delivery_otp_hash');
      capturedOtp = assignRes.body.data.delivery_otp_preview;
    });

    it('enforces strict rider isolation: rider 2 cannot access, pickup, or complete rider 1 order', async () => {
      const pickupForbidden = await request(app)
        .post(`/api/v1/rider/orders/${orderId}/pickup`)
        .set('Authorization', `Bearer ${rider2Token}`);
      expect(pickupForbidden.status).toBe(403);

      const listRider2 = await request(app)
        .get('/api/v1/rider/orders')
        .set('Authorization', `Bearer ${rider2Token}`);
      expect(listRider2.status).toBe(200);
      expect(listRider2.body.data.some((o: any) => o.id === orderId)).toBe(false);
    });

    it('supports rider pickup -> GPS ping -> invalid OTP rejection -> valid OTP delivery & COD capture', async () => {
      const pickupRes = await request(app)
        .post(`/api/v1/rider/orders/${orderId}/pickup`)
        .set('Authorization', `Bearer ${rider1Token}`);
      expect(pickupRes.status).toBe(200);
      expect(pickupRes.body.data.order_status).toBe('OUT_FOR_DELIVERY');

      const locRes = await request(app)
        .post(`/api/v1/rider/orders/${orderId}/location`)
        .set('Authorization', `Bearer ${rider1Token}`)
        .send({ latitude: 18.731, longitude: 76.388, speed: 28 });
      expect(locRes.status).toBe(200);

      // Wrong OTP rejected
      const wrongOtp = capturedOtp === '9999' ? '8888' : '9999';
      const badComplete = await request(app)
        .post(`/api/v1/rider/orders/${orderId}/complete-delivery`)
        .set('Authorization', `Bearer ${rider1Token}`)
        .send({ otp: wrongOtp, cod_collected_amount: 340 });
      expect(badComplete.status).toBe(400);
      expect(badComplete.body.error.code).toBe('INVALID_DELIVERY_OTP');
      expect(badComplete.body.error.details.attempts_remaining).toBe(MAX_DELIVERY_OTP_ATTEMPTS - 1);

      // Valid OTP succeeds & captures COD
      const goodComplete = await request(app)
        .post(`/api/v1/rider/orders/${orderId}/complete-delivery`)
        .set('Authorization', `Bearer ${rider1Token}`)
        .send({ otp: capturedOtp, cod_collected_amount: 340 });
      expect(goodComplete.status).toBe(200);
      expect(goodComplete.body.data.order_status).toBe('DELIVERED');
      expect(goodComplete.body.data.payment_status).toBe('PAID');
      expect(goodComplete.body.data.cod_collected_amount).toBe(340);

      // Earnings & COD summary reflects delivered COD order
      const earningsRes = await request(app)
        .get('/api/v1/rider/earnings')
        .set('Authorization', `Bearer ${rider1Token}`);
      expect(earningsRes.status).toBe(200);
      expect(earningsRes.body.data.delivered_count).toBeGreaterThanOrEqual(1);
      expect(earningsRes.body.data.total_cod_collected).toBeGreaterThanOrEqual(340);
    });
  });
});
