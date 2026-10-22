import { Group, GroupMember } from '../models/Group';
import {
  Expense,
  ExpenseSplit,
  Settlement,
  SplitType,
  DebtRelation,
} from '../models/Expense';

export interface GroupBalanceSummary {
  groupId: string;
  totalExpenses: number;
  memberBalances: Record<string, number>; // Net balance: +ve = is owed, -ve = owes
  totalPaidByMember: Record<string, number>; // Gross amount paid out of pocket
  totalShareByMember: Record<string, number>; // Gross share of expenses
  debts: DebtRelation[]; // Who owes whom (simplified or direct)
  userBalance: number; // Current logged in user balance in this group
  userPaid: number;
  userOwed: number; // Amount others owe the user in this group
  userOwes: number; // Amount user owes others in this group
}

export interface UserOverallMetrics {
  netBalance: number; // totalOwed - totalOwe
  totalOwed: number; // Total amount user is owed across all groups (+ve)
  totalOwe: number; // Total amount user owes others across all groups (+ve)
  groupSummaries: Record<string, GroupBalanceSummary>;
  recentActivities: ActivityItem[];
}

export interface ActivityItem {
  id: string;
  type: 'EXPENSE' | 'SETTLEMENT';
  title: string;
  amount: number;
  currencySymbol: string;
  date: string;
  groupId: string;
  groupName: string;
  primaryParticipant: string; // e.g. "Aaditya paid" or "Priya paid Aaditya"
  secondaryParticipant?: string;
  userNetEffect: number; // +ve if user received/is owed, -ve if user paid/owes, 0 if uninvolved
}

const roundToTwo = (num: number): number => {
  return Math.round((num + Number.EPSILON) * 100) / 100;
};

export class BalanceCalculator {
  /**
   * Automatically calculates split amounts per member based on SplitType and custom inputs
   */
  static calculateSplitAmounts(
    totalAmount: number,
    splitType: SplitType,
    participatingMembers: Array<{ id: string; name: string }>,
    customInputs?: Record<string, number>
  ): ExpenseSplit[] {
    const count = participatingMembers.length;
    if (count === 0) return [];

    const cleanTotal = roundToTwo(totalAmount);

    switch (splitType) {
      case 'EQUAL': {
        const baseAmount = Math.floor((cleanTotal / count) * 100) / 100;
        let remainder = roundToTwo(cleanTotal - baseAmount * count);

        return participatingMembers.map((m) => {
          let memberAmount = baseAmount;
          if (remainder > 0.009) {
            memberAmount = roundToTwo(memberAmount + 0.01);
            remainder = roundToTwo(remainder - 0.01);
          }
          return {
            memberId: m.id,
            memberName: m.name,
            amount: memberAmount,
          };
        });
      }

      case 'EXACT': {
        return participatingMembers.map((m) => {
          const exact = roundToTwo(customInputs?.[m.id] || 0);
          return {
            memberId: m.id,
            memberName: m.name,
            amount: exact,
            exactAmount: exact,
          };
        });
      }

      case 'PERCENTAGE': {
        let allocated = 0;
        const splits = participatingMembers.map((m) => {
          const pct = customInputs?.[m.id] || 0;
          let amount = Math.floor(((cleanTotal * pct) / 100) * 100) / 100;
          allocated = roundToTwo(allocated + amount);
          return {
            memberId: m.id,
            memberName: m.name,
            amount,
            percentage: pct,
          };
        });

        // Distribute rounding difference to first member
        const diff = roundToTwo(cleanTotal - allocated);
        if (Math.abs(diff) >= 0.01 && splits.length > 0) {
          splits[0].amount = roundToTwo(splits[0].amount + diff);
        }

        return splits;
      }

      case 'SHARES': {
        let totalShares = 0;
        participatingMembers.forEach((m) => {
          totalShares += Math.max(1, customInputs?.[m.id] || 1);
        });

        let allocated = 0;
        const splits = participatingMembers.map((m) => {
          const share = Math.max(1, customInputs?.[m.id] || 1);
          const shareAmount = Math.floor(((cleanTotal * share) / totalShares) * 100) / 100;
          allocated = roundToTwo(allocated + shareAmount);
          return {
            memberId: m.id,
            memberName: m.name,
            amount: shareAmount,
            shares: share,
          };
        });

        const diff = roundToTwo(cleanTotal - allocated);
        if (Math.abs(diff) >= 0.01 && splits.length > 0) {
          splits[0].amount = roundToTwo(splits[0].amount + diff);
        }

        return splits;
      }

      default:
        return participatingMembers.map((m) => ({
          memberId: m.id,
          memberName: m.name,
          amount: roundToTwo(cleanTotal / count),
        }));
    }
  }

