import { z } from 'zod';

export const riderDutyStatusSchema = z.object({
  duty_status: z.enum(['ONLINE', 'OFFLINE', 'BUSY']),
});

export const riderLocationSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  speed: z.number().min(0).max(200).optional(),
});

export const riderRejectAssignmentSchema = z.object({
  reason: z.string().min(3, 'Rejection reason is required').max(300),
});

export const riderCompleteDeliverySchema = z.object({
  otp: z.string().regex(/^\d{4,6}$/, 'Valid 4 to 6 digit delivery OTP is required'),
  cod_collected_amount: z.number().min(0).max(500000).optional(),
  notes: z.string().max(300).optional(),
});

export const riderFailDeliverySchema = z.object({
  reason: z.string().min(5, 'Failure reason is required').max(500),
  notes: z.string().max(300).optional(),
});

export type RiderDutyStatusInput = z.infer<typeof riderDutyStatusSchema>;
export type RiderLocationInput = z.infer<typeof riderLocationSchema>;
export type RiderRejectAssignmentInput = z.infer<typeof riderRejectAssignmentSchema>;
export type RiderCompleteDeliveryInput = z.infer<typeof riderCompleteDeliverySchema>;
export type RiderFailDeliveryInput = z.infer<typeof riderFailDeliverySchema>;
