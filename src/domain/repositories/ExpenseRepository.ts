import {
  Expense,
  CreateExpenseDto,
  Settlement,
  CreateSettlementDto,
} from '../models/Expense';

export interface IExpenseRepository {
  getExpensesByGroupId(groupId: string): Promise<Expense[]>;
  getAllExpenses(): Promise<Expense[]>;
  getExpenseById(id: string): Promise<Expense | null>;
  createExpense(dto: CreateExpenseDto): Promise<Expense>;
  deleteExpense(id: string): Promise<void>;

  getSettlementsByGroupId(groupId: string): Promise<Settlement[]>;
  getAllSettlements(): Promise<Settlement[]>;
  createSettlement(dto: CreateSettlementDto): Promise<Settlement>;
  deleteSettlement(id: string): Promise<void>;
}
