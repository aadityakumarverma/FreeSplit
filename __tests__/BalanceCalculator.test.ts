import { BalanceCalculator } from '../src/domain/services/BalanceCalculator';
import { Group, GroupMember } from '../src/domain/models/Group';
import { Expense, Settlement } from '../src/domain/models/Expense';

describe('BalanceCalculator Engine - Unit Tests', () => {
  const members: GroupMember[] = [
    { id: 'm1', name: 'Aaditya', role: 'OWNER', joinedAt: '2026-01-01' },
    { id: 'm2', name: 'Priya', role: 'MEMBER', joinedAt: '2026-01-01' },
    { id: 'm3', name: 'Rahul', role: 'MEMBER', joinedAt: '2026-01-01' },
  ];

  const testGroup: Group = {
    id: 'grp_test_1',
    name: 'Weekend Getaway',
    type: 'TRIP',
    currency: 'INR',
    currencySymbol: '₹',
    icon: '✈',
    ownerId: 'm1',
    members,
    settings: {
      defaultSplitType: 'EQUAL',
      simplifyDebts: true,
      membersCanAddExpenses: true,
      membersCanInvite: true,
      visibility: 'PRIVATE',
    },
    createdAt: '2026-01-01',
    updatedAt: '2026-01-01',
  };

  describe('Split Calculation', () => {
    it('splits equally and handles penny/cent remainder correctly', () => {
      // ₹100 split 3 ways -> 33.34, 33.33, 33.33
      const splits = BalanceCalculator.calculateSplitAmounts(100, 'EQUAL', members);

      expect(splits).toHaveLength(3);
      expect(splits[0].amount).toBe(33.34);
      expect(splits[1].amount).toBe(33.33);
      expect(splits[2].amount).toBe(33.33);

      const sum = splits.reduce((acc, s) => acc + s.amount, 0);
      expect(Math.round(sum * 100) / 100).toBe(100);
    });

    it('splits by exact amounts correctly', () => {
      const customInputs = { m1: 50, m2: 30, m3: 20 };
      const splits = BalanceCalculator.calculateSplitAmounts(100, 'EXACT', members, customInputs);

      expect(splits[0].amount).toBe(50);
      expect(splits[1].amount).toBe(30);
      expect(splits[2].amount).toBe(20);
    });

    it('splits by percentage and adjusts rounding to match total', () => {
      const customInputs = { m1: 33.33, m2: 33.33, m3: 33.34 };
      const splits = BalanceCalculator.calculateSplitAmounts(100, 'PERCENTAGE', members, customInputs);

      const sum = splits.reduce((acc, s) => acc + s.amount, 0);
      expect(Math.round(sum * 100) / 100).toBe(100);
    });

    it('splits by shares proportionally', () => {
      // Shares: m1=2 shares, m2=1 share, m3=1 share. Total=4 shares.
      // ₹100 / 4 = ₹25 per share -> m1: 50, m2: 25, m3: 25
      const customInputs = { m1: 2, m2: 1, m3: 1 };
      const splits = BalanceCalculator.calculateSplitAmounts(100, 'SHARES', members, customInputs);

      expect(splits[0].amount).toBe(50);
      expect(splits[1].amount).toBe(25);
      expect(splits[2].amount).toBe(25);
    });
  });

  describe('Group Balances and Net Calculation', () => {
    it('calculates net balances for a single expense correctly', () => {
      // Aaditya (m1) pays ₹300 for dinner, split equally among m1, m2, m3 (₹100 each).
      // m1 paid 300, owes 100 -> net +200
      // m2 paid 0, owes 100 -> net -100
      // m3 paid 0, owes 100 -> net -100
      const expense: Expense = {
        id: 'exp_1',
        groupId: testGroup.id,
        title: 'Dinner',
        amount: 300,
        currency: 'INR',
        currencySymbol: '₹',
        category: 'FOOD',
        paidById: 'm1',
        paidByName: 'Aaditya',
        splitType: 'EQUAL',
        splits: [
          { memberId: 'm1', memberName: 'Aaditya', amount: 100 },
          { memberId: 'm2', memberName: 'Priya', amount: 100 },
          { memberId: 'm3', memberName: 'Rahul', amount: 100 },
        ],
        date: '2026-01-01',
        createdAt: '2026-01-01',
        updatedAt: '2026-01-01',
      };

      const summary = BalanceCalculator.calculateGroupBalances(
        testGroup,
        [expense],
        [],
        'm1'
      );

      expect(summary.totalExpenses).toBe(300);
      expect(summary.memberBalances.m1).toBe(200);
      expect(summary.memberBalances.m2).toBe(-100);
      expect(summary.memberBalances.m3).toBe(-100);

      expect(summary.userBalance).toBe(200);
      expect(summary.userPaid).toBe(300);
      expect(summary.userOwed).toBe(200);
      expect(summary.userOwes).toBe(0);

      // Debts: Priya owes Aaditya 100, Rahul owes Aaditya 100
      expect(summary.debts).toHaveLength(2);
      expect(summary.debts).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ fromMemberId: 'm2', toMemberId: 'm1', amount: 100 }),
          expect.objectContaining({ fromMemberId: 'm3', toMemberId: 'm1', amount: 100 }),
        ])
      );
    });

    it('updates balances when a settlement is recorded', () => {
      // Expense: Aaditya paid 300. Priya owes 100, Rahul owes 100.
      const expense: Expense = {
        id: 'exp_1',
        groupId: testGroup.id,
        title: 'Dinner',
        amount: 300,
        currency: 'INR',
        currencySymbol: '₹',
        category: 'FOOD',
        paidById: 'm1',
        paidByName: 'Aaditya',
        splitType: 'EQUAL',
        splits: [
          { memberId: 'm1', memberName: 'Aaditya', amount: 100 },
          { memberId: 'm2', memberName: 'Priya', amount: 100 },
          { memberId: 'm3', memberName: 'Rahul', amount: 100 },
        ],
        date: '2026-01-01',
        createdAt: '2026-01-01',
        updatedAt: '2026-01-01',
      };

      // Settlement: Priya pays Aaditya ₹100
      const settlement: Settlement = {
        id: 'stl_1',
        groupId: testGroup.id,
        fromMemberId: 'm2',
        fromMemberName: 'Priya',
        toMemberId: 'm1',
        toMemberName: 'Aaditya',
        amount: 100,
        currency: 'INR',
        currencySymbol: '₹',
        date: '2026-01-02',
        paymentMethod: 'UPI',
        createdAt: '2026-01-02',
      };

      const summary = BalanceCalculator.calculateGroupBalances(
        testGroup,
        [expense],
        [settlement],
        'm1'
      );

      // Priya is now completely settled (0)!
      expect(summary.memberBalances.m2).toBe(0);
      // Aaditya is now only owed 100 (from Rahul)
      expect(summary.memberBalances.m1).toBe(100);
      expect(summary.memberBalances.m3).toBe(-100);

      expect(summary.debts).toHaveLength(1);
      expect(summary.debts[0]).toEqual(
        expect.objectContaining({ fromMemberId: 'm3', toMemberId: 'm1', amount: 100 })
      );
    });
  });

  describe('Debt Minimization (Min-Cash-Flow Algorithm)', () => {
    it('simplifies circular debt: A owes B ₹100, B owes C ₹100 -> A owes C ₹100', () => {
      // 3 members: A (m1), B (m2), C (m3)
      // Net balances: A owes 100 (-100), B is even (0), C is owed 100 (+100)
      const netBalances = {
        m1: -100,
        m2: 0,
        m3: 100,
      };

      const simplified = BalanceCalculator.simplifyDebts(members, netBalances);

      // B is eliminated completely, only 1 transaction remains:
      expect(simplified).toHaveLength(1);
      expect(simplified[0]).toEqual({
        fromMemberId: 'm1',
        fromMemberName: 'Aaditya',
        toMemberId: 'm3',
        toMemberName: 'Rahul',
        amount: 100,
      });
    });

    it('minimizes 4-member complex debt network efficiently', () => {
      const fourMembers: GroupMember[] = [
        ...members,
        { id: 'm4', name: 'Sneha', role: 'MEMBER', joinedAt: '2026-01-01' },
      ];

      // Net balances:
      // m1 (Aaditya): -50
      // m2 (Priya): -150
      // m3 (Rahul): +100
      // m4 (Sneha): +100
      // Sum = 0
      const netBalances = {
        m1: -50,
        m2: -150,
        m3: 100,
        m4: 100,
      };

      const simplified = BalanceCalculator.simplifyDebts(fourMembers, netBalances);

      // Total payments should exactly satisfy all creditors
      const totalTransferred = simplified.reduce((sum, d) => sum + d.amount, 0);
      expect(totalTransferred).toBe(200);

      // Max 3 transactions needed to settle 4 people (N-1)
      expect(simplified.length).toBeLessThanOrEqual(3);
    });
  });

  describe('Overall User Metrics Across Multiple Groups', () => {
    it('aggregates balances across groups correctly', () => {
      const group2: Group = {
        ...testGroup,
        id: 'grp_test_2',
        name: 'Flat Rent & Bills',
      };

      // In Group 1: User m1 is owed ₹200
      const exp1: Expense = {
        id: 'e1',
        groupId: 'grp_test_1',
        title: 'Cab',
        amount: 300,
        currency: 'INR',
        currencySymbol: '₹',
        category: 'TRAVEL',
        paidById: 'm1',
        paidByName: 'Aaditya',
        splitType: 'EQUAL',
        splits: [
          { memberId: 'm1', memberName: 'Aaditya', amount: 100 },
          { memberId: 'm2', memberName: 'Priya', amount: 100 },
          { memberId: 'm3', memberName: 'Rahul', amount: 100 },
        ],
        date: '2026-01-01',
        createdAt: '2026-01-01',
        updatedAt: '2026-01-01',
      };

      // In Group 2: Priya paid ₹600. User m1 owes ₹200.
      const exp2: Expense = {
        id: 'e2',
        groupId: 'grp_test_2',
        title: 'Groceries',
        amount: 600,
        currency: 'INR',
        currencySymbol: '₹',
        category: 'GROCERIES',
        paidById: 'm2',
        paidByName: 'Priya',
        splitType: 'EQUAL',
        splits: [
          { memberId: 'm1', memberName: 'Aaditya', amount: 200 },
          { memberId: 'm2', memberName: 'Priya', amount: 200 },
          { memberId: 'm3', memberName: 'Rahul', amount: 200 },
        ],
        date: '2026-01-02',
        createdAt: '2026-01-02',
        updatedAt: '2026-01-02',
      };

      const metrics = BalanceCalculator.calculateOverallUserMetrics(
        'm1',
        [testGroup, group2],
        [exp1, exp2],
        []
      );

      // User m1 is owed 200 in group 1, and owes 200 in group 2.
      expect(metrics.totalOwed).toBe(200);
      expect(metrics.totalOwe).toBe(200);
      expect(metrics.netBalance).toBe(0);

      // Recent activities has both expenses sorted newest first
      expect(metrics.recentActivities).toHaveLength(2);
      expect(metrics.recentActivities[0].id).toBe('e2');
      expect(metrics.recentActivities[1].id).toBe('e1');
    });
  });
});
