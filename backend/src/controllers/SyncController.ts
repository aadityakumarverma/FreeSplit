import { Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import { SyncService } from '../services/SyncService';
import { ApiResponse } from '../utils/ApiResponse';
import { ApiError } from '../utils/ApiError';

export class SyncController {
  static push = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user?.userId;
    if (!userId) throw ApiError.unauthorized();

    const result = await SyncService.pushSync(userId, req.body);
    res.status(200).json(new ApiResponse(result, 'Sync push completed'));
  });

  static pull = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user?.userId;
    if (!userId) throw ApiError.unauthorized();

    const snapshot = await SyncService.pullSync(userId);
    res.status(200).json(new ApiResponse(snapshot, 'Sync pull completed'));
  });
}