  /**
   * Calculates comprehensive balance summaries for a single group
   */
  static calculateGroupBalances(
    group: Group,
    expenses: Expense[],
    settlements: Settlement[],
    currentUserId?: string
  ): GroupBalanceSummary {
    const memberBalances: Record<string, number> = {};
    const totalPaidByMember: Record<string, number> = {};
    const totalShareByMember: Record<string, number> = {};

    // Initialize all group members with 0
    group.members.forEach((m) => {
      memberBalances[m.id] = 0;
      totalPaidByMember[m.id] = 0;
      totalShareByMember[m.id] = 0;
    });

    let totalExpenses = 0;

    // 1. Process Expenses
    expenses.forEach((expense) => {
      totalExpenses = roundToTwo(totalExpenses + expense.amount);

      // Payer gets positive net credit
      const currentPaid = totalPaidByMember[expense.paidById] || 0;
      totalPaidByMember[expense.paidById] = roundToTwo(currentPaid + expense.amount);
      memberBalances[expense.paidById] = roundToTwo(
        (memberBalances[expense.paidById] || 0) + expense.amount
      );

      // Each participant owes their split share
      expense.splits.forEach((split) => {
        const currentShare = totalShareByMember[split.memberId] || 0;
        totalShareByMember[split.memberId] = roundToTwo(currentShare + split.amount);
        memberBalances[split.memberId] = roundToTwo(
          (memberBalances[split.memberId] || 0) - split.amount
        );
      });
    });

    // 2. Process Settlements
    settlements.forEach((stl) => {
      // fromMember paid money to settle their debt -> their balance goes UP (less negative)
      memberBalances[stl.fromMemberId] = roundToTwo(
        (memberBalances[stl.fromMemberId] || 0) + stl.amount
      );
      // toMember received money -> their balance goes DOWN (less positive)
      memberBalances[stl.toMemberId] = roundToTwo(
        (memberBalances[stl.toMemberId] || 0) - stl.amount
      );
    });

    // 3. Compute Debts (Simplified or Direct)
    const simplify = group.settings?.simplifyDebts !== false;
    const debts = simplify
      ? this.simplifyDebts(group.members, memberBalances)
      : this.calculateDirectDebts(group.members, expenses, settlements);

    // 4. Calculate Current User Specific Metrics
    const resolvedUserId = currentUserId || group.members[0]?.id;
    const userBalance = memberBalances[resolvedUserId] || 0;
    const userPaid = totalPaidByMember[resolvedUserId] || 0;

    let userOwed = 0;
    let userOwes = 0;
    debts.forEach((debt) => {
      if (debt.toMemberId === resolvedUserId) {
        userOwed = roundToTwo(userOwed + debt.amount);
      } else if (debt.fromMemberId === resolvedUserId) {
        userOwes = roundToTwo(userOwes + debt.amount);
      }
    });

    return {
      groupId: group.id,
      totalExpenses,
      memberBalances,
      totalPaidByMember,
      totalShareByMember,
      debts,
      userBalance,
      userPaid,
      userOwed,
      userOwes,
    };
  }

  /**
   * Min-Cash-Flow Algorithm: Minimizes number of transactions across all members
   */
  static simplifyDebts(
    members: GroupMember[],
    netBalances: Record<string, number>
  ): DebtRelation[] {
    const memberNameMap: Record<string, string> = {};
    members.forEach((m) => {
      memberNameMap[m.id] = m.name;
    });

    interface BalanceNode {
      id: string;
      name: string;
      balance: number;
    }

    const debtors: BalanceNode[] = [];
    const creditors: BalanceNode[] = [];

    members.forEach((m) => {
      const bal = roundToTwo(netBalances[m.id] || 0);
      if (bal < -0.009) {
        debtors.push({ id: m.id, name: m.name, balance: -bal }); // positive amount owed
      } else if (bal > 0.009) {
        creditors.push({ id: m.id, name: m.name, balance: bal });
      }
    });

    // Sort to optimize matching: largest debtor with largest creditor
    debtors.sort((a, b) => b.balance - a.balance);
    creditors.sort((a, b) => b.balance - a.balance);

    const result: DebtRelation[] = [];
    let dIndex = 0;
    let cIndex = 0;

    while (dIndex < debtors.length && cIndex < creditors.length) {
      const debtor = debtors[dIndex];
      const creditor = creditors[cIndex];

      const transferAmount = roundToTwo(Math.min(debtor.balance, creditor.balance));

      if (transferAmount > 0.009) {
        result.push({
          fromMemberId: debtor.id,
          fromMemberName: debtor.name,
          toMemberId: creditor.id,
          toMemberName: creditor.name,
          amount: transferAmount,
        });
      }

      debtor.balance = roundToTwo(debtor.balance - transferAmount);
      creditor.balance = roundToTwo(creditor.balance - transferAmount);

      if (debtor.balance <= 0.009) {
        dIndex++;
      }
      if (creditor.balance <= 0.009) {
        cIndex++;
      }
    }

    return result;
  }

