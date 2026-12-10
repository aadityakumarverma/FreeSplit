import { Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import { SettlementService } from '../services/SettlementService';
import { ApiResponse } from '../utils/ApiResponse';
import { ApiError } from '../utils/ApiError';

export class SettlementController {
  static createSettlement = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user?.userId;
    if (!userId) throw ApiError.unauthorized();

    const settlement = await SettlementService.createSettlement(userId, req.body);
    res.status(201).json(new ApiResponse(settlement, 'Settlement recorded successfully'));
  });

  static getGroupSettlements = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user?.userId;
    if (!userId) throw ApiError.unauthorized();

    const settlements = await SettlementService.getGroupSettlements(req.params.groupId, userId);
    res.status(200).json(new ApiResponse(settlements));
  });

  static deleteSettlement = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user?.userId;
    if (!userId) throw ApiError.unauthorized();

    const result = await SettlementService.deleteSettlement(req.params.settlementId, userId);
    res.status(200).json(new ApiResponse(result, 'Settlement deleted successfully'));
  });
}
