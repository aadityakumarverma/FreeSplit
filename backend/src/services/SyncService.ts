import { Types } from 'mongoose';
import { Group, IGroup } from '../models/Group';
import { Expense } from '../models/Expense';
import { Settlement } from '../models/Settlement';
import { User } from '../models/User';
import { GroupService } from './GroupService';
import { ExpenseService } from './ExpenseService';
import { SettlementService } from './SettlementService';
import { CURRENCY_SYMBOLS, CurrencyCode } from '../constants';

const GUEST_IDS = new Set(['current_user', 'owner_user', 'guest_local']);

function isValidObjectId(id?: string): boolean {
  return Boolean(id && /^[a-fA-F0-9]{24}$/.test(id) && Types.ObjectId.isValid(id));
}

export interface SyncPushPayload {
  groups?: Array<{
    clientId: string;
    name: string;
    description?: string;
    type?: string;
    currency?: CurrencyCode;
    icon?: string;
    members?: Array<{
      id?: string;
      userId?: string;
      name: string;
      email?: string;
      avatar?: string;
      role?: 'OWNER' | 'ADMIN' | 'MEMBER';
    }>;
    settings?: any;
  }>;
  groupUpdates?: Array<{
    groupId: string;
    updates: Record<string, any>;
  }>;
  groupDeletions?: string[];
  expenses?: Array<{
    clientId: string;
    groupId: string;
    title: string;
    amount: number;
    currency?: CurrencyCode;
    category?: string;
    paidById?: string;
    paidByName?: string;
    splitType?: string;
    splits: Array<{
      memberId: string;
      memberName: string;
      amount: number;
      percentage?: number;
      shares?: number;
      exactAmount?: number;
    }>;
    date?: string;
    notes?: string;
  }>;
  expenseDeletions?: string[];
  settlements?: Array<{
    clientId: string;
    groupId: string;
    fromMemberId?: string;
    fromMemberName?: string;
    toMemberId: string;
    toMemberName: string;
    amount: number;
    currency?: CurrencyCode;
    paymentMethod?: string;
    date?: string;
    notes?: string;
  }>;
  settlementDeletions?: string[];
}

export class SyncService {
  /**
   * Resolves a local member ID against the current user and group member mappings.
   */
  private static resolveMemberId(
    rawId: string | undefined,
    memberName: string | undefined,
    userId: string,
    groupMemberMap: Record<string, string>,
    group: IGroup | null
  ): string {
    if (!rawId || GUEST_IDS.has(rawId)) {
      return userId;
    }
    if (groupMemberMap[rawId]) {
      return groupMemberMap[rawId];
    }
    if (isValidObjectId(rawId)) {
      return rawId;
    }
    if (group && memberName) {
      const byName = group.members.find(
        (m) => m.name.trim().toLowerCase() === memberName.trim().toLowerCase()
      );
      if (byName) return byName.userId.toString();
    }
    return userId;
  }

