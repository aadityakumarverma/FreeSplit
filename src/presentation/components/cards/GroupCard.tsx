import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ViewStyle,
  StyleProp,
} from 'react-native';
import { ThemeColors } from '../../../theme/Colors';
import { useTheme } from '../../../theme/ThemeContext';
import { Typography } from '../../../theme/Typography';
import { HudCard } from '../common/HudCard';
import { UserAvatar } from '../common/UserAvatar';

interface GroupCardProps {
  name: string;
  icon?: React.ReactNode;
  members: number;
  total: string;
  active?: boolean;
  memberInitials?: string[];
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

export const GroupCard: React.FC<GroupCardProps> = ({
  name,
  icon,
  members,
  total,
  active = false,
  memberInitials = ['A', 'P', 'R', 'S', 'M'],
  onPress,
  style,
}) => {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const avatarColors = useMemo(
    () => [
      colors.cyan,
      colors.purple,
      colors.green,
      colors.amber,
      colors.danger,
    ],
    [colors],
  );
  const displayAvatars = memberInitials.slice(0, Math.min(members, 5));

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={!onPress}
      activeOpacity={0.75}
      style={[styles.wrapper, style]}
    >
      <HudCard
        elevated
        highlightLine={active}
        style={[styles.card, active && styles.activeCard]}
      >
        <View style={styles.header}>
          <View style={styles.titleRow}>
            {icon && <View style={styles.iconBox}>{icon}</View>}
            <View style={styles.titleContainer}>
              <Text style={styles.name} numberOfLines={1}>
                {name}
              </Text>
              <Text style={styles.members}>
                {members < 10 ? `0${members}` : members} MEMBERS
              </Text>
            </View>
          </View>

          <View style={styles.totalContainer}>
            <Text style={styles.total}>{total}</Text>
            <Text style={styles.totalLabel}>TOTAL</Text>
          </View>
        </View>

        <View style={styles.avatarStack}>
          {displayAvatars.map((avatarVal, i) => {
            const color = avatarColors[i % avatarColors.length];
            return (
              <UserAvatar
                key={i}
                avatar={avatarVal}
                size={26}
                color={color}
                borderColor={`${color}40`}
                backgroundColor={`${color}15`}
                borderWidth={1.5}
                fontSize={10}
                style={[
                  i > 0 && styles.overlapAvatar,
                  { zIndex: 10 - i },
                ]}
              />
            );
          })}
        </View>
      </HudCard>
    </TouchableOpacity>
  );
};

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    wrapper: {
      marginVertical: 6,
      width: '100%',
    },
    card: {
      padding: 16,
    },
    activeCard: {
      borderColor: colors.borderCyan,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: 14,
    },
    titleRow: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      marginRight: 10,
    },
    iconBox: {
      width: 36,
      height: 36,
      borderRadius: 10,
      backgroundColor: colors.cyanSurface,
      borderColor: colors.borderCyan,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 10,
    },
    titleContainer: {
      flex: 1,
    },
    name: {
      fontFamily: Typography.family.mono,
      fontSize: 13,
      fontWeight: '700',
      color: colors.textPrimary,
      letterSpacing: 0.5,
      marginBottom: 3,
    },
    members: {
      fontFamily: Typography.family.mono,
      fontSize: 9,
      letterSpacing: 1,
      color: colors.textMuted,
    },
    totalContainer: {
      alignItems: 'flex-end',
    },
    total: {
      fontFamily: Typography.family.mono,
      fontSize: 16,
      fontWeight: '700',
      color: colors.cyan,
    },
    totalLabel: {
      fontFamily: Typography.family.mono,
      fontSize: 8,
      letterSpacing: 1,
      color: colors.textMuted,
      marginTop: 2,
    },
    avatarStack: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    overlapAvatar: {
      marginLeft: -8,
    },
  });
