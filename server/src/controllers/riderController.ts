import { Request, Response, NextFunction } from 'express';
import * as riderService from '../services/riderService.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { AppError } from '../utils/AppError.js';
import {
  RiderDutyStatusInput,
  RiderLocationInput,
  RiderRejectAssignmentInput,
  RiderCompleteDeliveryInput,
  RiderFailDeliveryInput,
} from '../schemas/riderSchemas.js';

export const getProfile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
    const profile = await riderService.getRiderProfile(
      req.user.id,
      req.user.email,
      req.user.fullName
    );
    sendSuccess(res, profile, 'Rider profile fetched successfully');
  } catch (error) {
    next(error);
  }
};

export const updateDutyStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
    const input = req.body as RiderDutyStatusInput;
    const result = await riderService.updateRiderDutyStatus(req.user.id, input);
    sendSuccess(res, result, 'Rider duty status updated');
  } catch (error) {
    next(error);
  }
};

export const listAssignedOrders = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
    const { status } = req.query as { status?: string };
    const orders = await riderService.getAssignedOrders(req.user.id, status);
    sendSuccess(res, orders, 'Assigned delivery orders fetched successfully');
  } catch (error) {
    next(error);
  }
};

export const acceptAssignment = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
    const data = await riderService.acceptAssignedOrder(req.params.id, req.user.id);
    sendSuccess(res, data, 'Delivery assignment accepted');
  } catch (error) {
    next(error);
  }
};

export const rejectAssignment = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
    const input = req.body as RiderRejectAssignmentInput;
    const data = await riderService.rejectAssignedOrder(req.params.id, req.user.id, input);
    sendSuccess(res, data, 'Delivery assignment rejected and returned to pickup pool');
  } catch (error) {
    next(error);
  }
};

export const pickupOrder = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
    const actorName = req.user.fullName || req.user.email || 'Rider';
    const data = await riderService.confirmOrderPickup(req.params.id, req.user.id, actorName);
    sendSuccess(res, data, 'Order picked up and marked OUT_FOR_DELIVERY');
  } catch (error) {
    next(error);
  }
};

export const updateLocation = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
    const input = req.body as RiderLocationInput;
    const data = await riderService.recordRiderLocation(req.params.id, req.user.id, input);
    sendSuccess(res, data, 'Rider GPS location updated');
  } catch (error) {
    next(error);
  }
};

export const completeDelivery = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
    const input = req.body as RiderCompleteDeliveryInput;
    const actorName = req.user.fullName || req.user.email || 'Rider';
    const data = await riderService.completeDeliveryWithOtp(
      req.params.id,
      req.user.id,
      actorName,
      input
    );
    sendSuccess(res, data, 'Delivery verified with OTP and marked DELIVERED');
  } catch (error) {
    next(error);
  }
};

export const failDelivery = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
    const input = req.body as RiderFailDeliveryInput;
    const actorName = req.user.fullName || req.user.email || 'Rider';
    const data = await riderService.reportFailedDelivery(
      req.params.id,
      req.user.id,
      actorName,
      input
    );
    sendSuccess(res, data, 'Failed delivery recorded');
  } catch (error) {
    next(error);
  }
};

export const getEarningsAndCod = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
    const data = await riderService.getRiderEarningsAndCodBalance(req.user.id);
    sendSuccess(res, data, 'Rider earnings and COD summary fetched');
  } catch (error) {
    next(error);
  }
};
