import { IExpenseRepository } from '../../domain/repositories/ExpenseRepository';
import {
  Expense,
  CreateExpenseDto,
  Settlement,
  CreateSettlementDto,
} from '../../domain/models/Expense';
import { expenseRepositoryInstance } from './LocalExpenseRepository';
import { SyncQueueStorage } from '../sync/SyncQueueStorage';
import { SyncEngine } from '../sync/SyncEngine';

export class RemoteExpenseRepository implements IExpenseRepository {
  async getExpensesByGroupId(groupId: string): Promise<Expense[]> {
    return expenseRepositoryInstance.getExpensesByGroupId(groupId);
  }

  async getAllExpenses(): Promise<Expense[]> {
    return expenseRepositoryInstance.getAllExpenses();
  }

  async getExpenseById(id: string): Promise<Expense | null> {
    return expenseRepositoryInstance.getExpenseById(id);
  }

  async createExpense(dto: CreateExpenseDto): Promise<Expense> {
    const created = await expenseRepositoryInstance.createExpense(dto);

    await SyncQueueStorage.enqueue('CREATE_EXPENSE', created.id, {
      clientId: created.clientId || created.id,
      groupId: created.groupId,
      title: created.title,
      amount: created.amount,
      currency: created.currency,
      category: created.category,
      paidById: created.paidById,
      paidByName: created.paidByName,
      splitType: created.splitType,
      splits: created.splits,
      date: created.date,
      notes: created.notes,
    });

    await SyncEngine.refreshPendingCounts();
    SyncEngine.syncNow(false).catch(() => {});

    return created;
  }

  async deleteExpense(id: string): Promise<void> {
    await expenseRepositoryInstance.deleteExpense(id);
    await SyncQueueStorage.enqueue('DELETE_EXPENSE', id, { id });
    await SyncEngine.refreshPendingCounts();
    SyncEngine.syncNow(false).catch(() => {});
  }

  async getSettlementsByGroupId(groupId: string): Promise<Settlement[]> {
    return expenseRepositoryInstance.getSettlementsByGroupId(groupId);
  }

  async getAllSettlements(): Promise<Settlement[]> {
    return expenseRepositoryInstance.getAllSettlements();
  }

  async createSettlement(dto: CreateSettlementDto): Promise<Settlement> {
    const created = await expenseRepositoryInstance.createSettlement(dto);

    await SyncQueueStorage.enqueue('CREATE_SETTLEMENT', created.id, {
      clientId: created.clientId || created.id,
      groupId: created.groupId,
      fromMemberId: created.fromMemberId,
      fromMemberName: created.fromMemberName,
      toMemberId: created.toMemberId,
      toMemberName: created.toMemberName,
      amount: created.amount,
      currency: created.currency,
      paymentMethod: created.paymentMethod,
      date: created.date,
      notes: created.notes,
    });

    await SyncEngine.refreshPendingCounts();
    SyncEngine.syncNow(false).catch(() => {});

    return created;
  }

  async deleteSettlement(id: string): Promise<void> {
    await expenseRepositoryInstance.deleteSettlement(id);
    await SyncQueueStorage.enqueue('DELETE_SETTLEMENT', id, { id });
    await SyncEngine.refreshPendingCounts();
    SyncEngine.syncNow(false).catch(() => {});
  }
}

export const remoteExpenseRepositoryInstance = new RemoteExpenseRepository();
