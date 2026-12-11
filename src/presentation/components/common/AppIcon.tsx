import React from 'react';
import { ThemeColors } from '../../../theme/Colors';
import { useTheme } from '../../../theme/ThemeContext';
import {
  BankIcon,
  BellIcon,
  BoltIcon,
  CardIcon,
  CashIcon,
  DrinksIcon,
  EntertainmentIcon,
  FoodIcon,
  GeneralIcon,
  GroceriesIcon,
  IconProps,
  ReceiptIcon,
  RentIcon,
  ServicesIcon,
  ShieldIcon,
  ShoppingIcon,
  TransferIcon,
  TravelExpenseIcon,
  UpiIcon,
  WarningIcon,
} from '../../../assets/icons';

export type AppIconName =
  | 'bell'
  | 'warning'
  | 'bolt'
  | 'shield'
  | 'receipt'
  | 'transfer'
  | 'food'
  | 'drinks'
  | 'groceries'
  | 'shopping'
  | 'entertainment'
  | 'travel'
  | 'services'
  | 'rent'
  | 'utilities'
  | 'general'
  | 'upi'
  | 'cash'
  | 'bank'
  | 'card';

const LEGACY_MAP: Record<string, AppIconName> = {
  '🔔': 'bell',
  '⚠️': 'warning',
  '⚡': 'bolt',
  '🛡️': 'shield',
  '🧾': 'receipt',
  '🤝': 'transfer',
  '💸': 'transfer',
  '🍔': 'food',
  '☕': 'drinks',
  '🛒': 'groceries',
  '🛍': 'shopping',
  '🎬': 'entertainment',
  '✈': 'travel',
  '🔧': 'services',
  '🏠': 'rent',
  '📝': 'general',
  '📱': 'upi',
  '💵': 'cash',
  '🏦': 'bank',
  '💳': 'card',
};

const APP_ICON_MAP: Record<AppIconName, React.FC<IconProps>> = {
  bell: BellIcon,
  warning: WarningIcon,
  bolt: BoltIcon,
  utilities: BoltIcon,
  shield: ShieldIcon,
  receipt: ReceiptIcon,
  general: GeneralIcon,
  transfer: TransferIcon,
  food: FoodIcon,
  drinks: DrinksIcon,
  groceries: GroceriesIcon,
  shopping: ShoppingIcon,
  entertainment: EntertainmentIcon,
  travel: TravelExpenseIcon,
  services: ServicesIcon,
  rent: RentIcon,
  upi: UpiIcon,
  cash: CashIcon,
  bank: BankIcon,
  card: CardIcon,
};

export function normalizeAppIcon(raw?: string): AppIconName {
  if (!raw) return 'general';
  const trimmed = raw.trim();
  if (LEGACY_MAP[trimmed]) return LEGACY_MAP[trimmed];
  if (trimmed in APP_ICON_MAP) return trimmed as AppIconName;
  return 'general';
}

interface AppIconProps {
  name?: string;
  size?: number;
  color?: string;
  accentColor?: string;
  isActive?: boolean;
}

const APP_ACCENT_KEY_MAP: Record<AppIconName, keyof ThemeColors> = {
  bell: 'green',
  warning: 'danger',
  bolt: 'amber',
  utilities: 'amber',
  shield: 'green',
  receipt: 'purple',
  general: 'green',
  transfer: 'green',
  food: 'amber',
  drinks: 'purple',
  groceries: 'green',
  shopping: 'purple',
  entertainment: 'purple',
  travel: 'purple',
  services: 'amber',
  rent: 'green',
  upi: 'green',
  cash: 'purple',
  bank: 'amber',
  card: 'green',
};

export const AppIcon: React.FC<AppIconProps> = ({
  name,
  size = 18,
  color,
  accentColor,
  isActive,
}) => {
  const { colors } = useTheme();
  const id = normalizeAppIcon(name);
  const IconComponent = APP_ICON_MAP[id];
  const baseColor = color ?? colors.cyan;
  const resolvedColor =
    id === 'warning' && !color ? colors.danger : baseColor;
  const resolvedAccent = accentColor ?? colors[APP_ACCENT_KEY_MAP[id]];

  return (
    <IconComponent
      size={size}
      color={resolvedColor}
      accentColor={resolvedAccent}
      isActive={isActive}
    />
  );
};
