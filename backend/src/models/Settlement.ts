import { Schema, model, Document, Types } from 'mongoose';
import { CurrencyCode, CURRENCIES, PaymentMethod, PAYMENT_METHODS } from '../constants';

export interface ISettlement extends Document {
  _id: Types.ObjectId;
  groupId: Types.ObjectId;
  fromMemberId: Types.ObjectId;
  fromMemberName: string;
  toMemberId: Types.ObjectId;
  toMemberName: string;
  amount: number;
  currency: CurrencyCode;
  currencySymbol: string;
  date: Date;
  paymentMethod: PaymentMethod;
  notes?: string;
  clientId?: string;
  createdAt: Date;
  updatedAt: Date;
}

const SettlementSchema = new Schema<ISettlement>(
  {
    groupId: { type: Schema.Types.ObjectId, ref: 'Group', required: true, index: true },
    fromMemberId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    fromMemberName: { type: String, required: true },
    toMemberId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    toMemberName: { type: String, required: true },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, enum: CURRENCIES, default: 'INR' },
    currencySymbol: { type: String, default: '₹' },
    date: { type: Date, default: Date.now },
    paymentMethod: { type: String, enum: PAYMENT_METHODS, default: 'UPI' },
    notes: { type: String, trim: true },
    clientId: { type: String, trim: true },
  },
  { timestamps: true }
);

SettlementSchema.index(
  { groupId: 1, clientId: 1 },
  { unique: true, partialFilterExpression: { clientId: { $type: 'string' } } }
);

export const Settlement = model<ISettlement>('Settlement', SettlementSchema);
