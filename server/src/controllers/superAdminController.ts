import { Request, Response, NextFunction } from 'express';
import * as superAdminService from '../services/superAdminService.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { AppError } from '../utils/AppError.js';
import {
  UpdateStoreControlInput,
  UpdateRiderAdminStatusInput,
  SettleRiderCodInput,
  UpdateGlobalSettingsInput,
} from '../schemas/superAdminSchemas.js';

export const listStores = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const stores = await superAdminService.listStores();
    sendSuccess(res, stores, 'Stores fetched successfully');
  } catch (error) {
    next(error);
  }
};

export const updateStoreControl = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
    const input = req.body as UpdateStoreControlInput;
    const data = await superAdminService.updateStoreControl(req.params.id, input, req.user.id);
    sendSuccess(res, data, 'Store control settings updated');
  } catch (error) {
    next(error);
  }
};

export const getStorePerformance = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const data = await superAdminService.getStorePerformance(req.params.id);
    sendSuccess(res, data, 'Store performance analytics fetched');
  } catch (error) {
    next(error);
  }
};

export const getLiveOrders = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { status } = req.query as { status?: string };
    const data = await superAdminService.getLiveOrdersOverview(status);
    sendSuccess(res, data, 'Live orders overview fetched');
  } catch (error) {
    next(error);
  }
};

export const getRevenueAnalytics = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const data = await superAdminService.getRevenueAnalytics();
    sendSuccess(res, data, 'Revenue analytics fetched');
  } catch (error) {
    next(error);
  }
};

export const getInventoryAnalytics = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const data = await superAdminService.getInventoryAnalytics();
    sendSuccess(res, data, 'Inventory analytics fetched');
  } catch (error) {
    next(error);
  }
};

export const listRiders = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const data = await superAdminService.listAllRiders();
    sendSuccess(res, data, 'Riders fetched');
  } catch (error) {
    next(error);
  }
};

export const updateRiderStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const input = req.body as UpdateRiderAdminStatusInput;
    const data = await superAdminService.updateRiderStatus(req.params.id, input);
    sendSuccess(res, data, 'Rider status updated');
  } catch (error) {
    next(error);
  }
};

export const settleRiderCod = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
    const input = req.body as SettleRiderCodInput;
    const data = await superAdminService.settleRiderCod(req.params.id, input, req.user.id);
    sendSuccess(res, data, 'Rider COD cash settlement recorded', 201);
  } catch (error) {
    next(error);
  }
};

export const listCustomers = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const data = await superAdminService.listCustomersSummary();
    sendSuccess(res, data, 'Customers summary fetched');
  } catch (error) {
    next(error);
  }
};

export const getGlobalSettings = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const data = await superAdminService.getGlobalSettings();
    sendSuccess(res, data, 'Global settings fetched');
  } catch (error) {
    next(error);
  }
};

export const updateGlobalSettings = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const input = req.body as UpdateGlobalSettingsInput;
    const data = await superAdminService.updateGlobalSettings(input);
    sendSuccess(res, data, 'Global settings updated');
  } catch (error) {
    next(error);
  }
};

export const getAuditLogs = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const limit = Number(req.query.limit || 100);
    const data = await superAdminService.getAuditLogs(limit);
    sendSuccess(res, data, 'Audit logs fetched');
  } catch (error) {
    next(error);
  }
};
