import { Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import { GroupService } from '../services/GroupService';
import { ApiResponse } from '../utils/ApiResponse';
import { ApiError } from '../utils/ApiError';

export class GroupController {
  static createGroup = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user?.userId;
    if (!userId) throw ApiError.unauthorized();

    const group = await GroupService.createGroup(userId, req.body);
    res.status(201).json(new ApiResponse(group, 'Group created successfully'));
  });

  static getUserGroups = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user?.userId;
    if (!userId) throw ApiError.unauthorized();

    const groups = await GroupService.getUserGroups(userId);
    res.status(200).json(new ApiResponse(groups));
  });

  static getGroupById = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user?.userId;
    if (!userId) throw ApiError.unauthorized();

    const group = await GroupService.getGroupById(req.params.groupId, userId);
    res.status(200).json(new ApiResponse(group));
  });

  static addMember = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user?.userId;
    if (!userId) throw ApiError.unauthorized();

    const group = await GroupService.addMember(req.params.groupId, userId, req.body);
    res.status(200).json(new ApiResponse(group, 'Member added successfully'));
  });

  static getGroupBalances = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const balances = await GroupService.getGroupBalances(req.params.groupId);
    res.status(200).json(new ApiResponse(balances));
  });

  static updateGroup = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user?.userId;
    if (!userId) throw ApiError.unauthorized();

    const group = await GroupService.updateGroup(req.params.groupId, userId, req.body);
    res.status(200).json(new ApiResponse(group, 'Group updated successfully'));
  });

  static deleteGroup = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user?.userId;
    if (!userId) throw ApiError.unauthorized();

    const result = await GroupService.deleteGroup(req.params.groupId, userId);
    res.status(200).json(new ApiResponse(result, 'Group deleted successfully'));
  });
}
