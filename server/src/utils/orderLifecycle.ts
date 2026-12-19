import crypto from 'crypto';
import { AppError } from './AppError.js';

export const QUICK_COMMERCE_ORDER_STATUSES = [
  'PLACED',
  'CONFIRMED',
  'PICKING',
  'PACKING',
  'PREPARING', // Backward-compatible alias
  'READY_FOR_PICKUP',
  'RIDER_ASSIGNED',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'FAILED_DELIVERY',
  'CANCELLED',
  'REJECTED',
] as const;

export type QuickCommerceOrderStatus = (typeof QUICK_COMMERCE_ORDER_STATUSES)[number];

/**
 * Valid quick-commerce lifecycle transitions.
 * Preserves backward compatibility with PREPARING while enforcing strict state safety.
 */
export const ALLOWED_ORDER_TRANSITIONS: Record<
  QuickCommerceOrderStatus,
  readonly QuickCommerceOrderStatus[]
> = {
  PLACED: ['CONFIRMED', 'PICKING', 'PREPARING', 'REJECTED', 'CANCELLED'],
  CONFIRMED: [
    'PICKING',
    'PACKING',
    'PREPARING',
    'READY_FOR_PICKUP',
    'RIDER_ASSIGNED',
    'OUT_FOR_DELIVERY',
    'CANCELLED',
    'REJECTED',
  ],
  PICKING: ['PACKING', 'PREPARING', 'READY_FOR_PICKUP', 'CANCELLED'],
  PACKING: ['READY_FOR_PICKUP', 'PREPARING', 'RIDER_ASSIGNED', 'OUT_FOR_DELIVERY', 'CANCELLED'],
  PREPARING: ['PACKING', 'READY_FOR_PICKUP', 'RIDER_ASSIGNED', 'OUT_FOR_DELIVERY', 'CANCELLED'],
  READY_FOR_PICKUP: ['RIDER_ASSIGNED', 'OUT_FOR_DELIVERY', 'CANCELLED'],
  RIDER_ASSIGNED: ['OUT_FOR_DELIVERY', 'READY_FOR_PICKUP', 'CANCELLED'],
  OUT_FOR_DELIVERY: ['DELIVERED', 'FAILED_DELIVERY', 'CANCELLED'],
  FAILED_DELIVERY: ['READY_FOR_PICKUP', 'RIDER_ASSIGNED', 'OUT_FOR_DELIVERY', 'CANCELLED'],
  DELIVERED: [],
  CANCELLED: [],
  REJECTED: [],
};

export const isValidOrderTransition = (
  fromStatus: string,
  toStatus: string
): boolean => {
  if (fromStatus === toStatus) return true; // Idempotent replay
  const allowed = ALLOWED_ORDER_TRANSITIONS[fromStatus as QuickCommerceOrderStatus];
  if (!allowed) return false;
  return allowed.includes(toStatus as QuickCommerceOrderStatus);
};

export const assertValidOrderTransition = (
  fromStatus: string,
  toStatus: string,
  orderNo?: string
): void => {
  if (!isValidOrderTransition(fromStatus, toStatus)) {
    throw new AppError(
      `Invalid order status transition${orderNo ? ` for ${orderNo}` : ''}: cannot move from ${fromStatus} to ${toStatus}`,
      400,
      'INVALID_STATUS_TRANSITION',
      { from_status: fromStatus, to_status: toStatus }
    );
  }
};

const OTP_SECRET =
  process.env.DELIVERY_OTP_SECRET ||
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  'YOGESHWARI_DELIVERY_OTP_HMAC_v1';

export const DELIVERY_OTP_TTL_MINUTES = 120;
export const MAX_DELIVERY_OTP_ATTEMPTS = 5;

export const generateDeliveryOtp = (): string => {
  return String(crypto.randomInt(1000, 10000));
};

export const hashDeliveryOtp = (orderId: string, otp: string): string => {
  return crypto
    .createHmac('sha256', OTP_SECRET)
    .update(`${orderId}:${otp.trim()}`)
    .digest('hex');
};

export const verifyDeliveryOtpHash = (
  orderId: string,
  otp: string,
  expectedHash: string
): boolean => {
  if (!expectedHash || !/^\d{4,6}$/.test(otp.trim())) return false;
  const computed = hashDeliveryOtp(orderId, otp);
  const a = Buffer.from(computed, 'hex');
  const b = Buffer.from(expectedHash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
};

const getOtpCipherKey = (): Buffer => {
  return crypto.createHash('sha256').update(OTP_SECRET).digest();
};

/**
 * Encrypts the delivery OTP using AES-256-GCM bound to orderId (AAD),
 * so only the server can decrypt it for the verified order owner during active delivery.
 */
export const encryptDeliveryOtp = (orderId: string, otp: string): string => {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', getOtpCipherKey(), iv);
  cipher.setAAD(Buffer.from(orderId, 'utf8'));
  const encrypted = Buffer.concat([cipher.update(otp.trim(), 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted.toString('hex')}`;
};

export const decryptDeliveryOtp = (orderId: string, encoded?: string | null): string | null => {
  if (!encoded) return null;
  const parts = encoded.split(':');
  if (parts.length !== 3) return null;
  try {
    const iv = Buffer.from(parts[0], 'hex');
    const authTag = Buffer.from(parts[1], 'hex');
    const ciphertext = Buffer.from(parts[2], 'hex');
    const decipher = crypto.createDecipheriv('aes-256-gcm', getOtpCipherKey(), iv);
    decipher.setAAD(Buffer.from(orderId, 'utf8'));
    decipher.setAuthTag(authTag);
    const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
    return decrypted.toString('utf8');
  } catch {
    return null;
  }
};
