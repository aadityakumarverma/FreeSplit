import React, { useMemo } from 'react';
import {
  TouchableOpacity,
  Text,
  View,
  StyleSheet,
  StyleProp,
  ViewStyle,
} from 'react-native';
import { ThemeColors } from '../../../theme/Colors';
import { useTheme } from '../../../theme/ThemeContext';
import { Typography } from '../../../theme/Typography';

interface SelectChipProps {
  label: string;
  subLabel?: string;
  icon?: React.ReactNode;
  selected?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

export const SelectChip: React.FC<SelectChipProps> = ({
  label,
  subLabel,
  icon,
  selected = false,
  onPress,
  style,
}) => {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.75}
      style={[
        styles.chip,
        selected ? styles.selectedChip : styles.unselectedChip,
        style,
      ]}
    >
      {icon && (
        <View
          style={[
            styles.iconContainer,
            selected && styles.selectedIconContainer,
          ]}
        >
          {icon}
        </View>
      )}
      <View style={styles.textWrap}>
        <Text
          style={[
            styles.label,
            selected ? styles.selectedLabel : styles.unselectedLabel,
          ]}
          numberOfLines={1}
        >
          {label}
        </Text>
        {subLabel && (
          <Text
            style={[
              styles.subLabel,
              selected ? styles.selectedSubLabel : styles.unselectedSubLabel,
            ]}
            numberOfLines={1}
          >
            {subLabel}
          </Text>
        )}
      </View>
      {selected && <View style={styles.activeDot} />}
    </TouchableOpacity>
  );
};

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    chip: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 10,
      paddingHorizontal: 14,
      borderRadius: 10,
      borderWidth: 1,
      marginRight: 8,
      marginBottom: 8,
    },
    unselectedChip: {
      backgroundColor: colors.cardElevated,
      borderColor: colors.border,
    },
    selectedChip: {
      backgroundColor: colors.selectedChipBg,
      borderColor: colors.cyan,
      shadowColor: colors.cyan,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.3,
      shadowRadius: 6,
    },
    iconContainer: {
      marginRight: 8,
    },
    selectedIconContainer: {
      transform: [{ scale: 1.05 }],
    },
    textWrap: {
      justifyContent: 'center',
    },
    label: {
      fontFamily: Typography.family.mono,
      fontSize: 11,
      fontWeight: '700',
      letterSpacing: 0.8,
    },
    unselectedLabel: {
      color: colors.textSecondary,
    },
    selectedLabel: {
      color: colors.textPrimary,
    },
    subLabel: {
      fontFamily: Typography.family.body,
      fontSize: 10,
      marginTop: 2,
    },
    unselectedSubLabel: {
      color: colors.textMuted,
    },
    selectedSubLabel: {
      color: colors.cyan,
    },
    activeDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: colors.cyan,
      marginLeft: 8,
    },
  });
