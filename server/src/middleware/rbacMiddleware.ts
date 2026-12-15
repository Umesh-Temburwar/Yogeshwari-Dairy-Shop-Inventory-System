import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/AppError.js';
import { UserRole } from '../types/express.js';

/**
 * Backward-compatible role equivalence & permission hierarchy.
 * Preserves legacy roles (owner, admin, manager, cashier) while supporting
 * quick-commerce roles (super_admin, store_admin, store_manager, inventory_staff, packer, delivery_boy, customer).
 */
const ROLE_IMPLICATIONS: Record<UserRole, readonly UserRole[]> = {
  super_admin: [
    'super_admin',
    'owner',
    'admin',
    'store_admin',
    'store_manager',
    'manager',
    'inventory_staff',
    'cashier',
    'packer',
  ],
  owner: [
    'owner',
    'admin',
    'store_admin',
    'store_manager',
    'manager',
    'inventory_staff',
    'cashier',
    'packer',
  ],
  store_admin: [
    'store_admin',
    'admin',
    'owner',
    'store_manager',
    'manager',
    'inventory_staff',
    'cashier',
    'packer',
  ],
  admin: [
    'admin',
    'store_admin',
    'store_manager',
    'manager',
    'inventory_staff',
    'cashier',
    'packer',
  ],
  store_manager: ['store_manager', 'manager', 'inventory_staff', 'cashier', 'packer'],
  manager: ['manager', 'store_manager', 'inventory_staff', 'cashier', 'packer'],
  inventory_staff: ['inventory_staff', 'packer'],
  cashier: ['cashier', 'packer'],
  packer: ['packer'],
  delivery_boy: ['delivery_boy'],
  customer: ['customer'],
};

export const hasAnyRole = (userRole: UserRole, allowedRoles: UserRole[]): boolean => {
  const effectiveRoles = ROLE_IMPLICATIONS[userRole] || [userRole];
  return allowedRoles.some((allowed) => effectiveRoles.includes(allowed));
};

export const requireRole = (...allowedRoles: UserRole[]) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new AppError('Authentication required', 401, 'UNAUTHORIZED'));
    }

    if (!hasAnyRole(req.user.role, allowedRoles)) {
      return next(
        new AppError(
          `Forbidden: Role '${req.user.role}' is not authorized to perform this action. Required: ${allowedRoles.join(', ')}`,
          403,
          'FORBIDDEN'
        )
      );
    }

    next();
  };
};

