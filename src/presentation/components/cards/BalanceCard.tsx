import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import { ThemeColors } from '../../../theme/Colors';
import { useTheme } from '../../../theme/ThemeContext';
import { Typography } from '../../../theme/Typography';

export type BalanceVariant = 'positive' | 'negative' | 'neutral';

interface BalanceCardProps {
  amount: string;
  label: string;
  variant?: BalanceVariant;
  subtitle?: string;
  style?: StyleProp<ViewStyle>;
}

export const BalanceCard: React.FC<BalanceCardProps> = ({
  amount,
  label,
  variant = 'neutral',
  subtitle,
  style,
}) => {
  const { colors, isDark, isNewspaper, displayFont } = useTheme();
  const styles = useMemo(
    () => createStyles(colors, isDark, isNewspaper, displayFont),
    [colors, isDark, isNewspaper, displayFont],
  );

  const color =
    variant === 'positive'
      ? colors.green
      : variant === 'negative'
      ? colors.danger
      : colors.cyan;

  return (
    <View
      style={[
        styles.card,
        {
          borderColor: isNewspaper ? colors.borderCyan : `${color}30`,
        },
        style,
      ]}
    >
      <View style={styles.content}>
        <Text style={styles.label}>{label}</Text>
        <Text style={[styles.amount, { color }]}>{amount}</Text>
        {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      </View>
    </View>
  );
};

const createStyles = (
  colors: ThemeColors,
  isDark: boolean,
  isNewspaper: boolean,
  displayFont: string,
) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.cardElevated,
      borderRadius: isNewspaper ? 6 : 14,
      borderWidth: isNewspaper ? 1.2 : 1,
      padding: 18,
      position: 'relative',
      overflow: 'hidden',
      ...(!isDark &&
        !isNewspaper && {
          shadowColor: '#07111C',
          shadowOpacity: 0.05,
          shadowRadius: 8,
          shadowOffset: { width: 0, height: 2 },
          elevation: 2,
        }),
    },
    content: {
      zIndex: 1,
    },
    label: {
      fontFamily: Typography.family.mono,
      fontSize: 9,
      letterSpacing: 1.5,
      color: colors.textMuted,
      textTransform: 'uppercase',
      marginBottom: 6,
    },
    amount: {
      fontFamily: isNewspaper ? displayFont : Typography.family.mono,
      fontSize: 26,
      fontWeight: '700',
      letterSpacing: 0.5,
    },
    subtitle: {
      fontFamily: Typography.family.body,
      fontSize: 11,
      color: colors.textSecondary,
      marginTop: 4,
    },
  });
