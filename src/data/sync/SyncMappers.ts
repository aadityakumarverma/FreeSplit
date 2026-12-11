import { Group } from '../../domain/models/Group';
import { Expense, Settlement } from '../../domain/models/Expense';

export function mapGroupFromApi(doc: any): Group {
  return {
    id: doc._id?.toString() || doc.id,
    clientId: doc.clientId,
    syncStatus: 'SYNCED',
    name: doc.name,
    description: doc.description,
    type: doc.type || 'OTHER',
    currency: doc.currency || 'INR',
    currencySymbol: doc.currencySymbol || '₹',
    icon: doc.icon || 'vault',
    ownerId: doc.ownerId?.toString() || doc.ownerId,
    members: (doc.members || []).map((m: any) => ({
      id: (m.userId || m.id || m._id)?.toString(),
      name: m.name,
      email: m.email,
      avatar: m.avatar || m.name?.charAt(0).toUpperCase(),
      role: m.role || 'MEMBER',
      joinedAt:
        typeof m.joinedAt === 'string'
          ? m.joinedAt
          : m.joinedAt
          ? new Date(m.joinedAt).toISOString()
          : new Date().toISOString(),
    })),
    settings: doc.settings || {
      defaultSplitType: 'EQUAL',
      simplifyDebts: true,
      membersCanAddExpenses: true,
      membersCanInvite: true,
      visibility: 'PRIVATE',
    },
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

export function mapExpenseFromApi(doc: any): Expense {
  return {
    id: doc._id?.toString() || doc.id,
    clientId: doc.clientId,
    syncStatus: 'SYNCED',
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

export function mapSettlementFromApi(doc: any): Settlement {
  return {
    id: doc._id?.toString() || doc.id,
    clientId: doc.clientId,
    syncStatus: 'SYNCED',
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
