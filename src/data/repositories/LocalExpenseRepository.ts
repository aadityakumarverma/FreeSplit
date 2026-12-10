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
const GUEST_IDS = new Set(['current_user', 'owner_user', 'guest_local']);

export class LocalExpenseRepository implements IExpenseRepository {
  private expenseCache: Expense[] | null = null;
  private settlementCache: Settlement[] | null = null;

  private async persistExpenses(items: Expense[]): Promise<void> {
    this.expenseCache = items;
    await AsyncStorage.setItem(EXPENSES_STORAGE_KEY, JSON.stringify(items));
  }

  private async persistSettlements(items: Settlement[]): Promise<void> {
    this.settlementCache = items;
    await AsyncStorage.setItem(SETTLEMENTS_STORAGE_KEY, JSON.stringify(items));
  }

  invalidateCache(): void {
    this.expenseCache = null;
    this.settlementCache = null;
  }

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
        clientId: id,
        syncStatus: 'LOCAL_ONLY',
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

      await this.persistExpenses(updated);

      return { ...newExpense };
    } catch (error) {
      console.error('[LocalExpenseRepository] Failed to create expense:', error);
      throw new Error('Failed to save expense. Please try again.');
    }
  }

  async deleteExpense(id: string): Promise<void> {
    const all = await this.getAllExpenses();
    const filtered = all.filter((e) => e.id !== id);
    await this.persistExpenses(filtered);
  }

  async deleteByGroupId(groupId: string): Promise<void> {
    const [allExp, allStl] = await Promise.all([
      this.getAllExpenses(),
      this.getAllSettlements(),
    ]);
    await Promise.all([
      this.persistExpenses(allExp.filter((e) => e.groupId !== groupId)),
      this.persistSettlements(allStl.filter((s) => s.groupId !== groupId)),
    ]);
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
        clientId: id,
        syncStatus: 'LOCAL_ONLY',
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

      await this.persistSettlements(updated);

      return { ...newSettlement };
    } catch (error) {
      console.error('[LocalExpenseRepository] Failed to record settlement:', error);
      throw new Error('Failed to record settlement. Please try again.');
    }
  }

  async deleteSettlement(id: string): Promise<void> {
    const all = await this.getAllSettlements();
    const filtered = all.filter((s) => s.id !== id);
    await this.persistSettlements(filtered);
  }

  async saveExpenseRecord(expense: Expense): Promise<void> {
    const all = await this.getAllExpenses();
    const idx = all.findIndex(
      (e) => e.id === expense.id || (expense.clientId && e.clientId === expense.clientId)
    );
    const next = [...all];
    if (idx !== -1) {
      next[idx] = expense;
    } else {
      next.unshift(expense);
    }
    await this.persistExpenses(next);
  }

  async saveSettlementRecord(settlement: Settlement): Promise<void> {
    const all = await this.getAllSettlements();
    const idx = all.findIndex(
      (s) =>
        s.id === settlement.id ||
        (settlement.clientId && s.clientId === settlement.clientId)
    );
    const next = [...all];
    if (idx !== -1) {
      next[idx] = settlement;
    } else {
      next.unshift(settlement);
    }
    await this.persistSettlements(next);
  }

  async reconcileWithRemote(
    remoteExpenses: Expense[],
    remoteSettlements: Settlement[],
    groupIdMap: Record<string, string>,
    expenseIdMap: Record<string, string>,
    settlementIdMap: Record<string, string>,
    pendingExpenseDeletes: Set<string>,
    pendingSettlementDeletes: Set<string>
  ): Promise<{ expenses: Expense[]; settlements: Settlement[] }> {
    const [localExpenses, localSettlements] = await Promise.all([
      this.getAllExpenses(),
      this.getAllSettlements(),
    ]);

    const remoteExpMap = new Map<string, Expense>();
    remoteExpenses.forEach((re) => remoteExpMap.set(re.id, { ...re, syncStatus: 'SYNCED' }));

    const unsyncedExpenses = localExpenses
      .filter((le) => {
        if (pendingExpenseDeletes.has(le.id)) return false;
        const mappedId = expenseIdMap[le.id] || le.id;
        if (remoteExpMap.has(mappedId)) return false;
        return le.syncStatus !== 'SYNCED';
      })
      .map((le) => ({
        ...le,
        groupId: groupIdMap[le.groupId] || le.groupId,
      }));

    const mergedExpenses = [
      ...unsyncedExpenses,
      ...Array.from(remoteExpMap.values()).filter((re) => !pendingExpenseDeletes.has(re.id)),
    ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    const remoteStlMap = new Map<string, Settlement>();
    remoteSettlements.forEach((rs) =>
      remoteStlMap.set(rs.id, { ...rs, syncStatus: 'SYNCED' })
    );

    const unsyncedSettlements = localSettlements
      .filter((ls) => {
        if (pendingSettlementDeletes.has(ls.id)) return false;
        const mappedId = settlementIdMap[ls.id] || ls.id;
        if (remoteStlMap.has(mappedId)) return false;
        return ls.syncStatus !== 'SYNCED';
      })
      .map((ls) => ({
        ...ls,
        groupId: groupIdMap[ls.groupId] || ls.groupId,
      }));

    const mergedSettlements = [
      ...unsyncedSettlements,
      ...Array.from(remoteStlMap.values()).filter(
        (rs) => !pendingSettlementDeletes.has(rs.id)
      ),
    ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    await Promise.all([
      this.persistExpenses(mergedExpenses),
      this.persistSettlements(mergedSettlements),
    ]);

    return { expenses: mergedExpenses, settlements: mergedSettlements };
  }

  async remapGuestUser(userId: string, userName?: string): Promise<void> {
    const [expenses, settlements] = await Promise.all([
      this.getAllExpenses(),
      this.getAllSettlements(),
    ]);

    let expChanged = false;
    const nextExpenses = expenses.map((e) => {
      const payerIsGuest = GUEST_IDS.has(e.paidById);
      if (payerIsGuest) expChanged = true;
      const nextSplits = e.splits.map((s) => {
        if (GUEST_IDS.has(s.memberId)) {
          expChanged = true;
          return { ...s, memberId: userId, memberName: userName || s.memberName };
        }
        return s;
      });
      return {
        ...e,
        paidById: payerIsGuest ? userId : e.paidById,
        paidByName: payerIsGuest && userName ? userName : e.paidByName,
        splits: nextSplits,
      };
    });

    let stlChanged = false;
    const nextSettlements = settlements.map((s) => {
      const fromGuest = GUEST_IDS.has(s.fromMemberId);
      const toGuest = GUEST_IDS.has(s.toMemberId);
      if (fromGuest || toGuest) stlChanged = true;
      return {
        ...s,
        fromMemberId: fromGuest ? userId : s.fromMemberId,
        fromMemberName: fromGuest && userName ? userName : s.fromMemberName,
        toMemberId: toGuest ? userId : s.toMemberId,
        toMemberName: toGuest && userName ? userName : s.toMemberName,
      };
    });

    await Promise.all([
      expChanged ? this.persistExpenses(nextExpenses) : Promise.resolve(),
      stlChanged ? this.persistSettlements(nextSettlements) : Promise.resolve(),
    ]);
  }
}

export const expenseRepositoryInstance = new LocalExpenseRepository();
