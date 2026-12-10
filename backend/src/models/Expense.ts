import { Schema, model, Document, Types } from 'mongoose';
import {
  CurrencyCode,
  CURRENCIES,
  ExpenseCategory,
  EXPENSE_CATEGORIES,
  SplitType,
  SPLIT_TYPES,
} from '../constants';

export interface IExpenseSplit {
  memberId: Types.ObjectId | string;
  memberName: string;
  amount: number;
  percentage?: number;
  shares?: number;
  exactAmount?: number;
}

export interface IExpense extends Document {
  _id: Types.ObjectId;
  groupId: Types.ObjectId;
  title: string;
  amount: number;
  currency: CurrencyCode;
  currencySymbol: string;
  category: ExpenseCategory;
  paidById: Types.ObjectId;
  paidByName: string;
  splitType: SplitType;
  splits: IExpenseSplit[];
  date: Date;
  notes?: string;
  clientId?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ExpenseSplitSchema = new Schema<IExpenseSplit>(
  {
    memberId: { type: Schema.Types.Mixed, required: true },
    memberName: { type: String, required: true },
    amount: { type: Number, required: true },
    percentage: { type: Number },
    shares: { type: Number },
    exactAmount: { type: Number },
  },
  { _id: false }
);

const ExpenseSchema = new Schema<IExpense>(
  {
    groupId: { type: Schema.Types.ObjectId, ref: 'Group', required: true, index: true },
    title: { type: String, required: true, trim: true },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, enum: CURRENCIES, default: 'INR' },
    currencySymbol: { type: String, default: '₹' },
    category: { type: String, enum: EXPENSE_CATEGORIES, default: 'GENERAL' },
    paidById: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    paidByName: { type: String, required: true },
    splitType: { type: String, enum: SPLIT_TYPES, default: 'EQUAL' },
    splits: { type: [ExpenseSplitSchema], required: true },
    date: { type: Date, default: Date.now },
    notes: { type: String, trim: true },
    clientId: { type: String, trim: true },
  },
  { timestamps: true }
);

ExpenseSchema.index(
  { groupId: 1, clientId: 1 },
  { unique: true, partialFilterExpression: { clientId: { $type: 'string' } } }
);

export const Expense = model<IExpense>('Expense', ExpenseSchema);
