import React from 'react';
import { Colors } from '../../../theme/Colors';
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

export const GroupIcon: React.FC<GroupIconProps> = ({
  icon,
  size = 20,
  color = Colors.cyan,
  accentColor,
  isActive,
}) => {
  const id = normalizeGroupIconId(icon);
  const IconComponent = GROUP_ICON_MAP[id];
  return (
    <IconComponent
      size={size}
      color={color}
      accentColor={accentColor}
      isActive={isActive}
    />
  );
};
