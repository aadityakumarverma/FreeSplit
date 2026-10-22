import { LocalExpenseRepository } from '../src/data/repositories/LocalExpenseRepository';
import { CreateExpenseDto, CreateSettlementDto } from '../src/domain/models/Expense';

describe('LocalExpenseRepository - Unit Tests', () => {
  let repo: LocalExpenseRepository;

  beforeEach(() => {
    repo = new LocalExpenseRepository();
  });

  describe('Expenses Operations', () => {
    it('creates, retrieves, and filters expenses by groupId', async () => {
      const dto: CreateExpenseDto = {
        groupId: 'grp_100',
        title: 'Team Lunch',
        amount: 450.5,
        currency: 'INR',
        category: 'FOOD',
        paidById: 'u1',
        paidByName: 'Aaditya',
        splitType: 'EQUAL',
        splits: [
          { memberId: 'u1', memberName: 'Aaditya', amount: 225.25 },
          { memberId: 'u2', memberName: 'Priya', amount: 225.25 },
        ],
        notes: 'Lunch at Cafe Bistro',
      };

      const created = await repo.createExpense(dto);

      expect(created.id).toBeDefined();
      expect(created.title).toBe('Team Lunch');
      expect(created.amount).toBe(450.5);
      expect(created.currencySymbol).toBe('₹');
      expect(created.splits).toHaveLength(2);

      // Retrieve by group
      const groupExpenses = await repo.getExpensesByGroupId('grp_100');
      expect(groupExpenses).toHaveLength(1);
      expect(groupExpenses[0].id).toBe(created.id);

      // Verify other groups return empty
      const otherGroupExpenses = await repo.getExpensesByGroupId('grp_999');
      expect(otherGroupExpenses).toHaveLength(0);
    });

    it('deletes an expense correctly', async () => {
      const dto: CreateExpenseDto = {
        groupId: 'grp_delete_test',
        title: 'Snacks',
        amount: 100,
        currency: 'INR',
        category: 'FOOD',
        paidById: 'u1',
        paidByName: 'Aaditya',
        splitType: 'EQUAL',
        splits: [{ memberId: 'u1', memberName: 'Aaditya', amount: 100 }],
      };

      const created = await repo.createExpense(dto);
      expect(await repo.getExpenseById(created.id)).not.toBeNull();

      await repo.deleteExpense(created.id);
      expect(await repo.getExpenseById(created.id)).toBeNull();
    });
  });

  describe('Settlement Operations', () => {
    it('creates and retrieves settlements by groupId', async () => {
      const dto: CreateSettlementDto = {
        groupId: 'grp_stl_1',
        fromMemberId: 'u2',
        fromMemberName: 'Priya',
        toMemberId: 'u1',
        toMemberName: 'Aaditya',
        amount: 225.25,
        currency: 'INR',
        paymentMethod: 'UPI',
        notes: 'GPay transfer',
      };

      const created = await repo.createSettlement(dto);

      expect(created.id).toBeDefined();
      expect(created.amount).toBe(225.25);
      expect(created.paymentMethod).toBe('UPI');

      const settlements = await repo.getSettlementsByGroupId('grp_stl_1');
      expect(settlements).toHaveLength(1);
      expect(settlements[0].id).toBe(created.id);
    });

    it('deletes a settlement correctly', async () => {
      const dto: CreateSettlementDto = {
        groupId: 'grp_stl_del',
        fromMemberId: 'u2',
        fromMemberName: 'Priya',
        toMemberId: 'u1',
        toMemberName: 'Aaditya',
        amount: 50,
        currency: 'INR',
      };

      const created = await repo.createSettlement(dto);
      const allBefore = await repo.getSettlementsByGroupId('grp_stl_del');
      expect(allBefore).toHaveLength(1);

      await repo.deleteSettlement(created.id);
      const allAfter = await repo.getSettlementsByGroupId('grp_stl_del');
      expect(allAfter).toHaveLength(0);
    });
  });
});
