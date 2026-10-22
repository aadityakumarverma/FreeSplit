import AsyncStorage from '@react-native-async-storage/async-storage';
import { IExpenseRepository } from '../../domain/repositories/ExpenseRepository';
import {
  Expense,
  CreateExpenseDto,
  Settlement,
  CreateSettlementDto,
} from '../../domain/models/Expense';
import { CURRENCIES } from '../../domain/models/Group';

const EXPENSES_STORAGE_KEY = '@freesplit_expenses_v1';
const SETTLEMENTS_STORAGE_KEY = '@freesplit_settlements_v1';

export class LocalExpenseRepository implements IExpenseRepository {
  private expenseCache: Expense[] | null = null;
  private settlementCache: Settlement[] | null = null;

  async getAllExpenses(): Promise<Expense[]> {
    try {
      if (this.expenseCache !== null) {
        return [...this.expenseCache];
      }

      const raw = await AsyncStorage.getItem(EXPENSES_STORAGE_KEY);
      if (!raw) {
        this.expenseCache = [];
        return [];
      }

      const parsed: Expense[] = JSON.parse(raw);
      this.expenseCache = parsed;
      return [...parsed];
    } catch (error) {
      console.warn('[LocalExpenseRepository] Failed to load expenses from storage:', error);
      return this.expenseCache ? [...this.expenseCache] : [];
    }
  }

  async getExpensesByGroupId(groupId: string): Promise<Expense[]> {
    const all = await this.getAllExpenses();
    return all.filter((e) => e.groupId === groupId);
  }

  async getExpenseById(id: string): Promise<Expense | null> {
    const all = await this.getAllExpenses();
    const found = all.find((e) => e.id === id);
    return found ? { ...found } : null;
  }

  async createExpense(dto: CreateExpenseDto): Promise<Expense> {
    try {
      const now = new Date().toISOString();
      const id = `exp_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      const currencySymbol = CURRENCIES[dto.currency]?.symbol || '₹';

      const newExpense: Expense = {
        id,
        groupId: dto.groupId,
        title: dto.title.trim(),
        amount: Math.round(dto.amount * 100) / 100,
        currency: dto.currency,
        currencySymbol,
        category: dto.category,
        paidById: dto.paidById,
        paidByName: dto.paidByName,
        splitType: dto.splitType,
        splits: dto.splits.map((s) => ({
          ...s,
          amount: Math.round(s.amount * 100) / 100,
        })),
        date: dto.date || now,
        notes: dto.notes?.trim() || undefined,
        createdAt: now,
        updatedAt: now,
      };

      const all = await this.getAllExpenses();
      const updated = [newExpense, ...all];

      this.expenseCache = updated;
      await AsyncStorage.setItem(EXPENSES_STORAGE_KEY, JSON.stringify(updated));

      return { ...newExpense };
    } catch (error) {
      console.error('[LocalExpenseRepository] Failed to create expense:', error);
      throw new Error('Failed to save expense. Please try again.');
    }
  }

  async deleteExpense(id: string): Promise<void> {
    const all = await this.getAllExpenses();
    const filtered = all.filter((e) => e.id !== id);
    this.expenseCache = filtered;
    await AsyncStorage.setItem(EXPENSES_STORAGE_KEY, JSON.stringify(filtered));
  }

  // Settlements
  async getAllSettlements(): Promise<Settlement[]> {
    try {
      if (this.settlementCache !== null) {
        return [...this.settlementCache];
      }

      const raw = await AsyncStorage.getItem(SETTLEMENTS_STORAGE_KEY);
      if (!raw) {
        this.settlementCache = [];
        return [];
      }

      const parsed: Settlement[] = JSON.parse(raw);
      this.settlementCache = parsed;
      return [...parsed];
    } catch (error) {
      console.warn('[LocalExpenseRepository] Failed to load settlements from storage:', error);
      return this.settlementCache ? [...this.settlementCache] : [];
    }
  }

  async getSettlementsByGroupId(groupId: string): Promise<Settlement[]> {
    const all = await this.getAllSettlements();
    return all.filter((s) => s.groupId === groupId);
  }

  async createSettlement(dto: CreateSettlementDto): Promise<Settlement> {
    try {
      const now = new Date().toISOString();
      const id = `stl_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      const currencySymbol = CURRENCIES[dto.currency]?.symbol || '₹';

      const newSettlement: Settlement = {
        id,
        groupId: dto.groupId,
        fromMemberId: dto.fromMemberId,
        fromMemberName: dto.fromMemberName,
        toMemberId: dto.toMemberId,
        toMemberName: dto.toMemberName,
        amount: Math.round(dto.amount * 100) / 100,
        currency: dto.currency,
        currencySymbol,
        date: dto.date || now,
        paymentMethod: dto.paymentMethod || 'OTHER',
        notes: dto.notes?.trim() || undefined,
        createdAt: now,
      };

      const all = await this.getAllSettlements();
      const updated = [newSettlement, ...all];

      this.settlementCache = updated;
      await AsyncStorage.setItem(SETTLEMENTS_STORAGE_KEY, JSON.stringify(updated));

      return { ...newSettlement };
    } catch (error) {
      console.error('[LocalExpenseRepository] Failed to record settlement:', error);
      throw new Error('Failed to record settlement. Please try again.');
    }
  }

  async deleteSettlement(id: string): Promise<void> {
    const all = await this.getAllSettlements();
    const filtered = all.filter((s) => s.id !== id);
    this.settlementCache = filtered;
    await AsyncStorage.setItem(SETTLEMENTS_STORAGE_KEY, JSON.stringify(filtered));
  }
}

export const expenseRepositoryInstance = new LocalExpenseRepository();
