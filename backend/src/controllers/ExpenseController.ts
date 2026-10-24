import { Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import { ExpenseService } from '../services/ExpenseService';
import { ApiResponse } from '../utils/ApiResponse';
import { ApiError } from '../utils/ApiError';

export class ExpenseController {
  static createExpense = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user?.userId;
    if (!userId) throw ApiError.unauthorized();

    const expense = await ExpenseService.createExpense(userId, req.body);
    res.status(201).json(new ApiResponse(expense, 'Expense created successfully'));
  });

  static getGroupExpenses = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user?.userId;
    if (!userId) throw ApiError.unauthorized();

    const expenses = await ExpenseService.getGroupExpenses(req.params.groupId, userId);
    res.status(200).json(new ApiResponse(expenses));
  });

  static deleteExpense = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user?.userId;
    if (!userId) throw ApiError.unauthorized();

    const result = await ExpenseService.deleteExpense(req.params.expenseId, userId);
    res.status(200).json(new ApiResponse(result, 'Expense deleted successfully'));
  });
}
