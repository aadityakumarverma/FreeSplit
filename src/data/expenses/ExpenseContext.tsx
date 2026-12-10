import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from 'react';
import {
  Expense,
  CreateExpenseDto,
  Settlement,
  CreateSettlementDto,
} from '../../domain/models/Expense';
import { Group } from '../../domain/models/Group';
import { IExpenseRepository } from '../../domain/repositories/ExpenseRepository';
import { remoteExpenseRepositoryInstance } from '../repositories/RemoteExpenseRepository';
import {
  BalanceCalculator,
  GroupBalanceSummary,
  UserOverallMetrics,
} from '../../domain/services/BalanceCalculator';
import { useAuth } from '../auth/AuthContext';
import { SyncEngine } from '../sync/SyncEngine';

interface ExpenseContextType {
  expenses: Expense[];
  settlements: Settlement[];
  isLoading: boolean;
  error: string | null;
  addExpense: (dto: CreateExpenseDto) => Promise<Expense>;
  deleteExpense: (id: string) => Promise<void>;
  addSettlement: (dto: CreateSettlementDto) => Promise<Settlement>;
  deleteSettlement: (id: string) => Promise<void>;
  getExpensesForGroup: (groupId: string) => Expense[];
  getSettlementsForGroup: (groupId: string) => Settlement[];
  getGroupSummary: (group: Group) => GroupBalanceSummary;
  getOverallMetrics: (groups: Group[]) => UserOverallMetrics;
  refreshExpenses: () => Promise<void>;
}

const ExpenseContext = createContext<ExpenseContextType>({
  expenses: [],
  settlements: [],
  isLoading: false,
  error: null,
  addExpense: async () => {
    throw new Error('ExpenseContext not initialized');
  },
  deleteExpense: async () => {},
  addSettlement: async () => {
    throw new Error('ExpenseContext not initialized');
  },
  deleteSettlement: async () => {},
  getExpensesForGroup: () => [],
  getSettlementsForGroup: () => [],
  getGroupSummary: () => ({
    groupId: '',
    totalExpenses: 0,
    memberBalances: {},
    totalPaidByMember: {},
    totalShareByMember: {},
    debts: [],
    userBalance: 0,
    userPaid: 0,
    userOwed: 0,
    userOwes: 0,
  }),
  getOverallMetrics: () => ({
    netBalance: 0,
    totalOwed: 0,
    totalOwe: 0,
    groupSummaries: {},
    recentActivities: [],
  }),
  refreshExpenses: async () => {},
});

interface ExpenseProviderProps {
  children: React.ReactNode;
  repository?: IExpenseRepository;
}

export const ExpenseProvider: React.FC<ExpenseProviderProps> = ({
  children,
  repository = remoteExpenseRepositoryInstance,
}) => {
  const { user } = useAuth();
  const currentUserId = user?.id || 'current_user';

  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [settlements, setSettlements] = useState<Settlement[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadFromRepository = useCallback(async () => {
    const [loadedExpenses, loadedSettlements] = await Promise.all([
      repository.getAllExpenses(),
      repository.getAllSettlements(),
    ]);
    setExpenses(loadedExpenses);
    setSettlements(loadedSettlements);
  }, [repository]);

  const refreshExpenses = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      await SyncEngine.syncNow(true).catch(() => {});
      await loadFromRepository();
    } catch (err) {
      console.error('[ExpenseContext] Error loading expenses:', err);
      setError('Failed to load expenses');
    } finally {
      setIsLoading(false);
    }
  }, [loadFromRepository]);

  useEffect(() => {
    refreshExpenses();
    const unsubscribe = SyncEngine.subscribeDataChanged(() => {
      loadFromRepository().catch(() => {});
    });
    return unsubscribe;
  }, [refreshExpenses, loadFromRepository]);

  const addExpense = async (dto: CreateExpenseDto): Promise<Expense> => {
    try {
      setError(null);
      const created = await repository.createExpense(dto);
      setExpenses((prev) => [created, ...prev]);
      return created;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not add expense';
      setError(msg);
      throw err;
    }
  };

  const deleteExpense = async (id: string): Promise<void> => {
    try {
      await repository.deleteExpense(id);
      setExpenses((prev) => prev.filter((e) => e.id !== id));
    } catch (err) {
      console.error('[ExpenseContext] Error deleting expense:', err);
      throw err;
    }
  };

  const addSettlement = async (dto: CreateSettlementDto): Promise<Settlement> => {
    try {
      setError(null);
      const created = await repository.createSettlement(dto);
      setSettlements((prev) => [created, ...prev]);
      return created;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not record settlement';
      setError(msg);
      throw err;
    }
  };

  const deleteSettlement = async (id: string): Promise<void> => {
    try {
      await repository.deleteSettlement(id);
      setSettlements((prev) => prev.filter((s) => s.id !== id));
    } catch (err) {
      console.error('[ExpenseContext] Error deleting settlement:', err);
      throw err;
    }
  };

  const getExpensesForGroup = useCallback(
    (groupId: string): Expense[] => {
      return expenses.filter((e) => e.groupId === groupId);
    },
    [expenses]
  );

  const getSettlementsForGroup = useCallback(
    (groupId: string): Settlement[] => {
      return settlements.filter((s) => s.groupId === groupId);
    },
    [settlements]
  );

  const getGroupSummary = useCallback(
    (group: Group): GroupBalanceSummary => {
      const groupExpenses = expenses.filter((e) => e.groupId === group.id);
      const groupSettlements = settlements.filter((s) => s.groupId === group.id);
      return BalanceCalculator.calculateGroupBalances(
        group,
        groupExpenses,
        groupSettlements,
        currentUserId
      );
    },
    [expenses, settlements, currentUserId]
  );

  const getOverallMetrics = useCallback(
    (groups: Group[]): UserOverallMetrics => {
      return BalanceCalculator.calculateOverallUserMetrics(
        currentUserId,
        groups,
        expenses,
        settlements
      );
    },
    [expenses, settlements, currentUserId]
  );

  return (
    <ExpenseContext.Provider
      value={{
        expenses,
        settlements,
        isLoading,
        error,
        addExpense,
        deleteExpense,
        addSettlement,
        deleteSettlement,
        getExpensesForGroup,
        getSettlementsForGroup,
        getGroupSummary,
        getOverallMetrics,
        refreshExpenses,
      }}
    >
      {children}
    </ExpenseContext.Provider>
  );
};

export const useExpenses = () => useContext(ExpenseContext);