  /**
   * Calculates pairwise direct debts without debt simplification
   */
  static calculateDirectDebts(
    members: GroupMember[],
    expenses: Expense[],
    settlements: Settlement[]
  ): DebtRelation[] {
    const memberNameMap: Record<string, string> = {};
    members.forEach((m) => {
      memberNameMap[m.id] = m.name;
    });

    // Pairwise matrix: matrix[A][B] = amount A owes B
    const matrix: Record<string, Record<string, number>> = {};
    members.forEach((m1) => {
      matrix[m1.id] = {};
      members.forEach((m2) => {
        matrix[m1.id][m2.id] = 0;
      });
    });

    expenses.forEach((expense) => {
      const payerId = expense.paidById;
      expense.splits.forEach((split) => {
        if (split.memberId !== payerId && matrix[split.memberId] && matrix[split.memberId][payerId] !== undefined) {
          matrix[split.memberId][payerId] = roundToTwo(
            matrix[split.memberId][payerId] + split.amount
          );
        }
      });
    });

    settlements.forEach((stl) => {
      if (matrix[stl.fromMemberId] && matrix[stl.fromMemberId][stl.toMemberId] !== undefined) {
        matrix[stl.fromMemberId][stl.toMemberId] = roundToTwo(
          matrix[stl.fromMemberId][stl.toMemberId] - stl.amount
        );
      }
    });

    const debts: DebtRelation[] = [];
    const memberIds = members.map((m) => m.id);

    for (let i = 0; i < memberIds.length; i++) {
      for (let j = i + 1; j < memberIds.length; j++) {
        const idA = memberIds[i];
        const idB = memberIds[j];

        const aOwesB = matrix[idA]?.[idB] || 0;
        const bOwesA = matrix[idB]?.[idA] || 0;
        const net = roundToTwo(aOwesB - bOwesA);

        if (net > 0.009) {
          debts.push({
            fromMemberId: idA,
            fromMemberName: memberNameMap[idA] || idA,
            toMemberId: idB,
            toMemberName: memberNameMap[idB] || idB,
            amount: net,
          });
        } else if (net < -0.009) {
          debts.push({
            fromMemberId: idB,
            fromMemberName: memberNameMap[idB] || idB,
            toMemberId: idA,
            toMemberName: memberNameMap[idA] || idA,
            amount: -net,
          });
        }
      }
    }

    return debts;
  }

  /**
   * Calculates metrics across the whole app for the logged in user
   */
  static calculateOverallUserMetrics(
    currentUserId: string,
    groups: Group[],
    allExpenses: Expense[],
    allSettlements: Settlement[]
  ): UserOverallMetrics {
    let totalOwed = 0;
    let totalOwe = 0;
    const groupSummaries: Record<string, GroupBalanceSummary> = {};

    groups.forEach((group) => {
      const groupExpenses = allExpenses.filter((e) => e.groupId === group.id);
      const groupSettlements = allSettlements.filter((s) => s.groupId === group.id);

      const summary = this.calculateGroupBalances(
        group,
        groupExpenses,
        groupSettlements,
        currentUserId
      );

      groupSummaries[group.id] = summary;

      if (summary.userBalance > 0) {
        totalOwed = roundToTwo(totalOwed + summary.userBalance);
      } else if (summary.userBalance < 0) {
        totalOwe = roundToTwo(totalOwe + Math.abs(summary.userBalance));
      }
    });

    const netBalance = roundToTwo(totalOwed - totalOwe);

    // Build unified sorted activity list
    const groupMap = new Map<string, Group>();
    groups.forEach((g) => groupMap.set(g.id, g));

    const activities: ActivityItem[] = [];

    allExpenses.forEach((exp) => {
      const grp = groupMap.get(exp.groupId);
      const isPayer = exp.paidById === currentUserId;
      const userSplit = exp.splits.find((s) => s.memberId === currentUserId);

      let userNetEffect = 0;
      if (isPayer && userSplit) {
        userNetEffect = roundToTwo(exp.amount - userSplit.amount);
      } else if (isPayer && !userSplit) {
        userNetEffect = roundToTwo(exp.amount);
      } else if (!isPayer && userSplit) {
        userNetEffect = roundToTwo(-userSplit.amount);
      }

      activities.push({
        id: exp.id,
        type: 'EXPENSE',
        title: exp.title,
        amount: exp.amount,
        currencySymbol: exp.currencySymbol,
        date: exp.date,
        groupId: exp.groupId,
        groupName: grp?.name || 'Group',
        primaryParticipant: isPayer ? 'You paid' : `${exp.paidByName} paid`,
        userNetEffect,
      });
    });

    allSettlements.forEach((stl) => {
      const grp = groupMap.get(stl.groupId);
      const isSender = stl.fromMemberId === currentUserId;
      const isReceiver = stl.toMemberId === currentUserId;

      let userNetEffect = 0;
      if (isSender) userNetEffect = roundToTwo(-stl.amount);
      if (isReceiver) userNetEffect = roundToTwo(stl.amount);

      activities.push({
        id: stl.id,
        type: 'SETTLEMENT',
        title: 'Payment Settlement',
        amount: stl.amount,
        currencySymbol: stl.currencySymbol,
        date: stl.date,
        groupId: stl.groupId,
        groupName: grp?.name || 'Group',
        primaryParticipant: isSender ? 'You paid' : `${stl.fromMemberName} paid`,
        secondaryParticipant: isReceiver ? 'You' : stl.toMemberName,
        userNetEffect,
      });
    });

    // Sort newest first
    activities.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    return {
      netBalance,
      totalOwed,
      totalOwe,
      groupSummaries,
      recentActivities: activities.slice(0, 20),
    };
  }
}
