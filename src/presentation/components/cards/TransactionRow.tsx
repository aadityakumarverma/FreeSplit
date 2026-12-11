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

export type TransactionDirection = 'owe' | 'owed';

interface TransactionRowProps {
  name: string;
  amount: string;
  direction: TransactionDirection;
  date: string;
  avatar: string | React.ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

export const TransactionRow: React.FC<TransactionRowProps> = ({
  name,
  amount,
  direction,
  date,
  avatar,
  onPress,
  style,
}) => {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const isOwed = direction === 'owed';
  const color = isOwed ? colors.green : colors.amber;
  const prefix = isOwed ? '+' : '-';

  const Container = onPress ? TouchableOpacity : View;

  return (
    <Container
      onPress={onPress}
      activeOpacity={0.7}
      style={[styles.container, style]}
    >
      <View style={styles.avatar}>
        {typeof avatar === 'string' ? (
          <Text style={styles.avatarText}>{avatar}</Text>
        ) : (
          avatar
        )}
      </View>

      <View style={styles.details}>
        <Text style={styles.name} numberOfLines={1}>
          {name}
        </Text>
        <Text style={styles.date}>{date}</Text>
      </View>

      <Text style={[styles.amount, { color }]}>
        {prefix}
        {amount}
      </Text>
    </Container>
  );
};

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    avatar: {
      width: 38,
      height: 38,
      borderRadius: 19,
      backgroundColor: colors.cyanSurface,
      borderColor: colors.borderCyan,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 12,
    },
    avatarText: {
      fontFamily: Typography.family.display,
      fontSize: 14,
      fontWeight: '700',
      color: colors.cyan,
    },
    details: {
      flex: 1,
      marginRight: 12,
    },
    name: {
      fontFamily: Typography.family.body,
      fontSize: 14,
      fontWeight: '600',
      color: colors.textPrimary,
      marginBottom: 2,
    },
    date: {
      fontFamily: Typography.family.mono,
      fontSize: 10,
      color: colors.textMuted,
      letterSpacing: 0.5,
    },
    amount: {
      fontFamily: Typography.family.mono,
      fontSize: 14,
      fontWeight: '700',
    },
  });
