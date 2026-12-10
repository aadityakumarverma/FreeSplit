import { Schema, model, Document, Types } from 'mongoose';
import {
  CurrencyCode,
  CURRENCIES,
  GroupType,
  GROUP_TYPES,
  MemberRole,
  MEMBER_ROLES,
  SplitType,
  SPLIT_TYPES,
} from '../constants';

export interface IGroupMember {
  userId: Types.ObjectId;
  name: string;
  email?: string;
  avatar?: string;
  role: MemberRole;
  joinedAt: Date;
}

export interface IGroupSettings {
  defaultSplitType: SplitType;
  simplifyDebts: boolean;
  membersCanAddExpenses: boolean;
  membersCanInvite: boolean;
  visibility: 'PRIVATE' | 'INVITE_ONLY';
}

export interface IGroup extends Document {
  _id: Types.ObjectId;
  name: string;
  description?: string;
  type: GroupType;
  currency: CurrencyCode;
  currencySymbol: string;
  icon: string;
  clientId?: string;
  ownerId: Types.ObjectId;
  members: IGroupMember[];
  settings: IGroupSettings;
  createdAt: Date;
  updatedAt: Date;
}

const GroupMemberSchema = new Schema<IGroupMember>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true },
    email: { type: String },
    avatar: { type: String },
    role: { type: String, enum: MEMBER_ROLES, default: 'MEMBER' },
    joinedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const GroupSettingsSchema = new Schema<IGroupSettings>(
  {
    defaultSplitType: { type: String, enum: SPLIT_TYPES, default: 'EQUAL' },
    simplifyDebts: { type: Boolean, default: true },
    membersCanAddExpenses: { type: Boolean, default: true },
    membersCanInvite: { type: Boolean, default: true },
    visibility: { type: String, enum: ['PRIVATE', 'INVITE_ONLY'], default: 'PRIVATE' },
  },
  { _id: false }
);

const GroupSchema = new Schema<IGroup>(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    type: { type: String, enum: GROUP_TYPES, default: 'OTHER' },
    currency: { type: String, enum: CURRENCIES, default: 'INR' },
    currencySymbol: { type: String, default: '₹' },
    icon: { type: String, default: '💰' },
    clientId: { type: String, trim: true },
    ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    members: { type: [GroupMemberSchema], default: [] },
    settings: { type: GroupSettingsSchema, default: () => ({}) },
  },
  { timestamps: true }
);

// Index to quickly find groups a user belongs to
GroupSchema.index({ 'members.userId': 1 });
GroupSchema.index(
  { ownerId: 1, clientId: 1 },
  { unique: true, partialFilterExpression: { clientId: { $type: 'string' } } }
);

export const Group = model<IGroup>('Group', GroupSchema);
