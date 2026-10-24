import { Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthService } from '../services/AuthService';
import { ApiResponse } from '../utils/ApiResponse';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import { User } from '../models/User';
import { ApiError } from '../utils/ApiError';

export class AuthController {
  static googleLogin = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { idToken } = req.body;
    const result = await AuthService.authenticateWithGoogle(idToken);
    res.status(200).json(new ApiResponse(result, 'Authentication successful'));
  });

  static refreshToken = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { refreshToken } = req.body;
    const tokens = await AuthService.refreshTokens(refreshToken);
    res.status(200).json(new ApiResponse(tokens, 'Token refreshed successfully'));
  });

  static getProfile = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user?.userId;
    if (!userId) throw ApiError.unauthorized();

    const user = await User.findById(userId).select('-refreshToken');
    if (!user) throw ApiError.notFound('User not found');

    res.status(200).json(new ApiResponse(user, 'User profile retrieved'));
  });
}
