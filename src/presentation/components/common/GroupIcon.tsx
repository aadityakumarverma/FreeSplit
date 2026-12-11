import React from 'react';
import { ThemeColors } from '../../../theme/Colors';
import { useTheme } from '../../../theme/ThemeContext';
import {
  CoupleGroupIcon,
  DiningGroupIcon,
  FamilyGroupIcon,
  FriendsGroupIcon,
  HomeGroupIcon,
  IconProps,
  OfficeGroupIcon,
  OtherGroupIcon,
  PartyGroupIcon,
  RoadtripGroupIcon,
  SportsGroupIcon,
  TravelGroupIcon,
  VaultGroupIcon,
} from '../../../assets/icons';

export type GroupIconId =
  | 'friends'
  | 'travel'
  | 'home'
  | 'couple'
  | 'family'
  | 'office'
  | 'other'
  | 'dining'
  | 'party'
  | 'vault'
  | 'roadtrip'
  | 'sports';

const LEGACY_EMOJI_MAP: Record<string, GroupIconId> = {
  '🤝': 'friends',
  '✈': 'travel',
  '✈️': 'travel',
  '🏠': 'home',
  '💑': 'couple',
  '👨‍👩‍👧': 'family',
  '💼': 'office',
  '⬡': 'other',
  '🍕': 'dining',
  '🎉': 'party',
  '💰': 'vault',
  '🚗': 'roadtrip',
  '⚽': 'sports',
};

const GROUP_ICON_MAP: Record<GroupIconId, React.FC<IconProps>> = {
  friends: FriendsGroupIcon,
  travel: TravelGroupIcon,
  home: HomeGroupIcon,
  couple: CoupleGroupIcon,
  family: FamilyGroupIcon,
  office: OfficeGroupIcon,
  other: OtherGroupIcon,
  dining: DiningGroupIcon,
  party: PartyGroupIcon,
  vault: VaultGroupIcon,
  roadtrip: RoadtripGroupIcon,
  sports: SportsGroupIcon,
};

export function normalizeGroupIconId(raw?: string): GroupIconId {
  if (!raw) return 'friends';
  const trimmed = raw.trim();
  if (trimmed in GROUP_ICON_MAP) {
    return trimmed as GroupIconId;
  }
  return LEGACY_EMOJI_MAP[trimmed] || 'friends';
}

interface GroupIconProps {
  icon?: string;
  size?: number;
  color?: string;
  accentColor?: string;
  isActive?: boolean;
}

const GROUP_ACCENT_KEY_MAP: Record<GroupIconId, keyof ThemeColors> = {
  friends: 'green',
  travel: 'purple',
  home: 'green',
  couple: 'purple',
  family: 'green',
  office: 'amber',
  other: 'purple',
  dining: 'amber',
  party: 'purple',
  vault: 'green',
  roadtrip: 'amber',
  sports: 'green',
};

export const GroupIcon: React.FC<GroupIconProps> = ({
  icon,
  size = 20,
  color,
  accentColor,
  isActive,
}) => {
  const { colors } = useTheme();
  const id = normalizeGroupIconId(icon);
  const IconComponent = GROUP_ICON_MAP[id];
  return (
    <IconComponent
      size={size}
      color={color ?? colors.cyan}
      accentColor={accentColor ?? colors[GROUP_ACCENT_KEY_MAP[id]]}
      isActive={isActive}
    />
  );
};
