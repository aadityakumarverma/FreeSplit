import { Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import { NotificationService } from '../services/NotificationService';
import { ApiResponse } from '../utils/ApiResponse';
import { ApiError } from '../utils/ApiError';
import { User } from '../models/User';

export class UserController {
  /**
   * Register device FCM token for push notifications
   */
  static registerFcmToken = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user?.userId;
    if (!userId) throw ApiError.unauthorized();

    const { token, platform } = req.body;
    await NotificationService.registerDeviceToken(userId, token, platform);

    res.status(200).json(new ApiResponse(null, 'FCM device token registered successfully'));
  });

  /**
   * Unregister FCM token on logout
   */
  static unregisterFcmToken = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user?.userId;
    if (!userId) throw ApiError.unauthorized();

    const { token } = req.body;
    await NotificationService.unregisterDeviceToken(userId, token);

    res.status(200).json(new ApiResponse(null, 'FCM device token unregistered successfully'));
  });

  /**
   * Search users by name or email (to add them to groups)
   */
  static searchUsers = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const query = req.query.q as string;
    if (!query || query.length < 2) {
      return res.status(200).json(new ApiResponse([]));
    }

    const users = await User.find({
      $or: [
        { email: { $regex: query, $options: 'i' } },
        { name: { $regex: query, $options: 'i' } },
      ],
    })
      .select('name email avatar')
      .limit(10)
      .lean();

    res.status(200).json(new ApiResponse(users));
  });
}
