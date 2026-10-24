import { Schema, model, Document, Types } from 'mongoose';

export interface IDeviceToken {
  token: string;
  platform: 'android' | 'ios';
  updatedAt: Date;
}

export interface IUser extends Document {
  _id: Types.ObjectId;
  googleId: string;
  email: string;
  name: string;
  avatar?: string;
  deviceTokens: IDeviceToken[];
  refreshToken?: string;
  createdAt: Date;
  updatedAt: Date;
}

const DeviceTokenSchema = new Schema<IDeviceToken>(
  {
    token: { type: String, required: true },
    platform: { type: String, enum: ['android', 'ios'], required: true },
    updatedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const UserSchema = new Schema<IUser>(
  {
    googleId: { type: String, required: true, unique: true, index: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    avatar: { type: String },
    deviceTokens: { type: [DeviceTokenSchema], default: [] },
    refreshToken: { type: String },
  },
  { timestamps: true }
);

export const User = model<IUser>('User', UserSchema);