  static async pushSync(userId: string, payload: SyncPushPayload) {
    const creator = await User.findById(userId);
    if (!creator) {
      throw new Error('Authenticated user not found');
    }

    const groupIdMap: Record<string, string> = {};
    const expenseIdMap: Record<string, string> = {};
    const settlementIdMap: Record<string, string> = {};
    const memberIdMaps: Record<string, Record<string, string>> = {};
    const syncedGroups: any[] = [];
    const syncedExpenses: any[] = [];
    const syncedSettlements: any[] = [];
    const errors: Array<{ entity: string; id: string; message: string }> = [];

    const groupCache = new Map<string, IGroup>();

    // 1. Push Groups (create idempotently by ownerId + clientId)
    for (const g of payload.groups || []) {
      try {
        const localMemberMap: Record<string, string> = {
          current_user: userId,
          owner_user: userId,
          guest_local: userId,
        };

        let groupDoc = await Group.findOne({
          ownerId: creator._id,
          clientId: g.clientId,
        });

        if (!groupDoc) {
          const currency: CurrencyCode = (g.currency as CurrencyCode) || 'INR';
          const currencySymbol = CURRENCY_SYMBOLS[currency] || '₹';

          const members: any[] = [
            {
              userId: creator._id,
              name: creator.name,
              email: creator.email,
              avatar: creator.avatar,
              role: 'OWNER' as const,
              joinedAt: new Date(),
            },
          ];

          for (const m of g.members || []) {
            const localMemberId = (m.id || m.userId || '').toString();
            if (
              localMemberId === userId ||
              GUEST_IDS.has(localMemberId) ||
              (m.email && m.email.toLowerCase() === creator.email.toLowerCase()) ||
              m.role === 'OWNER'
            ) {
              if (localMemberId) {
                localMemberMap[localMemberId] = userId;
              }
              continue;
            }

            let resolvedObjId: Types.ObjectId | null = null;
            if (isValidObjectId(localMemberId)) {
              resolvedObjId = new Types.ObjectId(localMemberId);
            } else if (m.email) {
              const existingUser = await User.findOne({ email: m.email.toLowerCase() }).select('_id');
              if (existingUser) resolvedObjId = existingUser._id;
            }
            const finalObjId = resolvedObjId || new Types.ObjectId();
            if (localMemberId) {
              localMemberMap[localMemberId] = finalObjId.toString();
            }

            members.push({
              userId: finalObjId,
              name: m.name,
              email: m.email,
              avatar: m.avatar,
              role: m.role || 'MEMBER',
              joinedAt: new Date(),
            });
          }

          groupDoc = await Group.create({
            name: g.name,
            description: g.description,
            type: g.type || 'OTHER',
            currency,
            currencySymbol,
            icon: g.icon || '💰',
            clientId: g.clientId,
            ownerId: creator._id,
            members,
            settings: g.settings || {},
          });
        } else {
          // Rebuild localMemberMap against existing group members by email/name
          for (const m of g.members || []) {
            const localMemberId = (m.id || m.userId || '').toString();
            if (!localMemberId) continue;
            if (GUEST_IDS.has(localMemberId) || m.role === 'OWNER') {
              localMemberMap[localMemberId] = userId;
              continue;
            }
            const matched = groupDoc.members.find(
              (gm) =>
                gm.userId.toString() === localMemberId ||
                (m.email && gm.email?.toLowerCase() === m.email.toLowerCase()) ||
                gm.name.trim().toLowerCase() === m.name.trim().toLowerCase()
            );
            if (matched) {
              localMemberMap[localMemberId] = matched.userId.toString();
            }
          }
        }

        const serverId = groupDoc._id.toString();
        groupIdMap[g.clientId] = serverId;
        memberIdMaps[g.clientId] = localMemberMap;
        memberIdMaps[serverId] = localMemberMap;
        groupCache.set(serverId, groupDoc);
        syncedGroups.push(groupDoc);
      } catch (err: any) {
        errors.push({
          entity: 'GROUP',
          id: g.clientId,
          message: err?.message || 'Failed to sync group',
        });
      }
    }

    // 2. Group Updates
    for (const u of payload.groupUpdates || []) {
      const targetId = groupIdMap[u.groupId] || u.groupId;
      if (!isValidObjectId(targetId)) continue;
      try {
        const updated = await GroupService.updateGroup(targetId, userId, u.updates);
        groupCache.set(targetId, updated);
        syncedGroups.push(updated);
      } catch (err: any) {
        errors.push({
          entity: 'GROUP_UPDATE',
          id: u.groupId,
          message: err?.message || 'Failed to update group',
        });
      }
    }

    // 3. Push Expenses
    for (const exp of payload.expenses || []) {
      const resolvedGroupId = groupIdMap[exp.groupId] || exp.groupId;
      if (!isValidObjectId(resolvedGroupId)) {
        errors.push({
          entity: 'EXPENSE',
          id: exp.clientId,
          message: `Target group ${exp.groupId} has not been synced yet`,
        });
        continue;
      }

      try {
        let groupDoc = groupCache.get(resolvedGroupId) || null;
        if (!groupDoc) {
          groupDoc = await Group.findById(resolvedGroupId);
          if (groupDoc) groupCache.set(resolvedGroupId, groupDoc);
        }

        const localMemberMap = memberIdMaps[exp.groupId] || memberIdMaps[resolvedGroupId] || {};
        const resolvedPaidById = this.resolveMemberId(
          exp.paidById,
          exp.paidByName,
          userId,
          localMemberMap,
          groupDoc
        );
        const resolvedPaidByName =
          resolvedPaidById === userId ? creator.name : exp.paidByName || creator.name;

        const resolvedSplits = (exp.splits || []).map((s) => {
          const resolvedMemberId = this.resolveMemberId(
            s.memberId,
            s.memberName,
            userId,
            localMemberMap,
            groupDoc
          );
          return {
            ...s,
            memberId: resolvedMemberId,
            memberName: resolvedMemberId === userId ? creator.name : s.memberName,
          };
        });

        const created = await ExpenseService.createExpense(userId, {
          ...exp,
          groupId: resolvedGroupId,
          paidById: resolvedPaidById,
          paidByName: resolvedPaidByName,
          splits: resolvedSplits,
        });

        expenseIdMap[exp.clientId] = created._id.toString();
        syncedExpenses.push(created);
      } catch (err: any) {
        errors.push({
          entity: 'EXPENSE',
          id: exp.clientId,
          message: err?.message || 'Failed to sync expense',
        });
      }
    }

    // 4. Push Settlements
    for (const stl of payload.settlements || []) {
      const resolvedGroupId = groupIdMap[stl.groupId] || stl.groupId;
      if (!isValidObjectId(resolvedGroupId)) {
        errors.push({
          entity: 'SETTLEMENT',
          id: stl.clientId,
          message: `Target group ${stl.groupId} has not been synced yet`,
        });
        continue;
      }

      try {
        let groupDoc = groupCache.get(resolvedGroupId) || null;
        if (!groupDoc) {
          groupDoc = await Group.findById(resolvedGroupId);
          if (groupDoc) groupCache.set(resolvedGroupId, groupDoc);
        }

        const localMemberMap = memberIdMaps[stl.groupId] || memberIdMaps[resolvedGroupId] || {};
        const resolvedFromId = this.resolveMemberId(
          stl.fromMemberId,
          stl.fromMemberName,
          userId,
          localMemberMap,
          groupDoc
        );
        const resolvedToId = this.resolveMemberId(
          stl.toMemberId,
          stl.toMemberName,
          userId,
          localMemberMap,
          groupDoc
        );

        const created = await SettlementService.createSettlement(userId, {
          ...stl,
          groupId: resolvedGroupId,
          fromMemberId: resolvedFromId,
          fromMemberName:
            resolvedFromId === userId ? creator.name : stl.fromMemberName || creator.name,
          toMemberId: resolvedToId,
          toMemberName: resolvedToId === userId ? creator.name : stl.toMemberName,
        });

        settlementIdMap[stl.clientId] = created._id.toString();
        syncedSettlements.push(created);
      } catch (err: any) {
        errors.push({
          entity: 'SETTLEMENT',
          id: stl.clientId,
          message: err?.message || 'Failed to sync settlement',
        });
      }
    }

    // 5. Deletions (idempotent: ignore already-deleted items)
    for (const expId of payload.expenseDeletions || []) {
      const targetId = expenseIdMap[expId] || expId;
      if (!isValidObjectId(targetId)) continue;
      try {
        await ExpenseService.deleteExpense(targetId, userId);
      } catch (err: any) {
        if (err?.statusCode !== 404) {
          errors.push({ entity: 'EXPENSE_DELETE', id: expId, message: err?.message || 'Delete failed' });
        }
      }
    }

    for (const stlId of payload.settlementDeletions || []) {
      const targetId = settlementIdMap[stlId] || stlId;
      if (!isValidObjectId(targetId)) continue;
      try {
        await SettlementService.deleteSettlement(targetId, userId);
      } catch (err: any) {
        if (err?.statusCode !== 404) {
          errors.push({
            entity: 'SETTLEMENT_DELETE',
            id: stlId,
            message: err?.message || 'Delete failed',
          });
        }
      }
    }

    for (const grpId of payload.groupDeletions || []) {
      const targetId = groupIdMap[grpId] || grpId;
      if (!isValidObjectId(targetId)) continue;
      try {
        await GroupService.deleteGroup(targetId, userId);
      } catch (err: any) {
        if (err?.statusCode !== 404) {
          errors.push({ entity: 'GROUP_DELETE', id: grpId, message: err?.message || 'Delete failed' });
        }
      }
    }

    return {
      idMap: {
        groups: groupIdMap,
        expenses: expenseIdMap,
        settlements: settlementIdMap,
        members: memberIdMaps,
      },
      syncedGroups,
      syncedExpenses,
      syncedSettlements,
      errors,
    };
  }

  /**
   * Pulls a full consistent snapshot of all groups, expenses, and settlements for the user.
   */
  static async pullSync(userId: string) {
    const groups = await Group.find({ 'members.userId': new Types.ObjectId(userId) })
      .sort({ updatedAt: -1 })
      .lean();

    const groupIds = groups.map((g) => g._id);

    const [expenses, settlements] = await Promise.all([
      groupIds.length > 0
        ? Expense.find({ groupId: { $in: groupIds } })
            .sort({ date: -1, createdAt: -1 })
            .lean()
        : Promise.resolve([]),
      groupIds.length > 0
        ? Settlement.find({ groupId: { $in: groupIds } })
            .sort({ date: -1, createdAt: -1 })
            .lean()
        : Promise.resolve([]),
    ]);

    return {
      groups,
      expenses,
      settlements,
      syncedAt: new Date().toISOString(),
    };
  }
}
