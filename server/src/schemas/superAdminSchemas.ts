import { z } from 'zod';

export const updateStoreControlSchema = z.object({
  is_open: z.boolean().optional(),
  is_active: z.boolean().optional(),
  delivery_eta: z.string().min(2).max(80).optional(),
  service_radius_km: z.number().min(0.5).max(100).optional(),
  delivery_fee: z.number().min(0).max(500).optional(),
  free_delivery_above: z.number().min(0).max(10000).optional(),
});

export const updateRiderAdminStatusSchema = z.object({
  is_active: z.boolean().optional(),
  is_verified: z.boolean().optional(),
  duty_status: z.enum(['ONLINE', 'BUSY', 'OFFLINE']).optional(),
});

export const settleRiderCodSchema = z.object({
  order_ids: z.array(z.string().uuid()).min(1, 'At least one delivered COD order is required'),
  settled_amount: z.number().min(0),
  notes: z.string().max(300).optional(),
});

export const updateGlobalSettingsSchema = z.object({
  is_open: z.boolean().optional(),
  delivery_time: z.string().min(2).max(80).optional(),
  message: z.string().max(300).optional(),
  reopen_time: z.string().max(50).optional(),
  free_delivery_threshold: z.number().min(0).max(10000).optional(),
  default_delivery_fee: z.number().min(0).max(500).optional(),
});

export type UpdateStoreControlInput = z.infer<typeof updateStoreControlSchema>;
export type UpdateRiderAdminStatusInput = z.infer<typeof updateRiderAdminStatusSchema>;
export type SettleRiderCodInput = z.infer<typeof settleRiderCodSchema>;
export type UpdateGlobalSettingsInput = z.infer<typeof updateGlobalSettingsSchema>;
