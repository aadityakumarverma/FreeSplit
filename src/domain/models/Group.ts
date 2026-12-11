export type GroupType =
  | 'TRIP'
  | 'HOME'
  | 'COUPLE'
  | 'FRIENDS'
  | 'FAMILY'
  | 'OFFICE'
  | 'OTHER';

export type CurrencyCode = 'INR' | 'USD' | 'EUR' | 'GBP' | 'AED';

export type SplitType = 'EQUAL' | 'EXACT' | 'PERCENTAGE' | 'SHARES';

export type GroupVisibility = 'PRIVATE' | 'INVITE_ONLY';

export type MemberRole = 'OWNER' | 'ADMIN' | 'MEMBER';

export type SyncStatus = 'LOCAL_ONLY' | 'PENDING' | 'SYNCED' | 'FAILED';

export interface GroupMember {
  id: string;
  name: string;
  email?: string;
  avatar?: string;
  role: MemberRole;
  joinedAt: string;
}

export interface GroupSettings {
  defaultSplitType: SplitType;
  simplifyDebts: boolean;
  membersCanAddExpenses: boolean;
  membersCanInvite: boolean;
  visibility: GroupVisibility;
}

export interface Group {
  id: string;
  name: string;
  description?: string;
  type: GroupType;
  currency: CurrencyCode;
  currencySymbol: string;
  icon: string;
  ownerId: string;
  members: GroupMember[];
  settings: GroupSettings;
  createdAt: string;
  updatedAt: string;
  totalExpenses?: number;
  userBalance?: number;
  clientId?: string;
  syncStatus?: SyncStatus;
}

export interface CreateGroupDto {
  name: string;
  description?: string;
  type: GroupType;
  currency: CurrencyCode;
  icon: string;
  members: Array<{
    id: string;
    name: string;
    email?: string;
    avatar?: string;
    role?: MemberRole;
  }>;
  settings: GroupSettings;
}

export interface CurrencyInfo {
  code: CurrencyCode;
  symbol: string;
  name: string;
}

export interface Contact {
  id: string;
  name: string;
  email: string;
  avatar: string;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyInfo> = {
  INR: { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
  USD: { code: 'USD', symbol: '$', name: 'US Dollar' },
  EUR: { code: 'EUR', symbol: '€', name: 'Euro' },
  GBP: { code: 'GBP', symbol: '£', name: 'British Pound' },
  AED: { code: 'AED', symbol: 'د.إ', name: 'UAE Dirham' },
};

export const DEFAULT_CURRENCY: CurrencyCode = 'INR';

export interface GroupTypeOption {
  type: GroupType;
  label: string;
  icon: string;
}

export const GROUP_TYPES: GroupTypeOption[] = [
  { type: 'FRIENDS', label: 'Friends', icon: 'friends' },
  { type: 'TRIP', label: 'Trip', icon: 'travel' },
  { type: 'HOME', label: 'Home', icon: 'home' },
  { type: 'COUPLE', label: 'Couple', icon: 'couple' },
  { type: 'FAMILY', label: 'Family', icon: 'family' },
  { type: 'OFFICE', label: 'Office', icon: 'office' },
  { type: 'OTHER', label: 'Other', icon: 'other' },
];

export const PRESET_ICONS = [
  'travel',
  'home',
  'dining',
  'party',
  'family',
  'office',
  'vault',
  'roadtrip',
  'sports',
];
