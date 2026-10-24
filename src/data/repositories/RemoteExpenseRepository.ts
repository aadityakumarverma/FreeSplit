import { IExpenseRepository } from '../../domain/repositories/ExpenseRepository';
import {
  Expense,
  CreateExpenseDto,
  Settlement,
  CreateSettlementDto,
} from '../../domain/models/Expense';
import { apiClient } from '../api/apiClient';
import { LocalExpenseRepository } from './LocalExpenseRepository';

export class RemoteExpenseRepository implements IExpenseRepository {
  private localRepo = new LocalExpenseRepository();

  private mapExpenseToDomain(doc: any): Expense {
    return {
      id: doc._id?.toString() || doc.id,
      groupId: doc.groupId?.toString() || doc.groupId,
      title: doc.title,
      amount: doc.amount,
      currency: doc.currency || 'INR',
      currencySymbol: doc.currencySymbol || '₹',
      category: doc.category || 'GENERAL',
      paidById: doc.paidById?.toString() || doc.paidById,
      paidByName: doc.paidByName,
      splitType: doc.splitType || 'EQUAL',
      splits: (doc.splits || []).map((s: any) => ({
        memberId: s.memberId?.toString() || s.memberId,
        memberName: s.memberName,
        amount: s.amount,
        percentage: s.percentage,
        shares: s.shares,
        exactAmount: s.exactAmount,
      })),
      date:
        typeof doc.date === 'string'
          ? doc.date
          : doc.date
          ? new Date(doc.date).toISOString()
          : new Date().toISOString(),
      notes: doc.notes,
      createdAt:
        typeof doc.createdAt === 'string'
          ? doc.createdAt
          : doc.createdAt
          ? new Date(doc.createdAt).toISOString()
          : new Date().toISOString(),
      updatedAt:
        typeof doc.updatedAt === 'string'
          ? doc.updatedAt
          : doc.updatedAt
          ? new Date(doc.updatedAt).toISOString()
          : new Date().toISOString(),
    };
  }

  private mapSettlementToDomain(doc: any): Settlement {
    return {
      id: doc._id?.toString() || doc.id,
      groupId: doc.groupId?.toString() || doc.groupId,
      fromMemberId: doc.fromMemberId?.toString() || doc.fromMemberId,
      fromMemberName: doc.fromMemberName,
      toMemberId: doc.toMemberId?.toString() || doc.toMemberId,
      toMemberName: doc.toMemberName,
      amount: doc.amount,
      currency: doc.currency || 'INR',
      currencySymbol: doc.currencySymbol || '₹',
      date:
        typeof doc.date === 'string'
          ? doc.date
          : doc.date
          ? new Date(doc.date).toISOString()
          : new Date().toISOString(),
      paymentMethod: doc.paymentMethod || 'UPI',
      notes: doc.notes,
      createdAt:
        typeof doc.createdAt === 'string'
          ? doc.createdAt
          : doc.createdAt
          ? new Date(doc.createdAt).toISOString()
          : new Date().toISOString(),
    };
  }

  async getExpensesByGroupId(groupId: string): Promise<Expense[]> {
    try {
      const response = await apiClient.get(`/expenses/group/${groupId}`);
      if (Array.isArray(response.data.data)) {
        return response.data.data.map(this.mapExpenseToDomain);
      }
      return await this.localRepo.getExpensesByGroupId(groupId);
    } catch (error) {
      return await this.localRepo.getExpensesByGroupId(groupId);
    }
  }

  async getAllExpenses(): Promise<Expense[]> {
    return await this.localRepo.getAllExpenses();
  }

  async getExpenseById(id: string): Promise<Expense | null> {
    return await this.localRepo.getExpenseById(id);
  }

  async createExpense(dto: CreateExpenseDto): Promise<Expense> {
    try {
      const payload = {
        groupId: dto.groupId,
        title: dto.title,
        amount: dto.amount,
        currency: dto.currency,
        category: dto.category,
        splitType: dto.splitType,
        splits: dto.splits,
        date: dto.date,
        notes: dto.notes,
      };

      const response = await apiClient.post('/expenses', payload);
      const created = this.mapExpenseToDomain(response.data.data);
      // Cache locally as well
      await this.localRepo.createExpense(dto).catch(() => {});
      return created;
    } catch (error) {
      console.warn('Backend expense creation failed, saving locally:', error);
      return await this.localRepo.createExpense(dto);
    }
  }

  async deleteExpense(id: string): Promise<void> {
    try {
      await apiClient.delete(`/expenses/${id}`);
    } catch (_) {}
    await this.localRepo.deleteExpense(id);
  }

  async getSettlementsByGroupId(groupId: string): Promise<Settlement[]> {
    try {
      const response = await apiClient.get(`/settlements/group/${groupId}`);
      if (Array.isArray(response.data.data)) {
        return response.data.data.map(this.mapSettlementToDomain);
      }
      return await this.localRepo.getSettlementsByGroupId(groupId);
    } catch (error) {
      return await this.localRepo.getSettlementsByGroupId(groupId);
    }
  }

  async getAllSettlements(): Promise<Settlement[]> {
    return await this.localRepo.getAllSettlements();
  }

  async createSettlement(dto: CreateSettlementDto): Promise<Settlement> {
    try {
      const payload = {
        groupId: dto.groupId,
        toMemberId: dto.toMemberId,
        toMemberName: dto.toMemberName,
        amount: dto.amount,
        currency: dto.currency,
        paymentMethod: dto.paymentMethod,
        date: dto.date,
        notes: dto.notes,
      };

      const response = await apiClient.post('/settlements', payload);
      const created = this.mapSettlementToDomain(response.data.data);
      await this.localRepo.createSettlement(dto).catch(() => {});
      return created;
    } catch (error) {
      console.warn('Backend settlement creation failed, saving locally:', error);
      return await this.localRepo.createSettlement(dto);
    }
  }

  async deleteSettlement(id: string): Promise<void> {
    await this.localRepo.deleteSettlement(id);
  }
}

export const remoteExpenseRepositoryInstance = new RemoteExpenseRepository();
